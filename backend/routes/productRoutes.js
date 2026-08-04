const express = require('express');
const router = express.Router();
const {
  getProducts,
  getMyProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');

// Public
router.get('/', getProducts);

// Vendor only - must come before /:id to avoid route collision
router.get('/mine', protect, authorize('vendor'), getMyProducts);

router.get('/:id', getProduct);

router.post('/', protect, authorize('vendor'), createProduct);
router.put('/:id', protect, authorize('vendor'), updateProduct);

// Intentionally disabled per business rule: vendors cannot delete products
router.delete('/:id', protect, authorize('vendor'), deleteProduct);

module.exports = router;
