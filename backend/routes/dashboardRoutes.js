
const express = require('express');
const router = express.Router();

const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// Tất cả API Dashboard chỉ dành cho Admin
router.use(authMiddleware);
router.use(adminMiddleware);

// 1. Tổng quan hệ thống
router.get('/dashboard', dashboardController.getDashboard);

// 2. Thống kê doanh thu
router.get(
    '/statistics/revenue',
    dashboardController.getRevenueStatistics
);

// 3. Thống kê đơn hàng
router.get(
    '/statistics/orders',
    dashboardController.getOrderStatistics
);

// 4. Thống kê sản phẩm
router.get(
    '/statistics/products',
    dashboardController.getProductStatistics
);

// 5. Thống kê người dùng
router.get(
    '/statistics/users',
    dashboardController.getUserStatistics
);

// 6. Sản phẩm bán chạy
router.get(
    '/statistics/top-products',
    dashboardController.getTopProducts
);

// 7. Sản phẩm sắp hết hàng
router.get(
    '/statistics/low-stock',
    dashboardController.getLowStockProducts
);

module.exports = router;
