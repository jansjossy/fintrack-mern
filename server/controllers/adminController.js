const mongoose = require('mongoose');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

// @desc    Get aggregated platform stats and registered users list (FR-11, FR-12, Mentor Note F)
// @route   GET /api/admin/overview
// @access  Private/Admin
const getAdminOverview = async (req, res) => {
  try {
    const [totalUsers, activeUsers, totalTransactions, users] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      Transaction.countDocuments(),
      // Strictly exclude password hashes and never expose private transaction details
      User.find({})
        .select('_id name email role isActive createdAt')
        .sort({ createdAt: -1 }),
    ]);

    return res.status(200).json({
      stats: {
        totalUsers,
        activeUsers,
        inactiveUsers: totalUsers - activeUsers,
        totalTransactions,
      },
      users,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Server error fetching admin overview',
      error: error.message,
    });
  }
};

// @desc    Activate or deactivate a user account (FR-12)
// @route   PATCH /api/admin/users/:id/status
// @access  Private/Admin
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    // Prevent an admin from locking themselves out
    if (req.user._id.toString() === id) {
      return res.status(400).json({ message: 'You cannot deactivate your own admin account' });
    }

    const user = await User.findById(id).select('_id name email role isActive createdAt');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Use explicit boolean if sent in body, otherwise toggle current status
    if (typeof req.body.isActive === 'boolean') {
      user.isActive = req.body.isActive;
    } else {
      user.isActive = !user.isActive;
    }

    await user.save();

    return res.status(200).json({
      message: `User account ${user.isActive ? 'activated' : 'deactivated'}`,
      user,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Server error updating user status',
      error: error.message,
    });
  }
};

module.exports = {
  getAdminOverview,
  updateUserStatus,
};