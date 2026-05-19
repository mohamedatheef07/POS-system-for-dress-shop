const express = require('express');
const { getDashboardStats, getSalesReport } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/dashboard', getDashboardStats);
router.get('/sales', getSalesReport);

module.exports = router;
