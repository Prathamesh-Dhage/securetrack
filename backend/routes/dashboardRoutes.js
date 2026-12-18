const express = require('express');
const {
  getDashboardSummary,
  getAnalyticsData,
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/summary', getDashboardSummary);
router.get('/analytics', getAnalyticsData);

module.exports = router;
