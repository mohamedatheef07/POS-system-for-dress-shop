const db = require('../config/db');

// @desc    Checkout a new POS Sale
// @route   POST /api/sales/checkout
// @access  Private
const createSale = async (req, res, next) => {
  try {
    const { customer_id, items, total_amount, discount_amount, tax_amount, net_amount, payment_method, amount_paid, transaction_id } = req.body;

    if (!items || items.length === 0 || !net_amount || !payment_method || amount_paid === undefined) {
      return res.status(400).json({ success: false, message: 'Invalid checkout parameters. Missing items, amounts or payment method.' });
    }

    // Verify stock availability
    for (const item of items) {
      const prod = await db.getProductById(item.product_id);
      if (!prod) {
        return res.status(404).json({ success: false, message: `Product ID ${item.product_id} not found` });
      }
      if (prod.quantity < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for product: "${prod.name}". Available: ${prod.quantity}, Requested: ${item.quantity}` });
      }
    }

    // Create the transaction
    const saleResult = await db.createSale({
      customer_id,
      user_id: req.user.id,
      items,
      total_amount,
      discount_amount,
      tax_amount,
      net_amount,
      payment_method,
      amount_paid,
      transaction_id
    });

    res.status(201).json({
      success: true,
      message: 'Transaction checkout completed successfully',
      saleId: saleResult.id,
      invoice_no: saleResult.invoice_no
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all sales
// @route   GET /api/sales
// @access  Private
const getSales = async (req, res, next) => {
  try {
    const sales = await db.getSales();
    res.status(200).json({ success: true, count: sales.length, data: sales });
  } catch (error) {
    next(error);
  }
};

// @desc    Get sale by ID with items
// @route   GET /api/sales/:id
// @access  Private
const getSaleById = async (req, res, next) => {
  try {
    const sale = await db.getSaleById(req.params.id);
    if (!sale) {
      return res.status(404).json({ success: false, message: 'Sale transaction invoice not found' });
    }
    res.status(200).json({ success: true, data: sale });
  } catch (error) {
    next(error);
  }
};

// @desc    Void/Return a POS sale
// @route   POST /api/sales/:id/return
// @access  Private
const returnSale = async (req, res, next) => {
  try {
    const sale = await db.getSaleById(req.params.id);
    if (!sale) {
      return res.status(404).json({ success: false, message: 'Sale transaction invoice not found' });
    }

    await db.returnSale(req.params.id, req.user.id);

    res.status(200).json({
      success: true,
      message: `Invoice transaction #${sale.invoice_no} voided successfully. Garment inventory stock refunded.`
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createSale,
  getSales,
  getSaleById,
  returnSale
};
