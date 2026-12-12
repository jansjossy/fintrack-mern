const express = require('express');
const router = express.Router();
const { getAdminOverview, updateUserStatus } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Every route here requires a valid JWT AND role === 'admin' (FR-03)
router.use(protect, adminOnly);

router.get('/overview', getAdminOverview);
router.patch('/users/:id/status', updateUserStatus);

module.exports = router;