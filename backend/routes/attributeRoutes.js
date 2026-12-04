
const express = require('express');
const router = express.Router();

const attributeController = require('../controllers/attributeController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// Yêu cầu đăng nhập
router.use(authMiddleware);

// Admin mới được thêm thuộc tính
router.post(
  '/products/:id/attributes',
  adminMiddleware,
  attributeController.createAttribute
);

// Admin mới được sửa thuộc tính
router.put(
  '/attributes/:id',
  adminMiddleware,
  attributeController.updateAttribute
);

// Admin mới được xóa thuộc tính
router.delete(
  '/attributes/:id',
  adminMiddleware,
  attributeController.deleteAttribute
);

module.exports = router;
