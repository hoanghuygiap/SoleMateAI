
const express = require('express');
const router = express.Router();

const reviewController = require('../controllers/reviewController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// Tất cả API đánh giá yêu cầu đăng nhập
router.use(authMiddleware);

// =====================================================
// CUSTOMER VÀ ADMIN
// =====================================================

// Xem đánh giá của một sản phẩm
router.get(
  '/products/:id/reviews',
  reviewController.getProductReviews
);

// Xem chi tiết đánh giá
router.get(
  '/reviews/:id',
  reviewController.getReviewById
);

// Tạo đánh giá
router.post(
  '/products/:id/reviews',
  reviewController.createReview
);

// Cập nhật đánh giá
router.put(
  '/reviews/:id',
  reviewController.updateReview
);

// Xóa đánh giá
router.delete(
  '/reviews/:id',
  reviewController.deleteReview
);

// =====================================================
// CHỈ ADMIN
// =====================================================

// Lấy danh sách tất cả đánh giá
router.get(
  '/admin/reviews',
  adminMiddleware,
  reviewController.getAllReviews
);

module.exports = router;
