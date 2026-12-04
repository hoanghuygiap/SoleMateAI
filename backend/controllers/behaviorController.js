
const behaviorModel = require('../models/behaviorModel');

const VALID_ACTIONS = [
    'view',
    'click',
    'add_to_cart',
    'remove_from_cart',
    'wishlist',
    'search'
];

// Kiểm tra ID hợp lệ
const isValidId = (value) => {
    return Number.isInteger(Number(value)) && Number(value) > 0;
};

// 1. Ghi nhận hành vi
const createBehavior = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const {
            productId,
            actionType,
            durationSeconds
        } = req.body;

        // Không cho Customer tự tạo sự kiện mua hàng
        if (actionType === 'purchase') {
            return res.status(403).json({
                success: false,
                message: 'Hành vi mua hàng được ghi nhận tự động từ hệ thống đặt hàng'
            });
        }

        if (!isValidId(productId)) {
            return res.status(400).json({
                success: false,
                message: 'Product ID không hợp lệ'
            });
        }

        if (!VALID_ACTIONS.includes(actionType)) {
            return res.status(400).json({
                success: false,
                message: 'Loại hành vi không hợp lệ'
            });
        }

        const duration = durationSeconds === undefined
            ? 0
            : Number(durationSeconds);

        if (
            !Number.isInteger(duration) ||
            duration < 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Thời gian tương tác phải là số nguyên không âm'
            });
        }

        const product = await behaviorModel.checkProduct(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy sản phẩm hoặc sản phẩm đã ngừng kinh doanh'
            });
        }

        const behavior = await behaviorModel.createBehavior({
            userId,
            productId: Number(productId),
            actionType,
            durationSeconds: duration
        });

        return res.status(201).json({
            success: true,
            message: 'Ghi nhận hành vi thành công',
            data: behavior
        });
    } catch (error) {
        console.error('createBehavior error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi ghi nhận hành vi'
        });
    }
};

// 2. Customer xem lịch sử hành vi của mình
const getUserBehavior = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 20;
        const actionType = req.query.actionType;

        if (
            !Number.isInteger(page) ||
            page < 1 ||
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                success: false,
                message: 'Thông tin phân trang không hợp lệ'
            });
        }

        if (
            actionType &&
            ![
                'view',
                'click',
                'add_to_cart',
                'remove_from_cart',
                'purchase',
                'wishlist',
                'search'
            ].includes(actionType)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Loại hành vi không hợp lệ'
            });
        }

        const result = await behaviorModel.getUserBehavior({
            userId,
            page,
            limit,
            actionType
        });

        return res.status(200).json({
            success: true,
            message: 'Lấy lịch sử hành vi thành công',
            data: result
        });
    } catch (error) {
        console.error('getUserBehavior error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi lấy lịch sử hành vi'
        });
    }
};

// 3. Admin xem và thống kê hành vi toàn hệ thống
const getAllBehavior = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 20;

        const { actionType, fromDate, toDate } = req.query;

        const productId = req.query.productId !== undefined
            ? Number(req.query.productId)
            : undefined;

        const userId = req.query.userId !== undefined
            ? Number(req.query.userId)
            : undefined;

        const validActions = [
            'view',
            'click',
            'add_to_cart',
            'remove_from_cart',
            'purchase',
            'wishlist',
            'search'
        ];

        if (
            !Number.isInteger(page) ||
            page < 1 ||
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                success: false,
                message: 'Thông tin phân trang không hợp lệ'
            });
        }

        if (actionType && !validActions.includes(actionType)) {
            return res.status(400).json({
                success: false,
                message: 'Loại hành vi không hợp lệ'
            });
        }

        if (
            productId !== undefined &&
            (!Number.isInteger(productId) || productId <= 0)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Product ID không hợp lệ'
            });
        }

        if (
            userId !== undefined &&
            (!Number.isInteger(userId) || userId <= 0)
        ) {
            return res.status(400).json({
                success: false,
                message: 'User ID không hợp lệ'
            });
        }

        const validDate = /^\d{4}-\d{2}-\d{2}$/;

        if (
            (fromDate && !validDate.test(fromDate)) ||
            (toDate && !validDate.test(toDate))
        ) {
            return res.status(400).json({
                success: false,
                message: 'Ngày lọc phải có định dạng YYYY-MM-DD'
            });
        }

        if (
            fromDate &&
            toDate &&
            fromDate > toDate
        ) {
            return res.status(400).json({
                success: false,
                message: 'Ngày bắt đầu không được lớn hơn ngày kết thúc'
            });
        }

        const result = await behaviorModel.getAllBehavior({
            page,
            limit,
            actionType,
            productId,
            userId,
            fromDate,
            toDate
        });

        return res.status(200).json({
            success: true,
            message: 'Lấy thống kê hành vi thành công',
            data: result
        });
    } catch (error) {
        console.error('getAllBehavior error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi thống kê hành vi'
        });
    }
};

module.exports = {
    createBehavior,
    getUserBehavior,
    getAllBehavior
};
