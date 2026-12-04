
const addressModel = require('../models/addressModel');

// GET /api/addresses
const getAddresses = async (req, res) => {
  try {
    const addresses = await addressModel.getAddressesByUser(
      req.user.user_id
    );

    res.status(200).json({
      success: true,
      data: addresses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách địa chỉ',
      error: error.message
    });
  }
};

// GET /api/addresses/:id
const getAddress = async (req, res) => {
  try {
    const address = await addressModel.getAddressById(
      req.params.id,
      req.user.user_id
    );

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy địa chỉ'
      });
    }

    res.status(200).json({
      success: true,
      data: address
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy chi tiết địa chỉ',
      error: error.message
    });
  }
};

// POST /api/addresses
const createAddress = async (req, res) => {
  try {
    const {
      recipientName,
      phone,
      province,
      district,
      ward,
      streetAddress,
      isDefault
    } = req.body;

    if (!recipientName || !phone || !province || !streetAddress) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập họ tên, số điện thoại, tỉnh/thành phố và địa chỉ đường'
      });
    }

    const address = await addressModel.createAddress(
      req.user.user_id,
      {
        recipientName,
        phone,
        province,
        district,
        ward,
        streetAddress,
        isDefault
      }
    );

    res.status(201).json({
      success: true,
      message: 'Thêm địa chỉ thành công',
      data: address
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi thêm địa chỉ',
      error: error.message
    });
  }
};

// PUT /api/addresses/:id
const updateAddress = async (req, res) => {
  try {
    const {
      recipientName,
      phone,
      province,
      district,
      ward,
      streetAddress,
      isDefault
    } = req.body;

    if (
      recipientName === '' ||
      phone === '' ||
      province === '' ||
      streetAddress === ''
    ) {
      return res.status(400).json({
        success: false,
        message: 'Các trường họ tên, số điện thoại, tỉnh/thành phố và địa chỉ đường không được để trống'
      });
    }

    const address = await addressModel.updateAddress(
      req.params.id,
      req.user.user_id,
      {
        recipientName,
        phone,
        province,
        district,
        ward,
        streetAddress,
        isDefault
      }
    );

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy địa chỉ'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Cập nhật địa chỉ thành công',
      data: address
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật địa chỉ',
      error: error.message
    });
  }
};

// DELETE /api/addresses/:id
const deleteAddress = async (req, res) => {
  try {
    const address = await addressModel.deleteAddress(
      req.params.id,
      req.user.user_id
    );

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy địa chỉ'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Xóa địa chỉ thành công',
      data: address
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa địa chỉ',
      error: error.message
    });
  }
};

// PUT /api/addresses/:id/default
const setDefaultAddress = async (req, res) => {
  try {
    const address = await addressModel.setDefaultAddress(
      req.params.id,
      req.user.user_id
    );

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy địa chỉ'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Đặt địa chỉ mặc định thành công',
      data: address
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi đặt địa chỉ mặc định',
      error: error.message
    });
  }
};

module.exports = {
  getAddresses,
  getAddress,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress
};
