
const userModel = require('../models/userModel');

// ========================================
// KIỂM TRA ID HỢP LỆ
// ========================================
const isValidId = (id) => {
  return /^[1-9]\d*$/.test(String(id));
};

// ========================================
// 1. DANH SÁCH NGƯỜI DÙNG
// GET /api/admin/users
// ========================================
const getAllUsers = async (req, res) => {
  try {
    let page = Number.parseInt(req.query.page, 10) || 1;
    let limit = Number.parseInt(req.query.limit, 10) || 10;

    page = Math.max(page, 1);
    limit = Math.min(Math.max(limit, 1), 100);

    const result = await userModel.getAllUsers(page, limit);

    return res.status(200).json({
      success: true,
      message: 'Lấy danh sách người dùng thành công!',
      data: result.users,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit)
      }
    });

  } catch (error) {
    console.error('Get all users error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách người dùng!'
    });
  }
};

// ========================================
// 2. CHI TIẾT NGƯỜI DÙNG
// GET /api/admin/users/:id
// ========================================
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID người dùng không hợp lệ!'
      });
    }

    const user = await userModel.getUserById(Number(id));

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng!'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Lấy thông tin người dùng thành công!',
      data: user
    });

  } catch (error) {
    console.error('Get user by ID error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin người dùng!'
    });
  }
};

// ========================================
// 3. CẬP NHẬT NGƯỜI DÙNG
// PUT /api/admin/users/:id
// ========================================
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      fullName,
      phone,
      gender,
      avatarUrl,
      role
    } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID người dùng không hợp lệ!'
      });
    }

    // Kiểm tra người dùng tồn tại
    const existingUser = await userModel.getUserById(Number(id));

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng!'
      });
    }

    // Kiểm tra dữ liệu cập nhật
    if (
      fullName === undefined &&
      phone === undefined &&
      gender === undefined &&
      avatarUrl === undefined &&
      role === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp thông tin cần cập nhật!'
      });
    }

    // Kiểm tra họ tên
    if (
      fullName !== undefined &&
      (
        typeof fullName !== 'string' ||
        !fullName.trim() ||
        fullName.trim().length > 150
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Họ tên không hợp lệ hoặc vượt quá 150 ký tự!'
      });
    }

    // Kiểm tra số điện thoại
    if (
      phone !== undefined &&
      phone !== null &&
      (
        typeof phone !== 'string' ||
        phone.trim().length > 20
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Số điện thoại không hợp lệ!'
      });
    }

    // Kiểm tra giới tính
    if (
      gender !== undefined &&
      gender !== null &&
      !['Nam', 'Nu', 'Khac'].includes(gender)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Giới tính không hợp lệ!'
      });
    }

    // Kiểm tra avatar
    if (
      avatarUrl !== undefined &&
      avatarUrl !== null &&
      typeof avatarUrl !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Đường dẫn ảnh đại diện không hợp lệ!'
      });
    }

    // Kiểm tra quyền
    if (
      role !== undefined &&
      !['customer', 'admin'].includes(role)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Vai trò không hợp lệ!'
      });
    }

    // Không cho Admin tự hạ quyền
    if (
      Number(id) === Number(req.user.user_id) &&
      role !== undefined &&
      role !== 'admin'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Bạn không thể tự thay đổi quyền Admin của mình!'
      });
    }

    const updatedUser = await userModel.adminUpdateUser(
      Number(id),
      {
        fullName: typeof fullName === 'string'
          ? fullName.trim()
          : fullName,

        phone: typeof phone === 'string'
          ? phone.trim()
          : phone,

        gender,
        avatarUrl,
        role
      }
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng!'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Cập nhật người dùng thành công!',
      data: updatedUser
    });

  } catch (error) {
    console.error('Update user error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật người dùng!'
    });
  }
};

// ========================================
// 4. KHÓA / MỞ KHÓA TÀI KHOẢN
// PUT /api/admin/users/:id/status
// ========================================
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID người dùng không hợp lệ!'
      });
    }

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isActive phải là true hoặc false!'
      });
    }

    // Không cho Admin tự khóa tài khoản
    if (
      Number(id) === Number(req.user.user_id) &&
      isActive === false
    ) {
      return res.status(400).json({
        success: false,
        message: 'Bạn không thể tự khóa tài khoản của mình!'
      });
    }

    const existingUser = await userModel.getUserById(Number(id));

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng!'
      });
    }

    const updatedUser = await userModel.updateUserStatus(
      Number(id),
      isActive
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng!'
      });
    }

    return res.status(200).json({
      success: true,
      message: isActive
        ? 'Mở khóa tài khoản thành công!'
        : 'Khóa tài khoản thành công!',
      data: updatedUser
    });

  } catch (error) {
    console.error('Update user status error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi thay đổi trạng thái tài khoản!'
    });
  }
};

// ========================================
// 5. XÓA NGƯỜI DÙNG
// DELETE /api/admin/users/:id
// ========================================
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID người dùng không hợp lệ!'
      });
    }

    // Không cho Admin tự xóa tài khoản
    if (Number(id) === Number(req.user.user_id)) {
      return res.status(400).json({
        success: false,
        message: 'Bạn không thể tự xóa tài khoản của mình!'
      });
    }

    const existingUser = await userModel.getUserById(Number(id));

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng!'
      });
    }

    const deletedUser = await userModel.deleteUser(Number(id));

    if (!deletedUser) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng!'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Xóa người dùng thành công!',
      data: deletedUser
    });

  } catch (error) {
    console.error('Delete user error:', error);

    return res.status(500).json({
      success: false,
      message: 'Không thể xóa người dùng. Tài khoản có thể đang liên kết với đơn hàng hoặc dữ liệu khác!'
    });
  }
};

// ========================================
// EXPORT
// ========================================
module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  updateUserStatus,
  deleteUser
};
