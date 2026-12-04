
const express = require('express');
const router = express.Router();

const categoryController = require('../controllers/categoryController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// Tất cả API danh mục yêu cầu đăng nhập
router.use(authMiddleware);

// =====================================================
// CUSTOMER VÀ ADMIN
// =====================================================

// GET /api/categories
router.get('/', categoryController.getAllCategories);

// GET /api/categories/:id
router.get('/:id', categoryController.getCategoryById);

// =====================================================
// CHỈ ADMIN
// =====================================================

// POST /api/categories
router.post(
  '/',
  adminMiddleware,
  categoryController.createCategory
);

// PUT /api/categories/:id
router.put(
  '/:id',
  adminMiddleware,
  categoryController.updateCategory
);

// DELETE /api/categories/:id
router.delete(
  '/:id',
  adminMiddleware,
  categoryController.deleteCategory
);

module.exports = router;
