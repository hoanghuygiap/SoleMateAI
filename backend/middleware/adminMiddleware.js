
const adminMiddleware = (req, res, next) => {
  try {
    // 1. Kiểm tra đăng nhập
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Bạn chưa đăng nhập!'
      });
    }

    // 2. Kiểm tra trạng thái tài khoản
    if (req.user.is_active === false) {
      return res.status(403).json({
        success: false,
        message: 'Tài khoản của bạn đã bị khóa!'
      });
    }

    // 3. Kiểm tra quyền Admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền truy cập chức năng này!'
      });
    }

    // 4. Cho phép tiếp tục
    next();

  } catch (error) {
    console.error('Admin middleware error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi hệ thống khi kiểm tra quyền Admin!'
    });
  }
};

module.exports = adminMiddleware;
