
const userModel = require('../models/userModel');

// =====================================================
// NHÓM 1: USER PROFILE
// =====================================================

// 1. Xem hồ sơ người dùng
// GET /api/users/profile
const getProfile = async (req, res) => {
  try {
    const user = await userModel.getUserProfile(req.user.user_id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tài khoản!'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Lấy hồ sơ thành công!',
      data: user
    });
  } catch (error) {
    console.error('Get profile error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy hồ sơ người dùng!'
    });
  }
};

// 2. Cập nhật hồ sơ người dùng
// PUT /api/users/profile
const updateProfile = async (req, res) => {
  try {
    const {
      fullName,
      phone,
      gender,
      avatarUrl
    } = req.body;

    if (
      fullName === undefined &&
      phone === undefined &&
      gender === undefined &&
      avatarUrl === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp thông tin cần cập nhật!'
      });
    }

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
        message: 'Họ tên không được để trống và không quá 150 ký tự!'
      });
    }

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

    const user = await userModel.updateUserProfile(
      req.user.user_id,
      {
        fullName: typeof fullName === 'string'
          ? fullName.trim()
          : fullName,

        phone: typeof phone === 'string'
          ? phone.trim()
          : phone,

        gender,
        avatarUrl
      }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tài khoản!'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Cập nhật hồ sơ thành công!',
      data: user
    });
  } catch (error) {
    console.error('Update profile error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật hồ sơ!'
    });
  }
};

// =====================================================
// NHÓM 2: FOOT MEASUREMENTS
// =====================================================

// 3. Cập nhật số đo bàn chân
// PUT /api/users/measurements
const updateMeasurements = async (req, res) => {
  try {
    const {
      footLengthCm,
      footWidthCm,
      preferredSize
    } = req.body;

    if (
      footLengthCm === undefined &&
      footWidthCm === undefined &&
      preferredSize === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập ít nhất một thông tin!'
      });
    }

    if (
      footLengthCm !== undefined &&
      (
        footLengthCm === null ||
        footLengthCm === '' ||
        !Number.isFinite(Number(footLengthCm)) ||
        Number(footLengthCm) <= 0 ||
        Number(footLengthCm) > 50
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Chiều dài bàn chân phải lớn hơn 0 và không quá 50 cm!'
      });
    }

    if (
      footWidthCm !== undefined &&
      (
        footWidthCm === null ||
        footWidthCm === '' ||
        !Number.isFinite(Number(footWidthCm)) ||
        Number(footWidthCm) <= 0 ||
        Number(footWidthCm) > 30
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Chiều rộng bàn chân phải lớn hơn 0 và không quá 30 cm!'
      });
    }

    if (
      preferredSize !== undefined &&
      (
        typeof preferredSize !== 'string' ||
        !/^[0-9]{2}(\.[0-9])?$/.test(preferredSize)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Size giày không hợp lệ!'
      });
    }

    const user = await userModel.updateUserMeasurements(
      req.user.user_id,
      {
        footLengthCm: footLengthCm !== undefined
          ? Number(footLengthCm)
          : undefined,

        footWidthCm: footWidthCm !== undefined
          ? Number(footWidthCm)
          : undefined,

        preferredSize
      }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy tài khoản!'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Cập nhật số đo bàn chân thành công!',
      data: user
    });
  } catch (error) {
    console.error('Update measurements error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật số đo bàn chân!'
    });
  }
};

// =====================================================
// NHÓM 3: USER PREFERENCES
// =====================================================

// 4. Xem sở thích
// GET /api/users/preferences
const getPreferences = async (req, res) => {
  try {
    const preferences = await userModel.getUserPreferences(
      req.user.user_id
    );

    return res.status(200).json({
      success: true,
      message: 'Lấy sở thích thành công!',
      data: preferences
    });
  } catch (error) {
    console.error('Get preferences error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy sở thích!'
    });
  }
};

// 5. Cập nhật sở thích
// PUT /api/users/preferences
const updatePreferences = async (req, res) => {
  try {
    const { preferences } = req.body;

    if (!Array.isArray(preferences)) {
      return res.status(400).json({
        success: false,
        message: 'Preferences phải là một mảng!'
      });
    }

    if (preferences.length > 50) {
      return res.status(400).json({
        success: false,
        message: 'Chỉ được cập nhật tối đa 50 sở thích!'
      });
    }

    for (const item of preferences) {
      if (
        !item ||
        typeof item.preferenceType !== 'string' ||
        !item.preferenceType.trim() ||
        item.preferenceType.trim().length > 100 ||
        typeof item.preferenceValue !== 'string' ||
        !item.preferenceValue.trim() ||
        item.preferenceValue.trim().length > 255
      ) {
        return res.status(400).json({
          success: false,
          message: 'Loại sở thích hoặc giá trị sở thích không hợp lệ!'
        });
      }

      const weight = item.preferenceWeight === undefined
        ? 1
        : Number(item.preferenceWeight);

      if (
        !Number.isFinite(weight) ||
        weight < 0 ||
        weight > 10
      ) {
        return res.status(400).json({
          success: false,
          message: 'Trọng số sở thích phải từ 0 đến 10!'
        });
      }
    }

    const normalizedPreferences = preferences.map(item => ({
      preferenceType: item.preferenceType.trim(),
      preferenceValue: item.preferenceValue.trim(),
      preferenceWeight: item.preferenceWeight === undefined
        ? 1
        : Number(item.preferenceWeight)
    }));

    const result = await userModel.updateUserPreferences(
      req.user.user_id,
      normalizedPreferences
    );

    return res.status(200).json({
      success: true,
      message: 'Cập nhật sở thích thành công!',
      data: result
    });
  } catch (error) {
    console.error('Update preferences error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật sở thích!'
    });
  }
};

// =====================================================
// NHÓM 4: ADMIN CUSTOMER MANAGEMENT
// =====================================================

// 6. Lấy danh sách khách hàng
// GET /api/users/admin
const getAllUsers = async (req, res) => {
  try {
    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const search = String(req.query.search || '').trim();

    const result = await userModel.getAllUsers(
      page,
      limit,
      search
    );

    return res.status(200).json({
      success: true,
      message: 'Lấy danh sách khách hàng thành công!',
      data: result
    });
  } catch (error) {
    console.error('Admin get users error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách khách hàng!'
    });
  }
};

// 7. Xem chi tiết khách hàng
// GET /api/users/admin/:id
const getUserDetail = async (req, res) => {
  try {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'ID khách hàng không hợp lệ!'
      });
    }

    const user = await userModel.getUserById(userId);

    if (!user || user.role !== 'customer') {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy khách hàng!'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Lấy thông tin khách hàng thành công!',
      data: user
    });
  } catch (error) {
    console.error('Admin get user detail error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin khách hàng!'
    });
  }
};

// 8. Cập nhật thông tin khách hàng
// PUT /api/users/admin/:id
const adminUpdateUser = async (req, res) => {
  try {
    const userId = Number(req.params.id);
    const {
      fullName,
      phone,
      gender
    } = req.body;

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'ID khách hàng không hợp lệ!'
      });
    }

    if (
      fullName === undefined &&
      phone === undefined &&
      gender === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp thông tin cần cập nhật!'
      });
    }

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
        message: 'Họ tên không hợp lệ!'
      });
    }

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

    const existingUser = await userModel.getUserById(userId);

    if (!existingUser || existingUser.role !== 'customer') {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy khách hàng!'
      });
    }

    const updatedUser = await userModel.adminUpdateUser(
      userId,
      {
        fullName: fullName === undefined
          ? undefined
          : fullName.trim(),

        phone: phone === undefined
          ? undefined
          : phone === null
            ? null
            : phone.trim(),

        gender
      }
    );

    return res.status(200).json({
      success: true,
      message: 'Cập nhật khách hàng thành công!',
      data: updatedUser
    });
  } catch (error) {
    console.error('Admin update user error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật khách hàng!'
    });
  }
};

// 9. Khóa / mở khóa tài khoản khách hàng
// PATCH /api/users/admin/:id/status
const updateUserStatus = async (req, res) => {
  try {
    const userId = Number(req.params.id);
    const { isActive } = req.body;

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'ID khách hàng không hợp lệ!'
      });
    }

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isActive phải là true hoặc false!'
      });
    }

    const existingUser = await userModel.getUserById(userId);

    if (!existingUser || existingUser.role !== 'customer') {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy khách hàng!'
      });
    }

    const updatedUser = await userModel.updateUserStatus(
      userId,
      isActive
    );

    return res.status(200).json({
      success: true,
      message: isActive
        ? 'Mở khóa tài khoản thành công!'
        : 'Khóa tài khoản thành công!',
      data: updatedUser
    });
  } catch (error) {
    console.error('Admin update user status error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật trạng thái tài khoản!'
    });
  }
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  // User Profile
  getProfile,
  updateProfile,
  updateMeasurements,
  getPreferences,
  updatePreferences,

  // Admin Customer Management
  getAllUsers,
  getUserDetail,
  adminUpdateUser,
  updateUserStatus
};
