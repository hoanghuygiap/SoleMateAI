
const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// Tất cả API trong file đều yêu cầu đăng nhập
router.use(authMiddleware);

// =====================================================
// NHÓM 1: API HỒ SƠ NGƯỜI DÙNG
// =====================================================

// GET /api/users/profile
router.get('/profile', userController.getProfile);

// PUT /api/users/profile
router.put('/profile', userController.updateProfile);

// PUT /api/users/measurements
router.put('/measurements', userController.updateMeasurements);

// GET /api/users/preferences
router.get('/preferences', userController.getPreferences);

// PUT /api/users/preferences
router.put('/preferences', userController.updatePreferences);

// =====================================================
// NHÓM 2: API ADMIN QUẢN LÝ KHÁCH HÀNG
// Chỉ tài khoản Admin được phép truy cập
// =====================================================

// GET /api/users/admin?page=1&limit=10&search=
router.get(
  '/admin',
  adminMiddleware,
  userController.getAllUsers
);

// GET /api/users/admin/:id
router.get(
  '/admin/:id',
  adminMiddleware,
  userController.getUserDetail
);

// PUT /api/users/admin/:id
router.put(
  '/admin/:id',
  adminMiddleware,
  userController.adminUpdateUser
);

// PATCH /api/users/admin/:id/status
router.patch(
  '/admin/:id/status',
  adminMiddleware,
  userController.updateUserStatus
);

module.exports = router;
