
const express = require('express');
const router = express.Router();

const wishlistController = require('../controllers/wishlistController');
const authMiddleware = require('../middleware/authMiddleware');

// Yêu cầu đăng nhập
router.use(authMiddleware);

// Chỉ Customer được sử dụng Wishlist
router.use((req, res, next) => {
  if (req.user.role !== 'customer') {
    return res.status(403).json({
      success: false,
      message: 'Chỉ khách hàng mới được sử dụng danh sách yêu thích'
    });
  }

  next();
});

// Xem danh sách
router.get('/', wishlistController.getWishlist);

// Thêm sản phẩm
router.post('/', wishlistController.addWishlist);

// Xóa toàn bộ - phải đặt trước route /:productId
router.delete('/clear', wishlistController.clearWishlist);

// Xóa một sản phẩm
router.delete('/:productId', wishlistController.removeWishlist);

module.exports = router;
