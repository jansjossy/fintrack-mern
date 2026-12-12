const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const getCurrentMonthString = () => {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

const parseMonthString = (monthStr) => {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(monthStr);
  if (!match) return null;
  return {
    year: Number(match[1]),
    monthIndex: Number(match[2]) - 1, // 0-based (0 = Jan, 11 = Dec)
  };
};

// @desc    Get Financial Dashboard KPIs, Chart Data, and Recent Transactions (FR-10 & FR-13)
// @route   GET /api/reports/dashboard?month=YYYY-MM
// @access  Private
const getDashboardSummary = async (req, res) => {
  try {
    const targetMonth = (req.query.month || getCurrentMonthString()).trim();
    const parsed = parseMonthString(targetMonth);

    if (!parsed) {
      return res.status(400).json({ message: 'Invalid month format. Use YYYY-MM (e.g., 2026-12)' });
    }

    const { year, monthIndex } = parsed;
    const userObjectId = new mongoose.Types.ObjectId(req.user._id);

    // Date bounds for the selected month
    const startOfMonth = new Date(Date.UTC(year, monthIndex, 1, 0, 0, 0, 0));
    const endOfMonth = new Date(Date.UTC(year, monthIndex + 1, 0, 23, 59, 59, 999));

    // Date bound for 6-month cash flow window (selected month + previous 5 months)
    const sixMonthsAgoStart = new Date(Date.UTC(year, monthIndex - 5, 1, 0, 0, 0, 0));

    const [
      allTimeAgg,
      monthlyAgg,
      categoryBreakdownAgg,
      sixMonthAgg,
      recentTransactions,
    ] = await Promise.all([
      // 1. All-Time Income & Expense (Mentor Note A)
      Transaction.aggregate([
        { $match: { user: userObjectId } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } },
      ]),

      // 2. Selected Month Income & Expense (FR-13)
      Transaction.aggregate([
        {
          $match: {
            user: userObjectId,
            date: { $gte: startOfMonth, $lte: endOfMonth },
          },
        },
        { $group: { _id: '$type', total: { $sum: '$amount' } } },
      ]),

      // 3. Expense Breakdown by Category for Selected Month (Pie/Donut Chart)
      Transaction.aggregate([
        {
          $match: {
            user: userObjectId,
            type: 'expense',
            date: { $gte: startOfMonth, $lte: endOfMonth },
          },
        },
        { $group: { _id: '$category', amount: { $sum: '$amount' } } },
        { $sort: { amount: -1 } },
      ]),

      // 4. 6-Month Income vs Expense Trend (Bar Chart)
      Transaction.aggregate([
        {
          $match: {
            user: userObjectId,
            date: { $gte: sixMonthsAgoStart, $lte: endOfMonth },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$date' },
              month: { $month: '$date' },
              type: '$type',
            },
            total: { $sum: '$amount' },
          },
        },
      ]),

      // 5. Latest 5 Transactions Preview
      Transaction.find({ user: req.user._id })
        .sort({ date: -1, createdAt: -1 })
        .limit(5),
    ]);

    // Extract All-Time KPIs
    let allTimeIncome = 0;
    let allTimeExpense = 0;
    allTimeAgg.forEach((item) => {
      if (item._id === 'income') allTimeIncome = item.total;
      if (item._id === 'expense') allTimeExpense = item.total;
    });
    const allTimeNetBalance = allTimeIncome - allTimeExpense;

    // Extract Monthly KPIs
    let monthlyIncome = 0;
    let monthlyExpense = 0;
    monthlyAgg.forEach((item) => {
      if (item._id === 'income') monthlyIncome = item.total;
      if (item._id === 'expense') monthlyExpense = item.total;
    });
    const monthlyNetSavings = monthlyIncome - monthlyExpense;

    // Format Category Breakdown with Percentages
    const categoryBreakdown = categoryBreakdownAgg.map((item) => ({
      category: item._id,
      amount: item.amount,
      percentage:
        monthlyExpense > 0 ? Math.round((item.amount / monthlyExpense) * 1000) / 10 : 0,
    }));

    // Build Complete 6-Month Chronological Series (filling missing months with 0)
    const sixMonthMap = {};
    sixMonthAgg.forEach((item) => {
      const key = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;
      if (!sixMonthMap[key]) {
        sixMonthMap[key] = { income: 0, expense: 0 };
      }
      sixMonthMap[key][item._id.type] = item.total;
    });

    const sixMonthTrend = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
      const d = new Date(Date.UTC(year, monthIndex - offset, 1));
      const y = d.getUTCFullYear();
      const m = d.getUTCMonth(); // 0-based
      const key = `${y}-${String(m + 1).padStart(2, '0')}`;
      const income = sixMonthMap[key]?.income || 0;
      const expense = sixMonthMap[key]?.expense || 0;

      sixMonthTrend.push({
        month: key,
        label: `${MONTH_NAMES[m]} ${y}`,
        income,
        expense,
        netSavings: income - expense,
      });
    }

    return res.status(200).json({
      month: targetMonth,
      currency: 'INR',
      kpis: {
        allTimeNetBalance,
        allTimeIncome,
        allTimeExpense,
        monthlyIncome,
        monthlyExpense,
        monthlyNetSavings,
      },
      categoryBreakdown,
      sixMonthTrend,
      recentTransactions,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error generating dashboard report', error: error.message });
  }
};

module.exports = {
  getDashboardSummary,
};