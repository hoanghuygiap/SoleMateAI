
const variantModel = require('../models/variantModel');

const isValidId = (id) =>
  Number.isInteger(Number(id)) && Number(id) > 0;

const handleError = (res, error) => {
  console.error(error);

  if (error.code === '23505') {
    return res.status(409).json({
      success: false,
      message: 'SKU hoặc cặp sản phẩm - size - màu sắc đã tồn tại'
    });
  }

  if (error.code === '23503') {
    return res.status(409).json({
      success: false,
      message: 'Không thể xóa biến thể vì đang được giỏ hàng hoặc đơn hàng sử dụng'
    });
  }

  return res.status(500).json({
    success: false,
    message: 'Lỗi máy chủ'
  });
};

// GET /api/products/:id/variants
const getVariantsByProductId = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID sản phẩm không hợp lệ'
      });
    }

    const exists = await variantModel.productExists(id);

    if (!exists) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }

    const variants = await variantModel.getVariantsByProductId(id);

    res.json({
      success: true,
      message: 'Lấy danh sách biến thể thành công',
      data: variants
    });
  } catch (error) {
    handleError(res, error);
  }
};

// GET /api/variants/:id
const getVariantById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID biến thể không hợp lệ'
      });
    }

    const variant = await variantModel.getVariantById(id);

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy biến thể'
      });
    }

    res.json({
      success: true,
      data: variant
    });
  } catch (error) {
    handleError(res, error);
  }
};

// POST /api/products/:id/variants
const createVariant = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      size,
      color,
      sku,
      stockQuantity = 0,
      priceOverride = null,
      imageUrl = null
    } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID sản phẩm không hợp lệ'
      });
    }

    if (
      !size?.toString().trim() ||
      !color?.trim() ||
      !sku?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Size, màu sắc và SKU là bắt buộc'
      });
    }

    if (
      !Number.isInteger(Number(stockQuantity)) ||
      Number(stockQuantity) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Số lượng tồn kho phải là số nguyên không âm'
      });
    }

    if (
      priceOverride !== null &&
      (!Number.isFinite(Number(priceOverride)) ||
        Number(priceOverride) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Giá riêng phải là số không âm hoặc null'
      });
    }

    const exists = await variantModel.productExists(id);

    if (!exists) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }

    const variant = await variantModel.createVariant(id, {
      size: size.toString().trim(),
      color: color.trim(),
      sku: sku.trim(),
      stockQuantity: Number(stockQuantity),
      priceOverride:
        priceOverride === null ? null : Number(priceOverride),
      imageUrl
    });

    res.status(201).json({
      success: true,
      message: 'Thêm biến thể thành công',
      data: variant
    });
  } catch (error) {
    handleError(res, error);
  }
};

// PUT /api/variants/:id
const updateVariant = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID biến thể không hợp lệ'
      });
    }

    const {
      size,
      color,
      sku,
      stockQuantity,
      priceOverride,
      isActive
    } = req.body;

    if (size !== undefined && !String(size).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Size không hợp lệ'
      });
    }

    if (color !== undefined && !color.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Màu sắc không hợp lệ'
      });
    }

    if (sku !== undefined && !sku.trim()) {
      return res.status(400).json({
        success: false,
        message: 'SKU không hợp lệ'
      });
    }

    if (
      stockQuantity !== undefined &&
      (!Number.isInteger(Number(stockQuantity)) ||
        Number(stockQuantity) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Tồn kho phải là số nguyên không âm'
      });
    }

    if (
      priceOverride !== undefined &&
      priceOverride !== null &&
      (!Number.isFinite(Number(priceOverride)) ||
        Number(priceOverride) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Giá riêng phải là số không âm hoặc null'
      });
    }

    if (isActive !== undefined && typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isActive phải là true hoặc false'
      });
    }

    const variant = await variantModel.updateVariant(id, {
      size: size === undefined ? undefined : String(size).trim(),
      color: color?.trim(),
      sku: sku?.trim(),
      stockQuantity:
        stockQuantity === undefined ? undefined : Number(stockQuantity),
      priceOverride:
        priceOverride === undefined || priceOverride === null
          ? undefined
          : Number(priceOverride),
      isActive
    });

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy biến thể'
      });
    }

    res.json({
      success: true,
      message: 'Cập nhật biến thể thành công',
      data: variant
    });
  } catch (error) {
    handleError(res, error);
  }
};

// DELETE /api/variants/:id
const deleteVariant = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID biến thể không hợp lệ'
      });
    }

    const variant = await variantModel.deleteVariant(id);

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy biến thể'
      });
    }

    res.json({
      success: true,
      message: 'Xóa biến thể thành công',
      data: variant
    });
  } catch (error) {
    handleError(res, error);
  }
};

// PUT /api/variants/:id/stock
const updateVariantStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { stockQuantity } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID biến thể không hợp lệ'
      });
    }

    if (
      stockQuantity === undefined ||
      !Number.isInteger(Number(stockQuantity)) ||
      Number(stockQuantity) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'stockQuantity phải là số nguyên không âm'
      });
    }

    const variant = await variantModel.updateVariantStock(
      id,
      Number(stockQuantity)
    );

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy biến thể'
      });
    }

    res.json({
      success: true,
      message: 'Cập nhật tồn kho thành công',
      data: variant
    });
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = {
  getVariantsByProductId,
  getVariantById,
  createVariant,
  updateVariant,
  deleteVariant,
  updateVariantStock
};
