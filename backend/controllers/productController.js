const db = require('../config/db');

// @desc    Get all products
// @route   GET /api/products
// @access  Private
const getProducts = async (req, res, next) => {
  try {
    const products = await db.getProducts();
    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (error) {
    next(error);
  }
};

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Private
const getProductById = async (req, res, next) => {
  try {
    const product = await db.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

// @desc    Get product by barcode
// @route   GET /api/products/barcode/:barcode
// @access  Private
const getProductByBarcode = async (req, res, next) => {
  try {
    const product = await db.getProductByBarcode(req.params.barcode);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Barcode not found' });
    }
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new product
// @route   POST /api/products
// @access  Private (Admin or Cashier)
const createProduct = async (req, res, next) => {
  try {
    const { barcode, name, category_id, brand, size, color, price, quantity, description } = req.body;

    if (!barcode || !name || !price) {
      return res.status(400).json({ success: false, message: 'Barcode, Name and Price are required' });
    }

    // Check duplicate barcode
    const exists = await db.getProductByBarcode(barcode);
    if (exists) {
      return res.status(400).json({ success: false, message: `Product with barcode ${barcode} already exists` });
    }

    const image_url = req.file ? `/uploads/${req.file.filename}` : '';

    const newProduct = await db.createProduct({
      barcode,
      name,
      category_id: category_id || null,
      brand: brand || '',
      size: size || '',
      color: color || '',
      price: parseFloat(price),
      quantity: parseInt(quantity) || 0,
      image_url,
      description: description || ''
    });

    // If initial quantity > 0, log it in inventory
    if (newProduct.quantity > 0) {
      await db.addStockLog({
        product_id: newProduct.id,
        user_id: req.user.id,
        type: 'stock-in',
        quantity: newProduct.quantity,
        note: 'Initial Stock seeding'
      });
    }

    res.status(201).json({ success: true, message: 'Product created successfully', data: newProduct });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private
const updateProduct = async (req, res, next) => {
  try {
    const { barcode, name, category_id, brand, size, color, price, quantity, description } = req.body;

    const existingProduct = await db.getProductById(req.params.id);
    if (!existingProduct) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Check barcode duplication on update
    if (barcode && barcode !== existingProduct.barcode) {
      const dupe = await db.getProductByBarcode(barcode);
      if (dupe) {
        return res.status(400).json({ success: false, message: 'Another product already has this barcode' });
      }
    }

    const image_url = req.file ? `/uploads/${req.file.filename}` : existingProduct.image_url;

    // Track stock adjustment if stock quantity changed directly
    const diff = parseInt(quantity) - existingProduct.quantity;
    if (diff !== 0) {
      await db.addStockLog({
        product_id: existingProduct.id,
        user_id: req.user.id,
        type: diff > 0 ? 'stock-in' : 'stock-out',
        quantity: diff,
        note: `Manual stock adjustment from ${existingProduct.quantity} to ${quantity}`
      });
    }

    const updated = await db.updateProduct(req.params.id, {
      barcode: barcode || existingProduct.barcode,
      name: name || existingProduct.name,
      category_id: category_id || existingProduct.category_id,
      brand: brand || existingProduct.brand,
      size: size || existingProduct.size,
      color: color || existingProduct.color,
      price: parseFloat(price) || existingProduct.price,
      quantity: parseInt(quantity) ?? existingProduct.quantity,
      image_url,
      description: description || existingProduct.description
    });

    res.status(200).json({ success: true, message: 'Product updated successfully', data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Admin Only)
const deleteProduct = async (req, res, next) => {
  try {
    const existing = await db.getProductById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await db.deleteProduct(req.params.id);
    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all categories
// @route   GET /api/products/categories
// @access  Private
const getCategories = async (req, res, next) => {
  try {
    const categories = await db.getCategories();
    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new category
// @route   POST /api/products/categories
// @access  Private
const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const newCat = await db.createCategory({ name, description });
    res.status(201).json({ success: true, message: 'Category created successfully', data: newCat });
  } catch (error) {
    next(error);
  }
};

// @desc    Adjust Product Stock Manually
// @route   POST /api/products/:id/adjust-stock
// @access  Private
const adjustStock = async (req, res, next) => {
  try {
    const { quantity, type, note } = req.body; // quantity can be positive, type: 'stock-in', 'stock-out', 'adjustment'

    if (!quantity || !type) {
      return res.status(400).json({ success: false, message: 'Quantity and adjustment type are required' });
    }

    const product = await db.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const logQty = type === 'stock-out' ? -Math.abs(quantity) : Math.abs(quantity);

    await db.addStockLog({
      product_id: product.id,
      user_id: req.user.id,
      type,
      quantity: logQty,
      note: note || 'Manual override'
    });

    res.status(200).json({ success: true, message: 'Inventory stock level adjusted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get inventory logs
// @route   GET /api/products/inventory/logs
// @access  Private
const getInventoryLogs = async (req, res, next) => {
  try {
    const logs = await db.getInventoryLogs();
    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  getProductByBarcode,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  createCategory,
  adjustStock,
  getInventoryLogs
};
