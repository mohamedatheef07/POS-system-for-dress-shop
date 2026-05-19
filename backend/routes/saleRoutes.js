const express = require('express');
const { createSale, getSales, getSaleById, returnSale } = require('../controllers/saleController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/checkout', createSale);
router.get('/', getSales);
router.get('/:id', getSaleById);
router.post('/:id/return', returnSale);

module.exports = router;
