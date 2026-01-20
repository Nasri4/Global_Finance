const express = require('express');
const router = express.Router();
const { getDashboardStats, getChartData } = require('../controllers/dashboardController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');

// Only Admins can see the global financial dashboard
router.get('/stats', verifyToken, requireAdmin, getDashboardStats);
router.get('/chart', verifyToken, requireAdmin, getChartData);

module.exports = router;