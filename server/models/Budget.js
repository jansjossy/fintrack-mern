const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: [
          'Food',
          'Travel',
          'Shopping',
          'Bills & Utilities',
          'Entertainment',
          'Other',
        ],
        message: '{VALUE} is not a valid expense category',
      },
    },
    limit: {
      type: Number,
      required: [true, 'Monthly budget limit is required'],
      min: [1, 'Budget limit must be at least ₹1'],
    },
    month: {
      type: String,
      required: [true, 'Month is required'],
      trim: true,
      match: [
        /^\d{4}-(0[1-9]|1[0-2])$/,
        'Month must be in YYYY-MM format (e.g., 2026-12)',
      ],
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt
  }
);

// Enforce at most one budget per user, category, and month (FR-14)
budgetSchema.index({ user: 1, category: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Budget', budgetSchema);