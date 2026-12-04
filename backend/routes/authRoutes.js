
const express = require('express')
const router = express.Router()

const authController = require('../controllers/authController')
const authMiddleware = require('../middleware/authMiddleware')

// Đăng ký tài khoản
router.post('/register', authController.register)

// Đăng nhập
router.post('/login', authController.login)

// Lấy thông tin tài khoản hiện tại
router.get('/me', authMiddleware, authController.getMe)

// Đổi mật khẩu
router.put(
  '/change-password',
  authMiddleware,
  authController.changePassword
)

// Đăng xuất
router.post(
  '/logout',
  authMiddleware,
  authController.logout
)

module.exports = router
