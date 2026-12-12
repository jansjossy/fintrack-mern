const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

const dashboardHandler =
  reportController.getDashboardReport ||
  reportController.getDashboardSummary ||
  reportController.getDashboardData ||
  reportController.getDashboard;

router.get('/dashboard', protect, dashboardHandler);
router.get('/', protect, dashboardHandler);

module.exports = router;