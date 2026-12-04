
const express = require('express');
const router = express.Router();

const adminUserController = require('../controllers/adminUserController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// Tất cả API bên dưới đều yêu cầu đăng nhập và quyền Admin
router.use(authMiddleware);
router.use(adminMiddleware);

// 1. Lấy danh sách người dùng
// GET /api/admin/users
router.get('/', adminUserController.getAllUsers);

// 2. Xem chi tiết người dùng
// GET /api/admin/users/:id
router.get('/:id', adminUserController.getUserById);

// 3. Cập nhật thông tin người dùng
// PUT /api/admin/users/:id
router.put('/:id', adminUserController.updateUser);

// 4. Khóa / mở khóa tài khoản
// PUT /api/admin/users/:id/status
router.put('/:id/status', adminUserController.updateUserStatus);

// 5. Xóa người dùng
// DELETE /api/admin/users/:id
router.delete('/:id', adminUserController.deleteUser);

module.exports = router;
