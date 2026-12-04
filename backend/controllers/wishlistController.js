
const wishlistModel = require('../models/wishlistModel');

const isValidId = (id) =>
  Number.isInteger(Number(id)) && Number(id) > 0;

// GET /api/wishlist
const getWishlist = async (req, res) => {
  try {
    const userId = req.user.user_id;

    const wishlist = await wishlistModel.getWishlist(userId);

    res.json({
      success: true,
      message: 'Lấy danh sách yêu thích thành công',
      data: wishlist,
      total: wishlist.length
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: 'Không thể lấy danh sách yêu thích'
    });
  }
};

// POST /api/wishlist
const addWishlist = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { productId } = req.body;

    if (!isValidId(productId)) {
      return res.status(400).json({
        success: false,
        message: 'productId không hợp lệ'
      });
    }

    const exists = await wishlistModel.productExists(productId);

    if (!exists) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm hoặc sản phẩm đã ngừng kinh doanh'
      });
    }

    const wishlist = await wishlistModel.addWishlist(
      userId,
      Number(productId)
    );

    if (!wishlist) {
      return res.status(409).json({
        success: false,
        message: 'Sản phẩm đã có trong danh sách yêu thích'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Thêm sản phẩm vào yêu thích thành công',
      data: wishlist
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: 'Không thể thêm sản phẩm yêu thích'
    });
  }
};

// DELETE /api/wishlist/:productId
const removeWishlist = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { productId } = req.params;

    if (!isValidId(productId)) {
      return res.status(400).json({
        success: false,
        message: 'productId không hợp lệ'
      });
    }

    const wishlist = await wishlistModel.removeWishlist(
      userId,
      Number(productId)
    );

    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: 'Sản phẩm không có trong danh sách yêu thích'
      });
    }

    res.json({
      success: true,
      message: 'Xóa sản phẩm khỏi danh sách yêu thích thành công',
      data: wishlist
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: 'Không thể xóa sản phẩm yêu thích'
    });
  }
};

// DELETE /api/wishlist/clear
const clearWishlist = async (req, res) => {
  try {
    const userId = req.user.user_id;

    const deletedCount = await wishlistModel.clearWishlist(userId);

    res.json({
      success: true,
      message: 'Xóa toàn bộ danh sách yêu thích thành công',
      deletedCount
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: 'Không thể xóa danh sách yêu thích'
    });
  }
};

module.exports = {
  getWishlist,
  addWishlist,
  removeWishlist,
  clearWishlist
};
