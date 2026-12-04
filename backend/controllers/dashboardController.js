
const dashboardModel = require('../models/dashboardModel');

// Hàm xử lý lỗi dùng chung
const handleError = (res, error, message) => {
    console.error(message, error);

    return res.status(500).json({
        success: false,
        message,
        error: process.env.NODE_ENV === 'development'
            ? error.message
            : undefined
    });
};

// ========================================
// 1. DASHBOARD TỔNG QUAN
// GET /api/admin/dashboard
// ========================================
const getDashboard = async (req, res) => {
    try {
        const data = await dashboardModel.getDashboard();

        return res.status(200).json({
            success: true,
            message: 'Lấy dữ liệu Dashboard thành công!',
            data
        });
    } catch (error) {
        return handleError(
            res,
            error,
            'Không thể lấy dữ liệu Dashboard!'
        );
    }
};

// ========================================
// 2. THỐNG KÊ DOANH THU
// GET /api/admin/statistics/revenue
// ========================================
const getRevenueStatistics = async (req, res) => {
    try {
        const data = await dashboardModel.getRevenueStatistics();

        return res.status(200).json({
            success: true,
            message: 'Lấy thống kê doanh thu thành công!',
            data
        });
    } catch (error) {
        return handleError(
            res,
            error,
            'Không thể thống kê doanh thu!'
        );
    }
};

// ========================================
// 3. THỐNG KÊ ĐƠN HÀNG
// GET /api/admin/statistics/orders
// ========================================
const getOrderStatistics = async (req, res) => {
    try {
        const data = await dashboardModel.getOrderStatistics();

        return res.status(200).json({
            success: true,
            message: 'Lấy thống kê đơn hàng thành công!',
            data
        });
    } catch (error) {
        return handleError(
            res,
            error,
            'Không thể thống kê đơn hàng!'
        );
    }
};

// ========================================
// 4. THỐNG KÊ SẢN PHẨM
// GET /api/admin/statistics/products
// ========================================
const getProductStatistics = async (req, res) => {
    try {
        const data = await dashboardModel.getProductStatistics();

        return res.status(200).json({
            success: true,
            message: 'Lấy thống kê sản phẩm thành công!',
            data
        });
    } catch (error) {
        return handleError(
            res,
            error,
            'Không thể thống kê sản phẩm!'
        );
    }
};

// ========================================
// 5. THỐNG KÊ NGƯỜI DÙNG
// GET /api/admin/statistics/users
// ========================================
const getUserStatistics = async (req, res) => {
    try {
        const data = await dashboardModel.getUserStatistics();

        return res.status(200).json({
            success: true,
            message: 'Lấy thống kê người dùng thành công!',
            data
        });
    } catch (error) {
        return handleError(
            res,
            error,
            'Không thể thống kê người dùng!'
        );
    }
};

// ========================================
// 6. TOP SẢN PHẨM BÁN CHẠY
// GET /api/admin/statistics/top-products
// ========================================
const getTopProducts = async (req, res) => {
    try {
        const limit = Math.min(
            Math.max(parseInt(req.query.limit, 10) || 10, 1),
            100
        );

        const data = await dashboardModel.getTopProducts(limit);

        return res.status(200).json({
            success: true,
            message: 'Lấy danh sách sản phẩm bán chạy thành công!',
            data
        });
    } catch (error) {
        return handleError(
            res,
            error,
            'Không thể lấy sản phẩm bán chạy!'
        );
    }
};

// ========================================
// 7. SẢN PHẨM SẮP HẾT HÀNG
// GET /api/admin/statistics/low-stock
// ========================================
const getLowStockProducts = async (req, res) => {
    try {
        const threshold = Math.min(
            Math.max(parseInt(req.query.threshold, 10) || 5, 0),
            100000
        );

        const data = await dashboardModel.getLowStockProducts(threshold);

        return res.status(200).json({
            success: true,
            message: 'Lấy danh sách sản phẩm sắp hết hàng thành công!',
            threshold,
            total: data.length,
            data
        });
    } catch (error) {
        return handleError(
            res,
            error,
            'Không thể lấy danh sách sản phẩm sắp hết hàng!'
        );
    }
};

module.exports = {
    getDashboard,
    getRevenueStatistics,
    getOrderStatistics,
    getProductStatistics,
    getUserStatistics,
    getTopProducts,
    getLowStockProducts
};
