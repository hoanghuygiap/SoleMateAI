
const express = require('express');
const router = express.Router();

const paymentController = require('../controllers/paymentController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// Tất cả API đều yêu cầu đăng nhập
router.use(authMiddleware);

// Customer và Admin: xem thông tin thanh toán
router.get(
  '/payments/:id',
  paymentController.getPayment
);

// Customer: xem lịch sử thanh toán của đơn hàng
router.get(
  '/orders/:id/payments',
  paymentController.getOrderPayments
);

// Customer: tạo bản ghi thanh toán
router.post(
  '/payments',
  paymentController.createPayment
);

// Admin: xác nhận thanh toán thủ công
router.post(
  '/payments/:id/confirm',
  adminMiddleware,
  paymentController.confirmPayment
);

// Admin: cập nhật trạng thái hoàn tiền
router.post(
  '/payments/:id/refund',
  adminMiddleware,
  paymentController.refundPayment
);

// Admin: quản lý tất cả thanh toán
router.get(
  '/admin/payments',
  adminMiddleware,
  paymentController.getAllPayments
);

module.exports = router;
