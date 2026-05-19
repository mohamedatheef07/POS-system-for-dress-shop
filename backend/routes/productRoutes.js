const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const {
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
} = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// Multer Setup for Image Uploads
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only images are allowed (JPEG/PNG/WebP)'), false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 1024 * 1024 * 5 }, // 5MB limit
  fileFilter
});

// Category Routes
router.get('/categories', protect, getCategories);
router.post('/categories', protect, createCategory);

// Inventory Logs
router.get('/inventory/logs', protect, getInventoryLogs);

// Stock Adjustments
router.post('/:id/adjust-stock', protect, adjustStock);

// General Product Catalogue CRUD
router.get('/', protect, getProducts);
router.get('/:id', protect, getProductById);
router.get('/barcode/:barcode', protect, getProductByBarcode);
router.post('/', protect, upload.single('image'), createProduct);
router.put('/:id', protect, upload.single('image'), updateProduct);
router.delete('/:id', protect, protect, adminOnly, deleteProduct);

module.exports = router;
