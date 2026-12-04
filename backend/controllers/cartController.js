
const cartModel = require('../models/cartModel');

const isValidId = (id) =>
  Number.isInteger(Number(id)) && Number(id) > 0;

const handleError = (res, error) => {
  console.error(error);

  return res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Lỗi máy chủ'
  });
};

// GET /api/cart
const getCart = async (req, res) => {
  try {
    const userId = req.user.user_id;

    const cart = await cartModel.getCart(userId);

    res.json({
      success: true,
      message: 'Lấy giỏ hàng thành công',
      data: cart
    });
  } catch (error) {
    handleError(res, error);
  }
};

// POST /api/cart/items
const addCartItem = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { variantId, quantity = 1 } = req.body;

    if (!isValidId(variantId)) {
      return res.status(400).json({
        success: false,
        message: 'variantId không hợp lệ'
      });
    }

    if (
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Số lượng phải là số nguyên lớn hơn 0'
      });
    }

    const item = await cartModel.addCartItem(
      userId,
      Number(variantId),
      Number(quantity)
    );

    res.status(201).json({
      success: true,
      message: 'Thêm sản phẩm vào giỏ hàng thành công',
      data: item
    });
  } catch (error) {
    handleError(res, error);
  }
};

// PUT /api/cart/items/:id
const updateCartItem = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { id } = req.params;
    const { quantity } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID sản phẩm trong giỏ không hợp lệ'
      });
    }

    if (
      quantity === undefined ||
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Số lượng phải là số nguyên lớn hơn 0'
      });
    }

    const item = await cartModel.updateCartItem(
      userId,
      Number(id),
      Number(quantity)
    );

    res.json({
      success: true,
      message: 'Cập nhật số lượng thành công',
      data: item
    });
  } catch (error) {
    handleError(res, error);
  }
};

// DELETE /api/cart/items/:id
const removeCartItem = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID sản phẩm trong giỏ không hợp lệ'
      });
    }

    const item = await cartModel.removeCartItem(
      userId,
      Number(id)
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm trong giỏ hàng'
      });
    }

    res.json({
      success: true,
      message: 'Xóa sản phẩm khỏi giỏ hàng thành công',
      data: item
    });
  } catch (error) {
    handleError(res, error);
  }
};

// DELETE /api/cart/clear
const clearCart = async (req, res) => {
  try {
    const userId = req.user.user_id;

    const deletedCount = await cartModel.clearCart(userId);

    res.json({
      success: true,
      message: 'Xóa toàn bộ giỏ hàng thành công',
      deletedCount
    });
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart
};
