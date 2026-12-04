
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const userModel = require('../models/userModel')

// Tạo JWT
const generateToken = (user) => {
  return jwt.sign(
    {
      user_id: user.user_id,
      email: user.email,
      role: user.role,
      token_version: user.token_version ?? 0,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '7d',
    }
  )
}

// ===============================
// ĐĂNG KÝ
// POST /api/auth/register
// ===============================
const register = async (req, res) => {
  try {
    const {
      email,
      password,
      fullName,
      phone,
      gender,
    } = req.body

    // Kiểm tra dữ liệu bắt buộc
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email và mật khẩu là bắt buộc!',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    // Kiểm tra định dạng email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Email không hợp lệ!',
      })
    }

    // Kiểm tra độ dài mật khẩu
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Mật khẩu phải có ít nhất 8 ký tự!',
      })
    }

    // Kiểm tra giới tính
    if (
      gender &&
      !['Nam', 'Nu', 'Khac'].includes(gender)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Giới tính không hợp lệ!',
      })
    }

    // Kiểm tra email đã tồn tại
    const existingUser = await userModel.findUserByEmail(
      normalizedEmail
    )

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email đã được đăng ký!',
      })
    }

    // Mã hóa mật khẩu
    const passwordHash = await bcrypt.hash(password, 12)

    // Tạo tài khoản
    const newUser = await userModel.createUser({
      email: normalizedEmail,
      passwordHash,
      fullName,
      phone,
      gender,
    })

    // Cấp JWT
    const token = generateToken(newUser)

    return res.status(201).json({
      success: true,
      message: 'Đăng ký tài khoản thành công!',
      token,
      user: newUser,
    })
  } catch (error) {
    console.error('Register error:', error.message)

    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Email đã được đăng ký!',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Lỗi máy chủ khi đăng ký tài khoản!',
    })
  }
}

// ===============================
// ĐĂNG NHẬP
// POST /api/auth/login
// ===============================
const login = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập email và mật khẩu!',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    // Tìm tài khoản
    const user = await userModel.findUserByEmail(
      normalizedEmail
    )

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email hoặc mật khẩu không chính xác!',
      })
    }

    // Kiểm tra tài khoản
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'Tài khoản đã bị khóa!',
      })
    }

    // So sánh mật khẩu
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password_hash
    )

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Email hoặc mật khẩu không chính xác!',
      })
    }

    // Cấp JWT
    const token = generateToken(user)

    // Không trả về password_hash
    const {
      password_hash,
      ...safeUser
    } = user

    return res.status(200).json({
      success: true,
      message: 'Đăng nhập thành công!',
      token,
      user: safeUser,
    })
  } catch (error) {
    console.error('Login error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Lỗi máy chủ khi đăng nhập!',
    })
  }
}

// ===============================
// LẤY THÔNG TIN TÀI KHOẢN
// GET /api/auth/me
// ===============================
const getMe = async (req, res) => {
  try {
    const user = await userModel.findUserById(
      req.user.user_id
    )

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tài khoản!',
      })
    }

    return res.status(200).json({
      success: true,
      user,
    })
  } catch (error) {
    console.error('Get me error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Không thể lấy thông tin tài khoản!',
    })
  }
}


// ===============================
// ĐỔI MẬT KHẨU
// PUT /api/auth/change-password
// ===============================
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập mật khẩu hiện tại và mật khẩu mới!',
      })
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Mật khẩu mới phải có ít nhất 8 ký tự!',
      })
    }

    // Lấy mật khẩu hiện tại trong database
    const user = await userModel.findUserByEmail(req.user.email)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tài khoản!',
      })
    }

    // Kiểm tra mật khẩu hiện tại
    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password_hash
    )

    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Mật khẩu hiện tại không chính xác!',
      })
    }

    // Không cho phép dùng lại mật khẩu cũ
    const isSamePassword = await bcrypt.compare(
      newPassword,
      user.password_hash
    )

    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: 'Mật khẩu mới phải khác mật khẩu hiện tại!',
      })
    }

    // Mã hóa mật khẩu mới
    const newPasswordHash = await bcrypt.hash(newPassword, 12)

    // Cập nhật mật khẩu và thu hồi tất cả JWT cũ
    await require('../config/database').query(
      `UPDATE users
       SET password_hash = $1,
           token_version = token_version + 1,
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $2`,
      [newPasswordHash, req.user.user_id]
    )

    return res.status(200).json({
      success: true,
      message: 'Đổi mật khẩu thành công! Vui lòng đăng nhập lại.',
    })
  } catch (error) {
    console.error('Change password error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Lỗi máy chủ khi đổi mật khẩu!',
    })
  }
}

// ===============================
// ĐĂNG XUẤT
// POST /api/auth/logout
// ===============================
const logout = async (req, res) => {
  try {
    // Tăng phiên bản để vô hiệu hóa tất cả JWT cũ
    await require('../config/database').query(
      `UPDATE users
       SET token_version = token_version + 1
       WHERE user_id = $1`,
      [req.user.user_id]
    )

    return res.status(200).json({
      success: true,
      message: 'Đăng xuất thành công!',
    })
  } catch (error) {
    console.error('Logout error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Lỗi máy chủ khi đăng xuất!',
    })
  }
}

module.exports = {
  register,
  login,
  getMe,
  logout,
  changePassword,
}
