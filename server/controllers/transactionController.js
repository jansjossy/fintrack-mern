const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

// @desc    Create a new income or expense transaction (FR-04)
// @route   POST /api/transactions
// @access  Private
const createTransaction = async (req, res) => {
  try {
    const { type, category, amount, date, description } = req.body;

    if (!type || !category || amount === undefined || amount === null) {
      return res.status(400).json({ message: 'Type, category, and amount are required' });
    }

    const numericAmount = Number(amount);
    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ message: 'Transaction amount must be greater than zero' });
    }

    const parsedDate = date ? new Date(date) : new Date();
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: 'Please provide a valid transaction date' });
    }

    const transaction = await Transaction.create({
      user: req.user._id,
      type,
      category,
      amount: numericAmount,
      date: parsedDate,
      description: description ? description.trim() : '',
    });

    return res.status(201).json(transaction);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    return res.status(500).json({ message: 'Server error creating transaction', error: error.message });
  }
};

// @desc    Get all transactions belonging to logged-in user
// @route   GET /api/transactions
// @access  Private
const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id }).sort({
      date: -1,
      createdAt: -1,
    });

    return res.status(200).json(transactions);
  } catch (error) {
    return res.status(500).json({ message: 'Server error fetching transactions', error: error.message });
  }
};

// @desc    Update an existing transaction (FR-07 + Ownership check)
// @route   PUT /api/transactions/:id
// @access  Private
const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid transaction ID' });
    }

    const transaction = await Transaction.findById(id);
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    // Backend ownership verification (Mentor Note C)
    if (transaction.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this transaction' });
    }

    const { type, category, amount, date, description } = req.body;

    if (amount !== undefined) {
      const numericAmount = Number(amount);
      if (Number.isNaN(numericAmount) || numericAmount <= 0) {
        return res.status(400).json({ message: 'Transaction amount must be greater than zero' });
      }
      transaction.amount = numericAmount;
    }

    if (date !== undefined) {
      const parsedDate = new Date(date);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: 'Please provide a valid transaction date' });
      }
      transaction.date = parsedDate;
    }

    if (type !== undefined) transaction.type = type;
    if (category !== undefined) transaction.category = category;
    if (description !== undefined) transaction.description = description.trim();

    const updatedTransaction = await transaction.save();
    return res.status(200).json(updatedTransaction);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    return res.status(500).json({ message: 'Server error updating transaction', error: error.message });
  }
};

// @desc    Delete a transaction (FR-07 + Ownership check)
// @route   DELETE /api/transactions/:id
// @access  Private
const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid transaction ID' });
    }

    const transaction = await Transaction.findById(id);
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    // Backend ownership verification (Mentor Note C)
    if (transaction.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this transaction' });
    }

    await transaction.deleteOne();
    return res.status(200).json({ message: 'Transaction removed', id });
  } catch (error) {
    return res.status(500).json({ message: 'Server error deleting transaction', error: error.message });
  }
};

module.exports = {
  createTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction,
};