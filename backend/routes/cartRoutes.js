
const express = require('express');
const router = express.Router();

const cartController = require('../controllers/cartController');
const authMiddleware = require('../middleware/authMiddleware');

// Kiểm tra đăng nhập
router.use(authMiddleware);

// Chỉ Customer được sử dụng giỏ hàng
router.use((req, res, next) => {
  if (req.user.role !== 'customer') {
    return res.status(403).json({
      success: false,
      message: 'Chỉ khách hàng mới được sử dụng giỏ hàng'
    });
  }

  next();
});

// Xem giỏ hàng
router.get('/', cartController.getCart);

// Thêm sản phẩm
router.post('/items', cartController.addCartItem);

// Xóa toàn bộ giỏ hàng
router.delete('/clear', cartController.clearCart);

// Sửa số lượng
router.put('/items/:id', cartController.updateCartItem);

// Xóa một sản phẩm
router.delete('/items/:id', cartController.removeCartItem);

module.exports = router;
