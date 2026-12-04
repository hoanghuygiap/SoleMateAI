
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

// ========================================
// AUTH MIDDLEWARE - XÁC THỰC JWT
// ========================================
const authMiddleware = async (req, res, next) => {
  try {
    // 1. Kiểm tra Authorization Header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập để tiếp tục!'
      });
    }

    // 2. Lấy JWT Token
    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token không được để trống!'
      });
    }

    // 3. Kiểm tra JWT_SECRET
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET chưa được cấu hình trong file .env');

      return res.status(500).json({
        success: false,
        message: 'Máy chủ chưa được cấu hình xác thực!'
      });
    }

    // 4. Xác thực chữ ký và thời hạn JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.user_id) {
      return res.status(401).json({
        success: false,
        message: 'Token không chứa thông tin người dùng hợp lệ!'
      });
    }

    // 5. Lấy thông tin người dùng từ Database
    const result = await pool.query(
      `SELECT
        user_id,
        email,
        full_name,
        role,
        is_active,
        token_version
       FROM users
       WHERE user_id = $1
       LIMIT 1`,
      [decoded.user_id]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Tài khoản không tồn tại!'
      });
    }

    const user = result.rows[0];

    // 6. Kiểm tra trạng thái tài khoản
    if (user.is_active !== true) {
      return res.status(403).json({
        success: false,
        message: 'Tài khoản của bạn đã bị khóa!'
      });
    }

    // 7. Kiểm tra phiên bản Token
    const tokenVersion = decoded.token_version ?? 0;

    if (tokenVersion !== user.token_version) {
      return res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập đã hết hiệu lực. Vui lòng đăng nhập lại!'
      });
    }

    // 8. Gắn thông tin người dùng vào Request
    req.user = {
      user_id: user.user_id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      is_active: user.is_active,
      token_version: user.token_version
    };

    req.token = token;

    // 9. Cho phép tiếp tục
    next();

  } catch (error) {

    // Token hết hạn
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token đã hết hạn. Vui lòng đăng nhập lại!'
      });
    }

    // Token sai chữ ký hoặc không hợp lệ
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Token không hợp lệ!'
      });
    }

    // Lỗi hệ thống
    console.error('Auth middleware error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi máy chủ khi xác thực tài khoản!'
    });
  }
};

module.exports = authMiddleware;
