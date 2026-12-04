
const express = require('express');
const router = express.Router();

const behaviorController = require('../controllers/behaviorController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// Customer ghi nhận hành vi
router.post(
    '/behavior',
    authMiddleware,
    behaviorController.createBehavior
);

// Customer xem lịch sử hành vi của mình
router.get(
    '/users/behavior',
    authMiddleware,
    behaviorController.getUserBehavior
);

// Admin xem và thống kê hành vi toàn hệ thống
router.get(
    '/admin/behavior',
    authMiddleware,
    adminMiddleware,
    behaviorController.getAllBehavior
);

module.exports = router;
