const mongoose = require('mongoose');
const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

const EXPENSE_CATEGORIES = [
  'Food',
  'Travel',
  'Shopping',
  'Bills & Utilities',
  'Entertainment',
  'Other',
];

// Helper to get current YYYY-MM string
const getCurrentMonthString = () => {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

// Helper to compute UTC date bounds for a YYYY-MM string
const getMonthDateRange = (monthStr) => {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(monthStr);
  if (!match) return null;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  return {
    start: new Date(Date.UTC(year, monthIndex, 1, 0, 0, 0, 0)),
    end: new Date(Date.UTC(year, monthIndex + 1, 0, 23, 59, 59, 999)),
  };
};

// @desc    Create a monthly category budget (FR-08 & FR-14 duplicate prevention)
// @route   POST /api/budgets
// @access  Private
const createBudget = async (req, res) => {
  try {
    const { category, limit, month } = req.body;

    if (!category || limit === undefined || limit === null || !month) {
      return res.status(400).json({ message: 'Category, limit, and month (YYYY-MM) are required' });
    }

    const numericLimit = Number(limit);
    if (Number.isNaN(numericLimit) || numericLimit < 1) {
      return res.status(400).json({ message: 'Budget limit must be at least ₹1' });
    }

    const trimmedMonth = month.trim();
    if (!getMonthDateRange(trimmedMonth)) {
      return res.status(400).json({ message: 'Month must be in YYYY-MM format (e.g., 2026-12)' });
    }

    // Prevent duplicate budget entries for the same user, category, and month (FR-14)
    const existingBudget = await Budget.findOne({
      user: req.user._id,
      category,
      month: trimmedMonth,
    });

    if (existingBudget) {
      return res.status(400).json({
        message: `A budget for ${category} in ${trimmedMonth} already exists. Update the existing budget instead.`,
      });
    }

    const budget = await Budget.create({
      user: req.user._id,
      category,
      limit: numericLimit,
      month: trimmedMonth,
    });

    return res.status(201).json(budget);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: 'A budget for this category and month already exists.',
      });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    return res.status(500).json({ message: 'Server error creating budget', error: error.message });
  }
};

// @desc    Get monthly budgets with actual spending, remaining amount & usage % (FR-09 & FR-15)
// @route   GET /api/budgets?month=YYYY-MM
// @access  Private
const getBudgets = async (req, res) => {
  try {
    const targetMonth = (req.query.month || getCurrentMonthString()).trim();
    const dateRange = getMonthDateRange(targetMonth);

    if (!dateRange) {
      return res.status(400).json({ message: 'Invalid month format. Use YYYY-MM (e.g., 2026-12)' });
    }

    // Fetch user's budgets for the requested month and aggregate actual expenses in parallel
    const [budgets, expenseTotals] = await Promise.all([
      Budget.find({ user: req.user._id, month: targetMonth }).sort({ category: 1 }),
      Transaction.aggregate([
        {
          $match: {
            user: req.user._id,
            type: 'expense',
            date: { $gte: dateRange.start, $lte: dateRange.end },
          },
        },
        {
          $group: {
            _id: '$category',
            actualExpense: { $sum: '$amount' },
          },
        },
      ]),
    ]);

    // Map category -> actual expense
    const expenseByCategory = {};
    expenseTotals.forEach((item) => {
      expenseByCategory[item._id] = item.actualExpense;
    });

    let totalBudgetLimit = 0;
    let totalActualSpent = 0;

    const budgetsWithProgress = budgets.map((budget) => {
      const actualExpense = expenseByCategory[budget.category] || 0;
      const remaining = budget.limit - actualExpense;
      const usagePercentage = Math.round((actualExpense / budget.limit) * 1000) / 10;

      // Mentor Note B thresholds: <75% Normal, 75-99% Approaching, >=100% Exceeded
      let status = 'normal';
      if (usagePercentage >= 100) {
        status = 'exceeded';
      } else if (usagePercentage >= 75) {
        status = 'approaching';
      }

      totalBudgetLimit += budget.limit;
      totalActualSpent += actualExpense;

      return {
        _id: budget._id,
        category: budget.category,
        month: budget.month,
        limit: budget.limit,
        actualExpense,
        remaining,
        usagePercentage,
        status,
      };
    });

    return res.status(200).json({
      month: targetMonth,
      categories: EXPENSE_CATEGORIES,
      summary: {
        totalBudgetLimit,
        totalActualSpent,
        totalRemaining: totalBudgetLimit - totalActualSpent,
      },
      budgets: budgetsWithProgress,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error fetching budgets', error: error.message });
  }
};

// @desc    Update a monthly budget limit (FR-08 + Ownership check)
// @route   PUT /api/budgets/:id
// @access  Private
const updateBudget = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid budget ID' });
    }

    const budget = await Budget.findById(id);
    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    // Backend ownership verification (Mentor Note C)
    if (budget.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this budget' });
    }

    const { limit, category, month } = req.body;

    if (limit !== undefined) {
      const numericLimit = Number(limit);
      if (Number.isNaN(numericLimit) || numericLimit < 1) {
        return res.status(400).json({ message: 'Budget limit must be at least ₹1' });
      }
      budget.limit = numericLimit;
    }

    if (category !== undefined) budget.category = category;

    if (month !== undefined) {
      const trimmedMonth = month.trim();
      if (!getMonthDateRange(trimmedMonth)) {
        return res.status(400).json({ message: 'Month must be in YYYY-MM format (e.g., 2026-12)' });
      }
      budget.month = trimmedMonth;
    }

    const updatedBudget = await budget.save();
    return res.status(200).json(updatedBudget);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: 'Another budget already exists for that category and month.',
      });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    return res.status(500).json({ message: 'Server error updating budget', error: error.message });
  }
};

// @desc    Delete a monthly budget (Ownership check)
// @route   DELETE /api/budgets/:id
// @access  Private
const deleteBudget = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid budget ID' });
    }

    const budget = await Budget.findById(id);
    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    // Backend ownership verification (Mentor Note C)
    if (budget.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this budget' });
    }

    await budget.deleteOne();
    return res.status(200).json({ message: 'Budget removed', id });
  } catch (error) {
    return res.status(500).json({ message: 'Server error deleting budget', error: error.message });
  }
};

module.exports = {
  createBudget,
  getBudgets,
  updateBudget,
  deleteBudget,
};