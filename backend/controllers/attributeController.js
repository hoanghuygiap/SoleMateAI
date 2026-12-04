
const attributeModel = require('../models/attributeModel');

const isValidId = (id) =>
  Number.isInteger(Number(id)) && Number(id) > 0;

const handleError = (res, error) => {
  console.error(error);

  if (error.code === '23505') {
    return res.status(409).json({
      success: false,
      message: 'Tên thuộc tính này đã tồn tại trong sản phẩm'
    });
  }

  if (error.code === '23503') {
    return res.status(400).json({
      success: false,
      message: 'Sản phẩm không hợp lệ'
    });
  }

  return res.status(500).json({
    success: false,
    message: 'Lỗi máy chủ'
  });
};

// POST /api/products/:id/attributes
const createAttribute = async (req, res) => {
  try {
    const { id } = req.params;
    const { attributeName, attributeValue } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID sản phẩm không hợp lệ'
      });
    }

    if (
      typeof attributeName !== 'string' ||
      !attributeName.trim() ||
      typeof attributeValue !== 'string' ||
      !attributeValue.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Tên và giá trị thuộc tính là bắt buộc'
      });
    }

    const exists = await attributeModel.productExists(id);

    if (!exists) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }

    const attribute = await attributeModel.createAttribute(id, {
      attributeName: attributeName.trim(),
      attributeValue: attributeValue.trim()
    });

    return res.status(201).json({
      success: true,
      message: 'Thêm thuộc tính sản phẩm thành công',
      data: attribute
    });
  } catch (error) {
    handleError(res, error);
  }
};

// PUT /api/attributes/:id
const updateAttribute = async (req, res) => {
  try {
    const { id } = req.params;
    const { attributeName, attributeValue } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID thuộc tính không hợp lệ'
      });
    }

    if (attributeName === undefined && attributeValue === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp thông tin cần cập nhật'
      });
    }

    if (
      attributeName !== undefined &&
      (typeof attributeName !== 'string' || !attributeName.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Tên thuộc tính không hợp lệ'
      });
    }

    if (
      attributeValue !== undefined &&
      (typeof attributeValue !== 'string' || !attributeValue.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Giá trị thuộc tính không hợp lệ'
      });
    }

    const attribute = await attributeModel.updateAttribute(id, {
      attributeName:
        attributeName === undefined ? undefined : attributeName.trim(),
      attributeValue:
        attributeValue === undefined ? undefined : attributeValue.trim()
    });

    if (!attribute) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thuộc tính'
      });
    }

    return res.json({
      success: true,
      message: 'Cập nhật thuộc tính thành công',
      data: attribute
    });
  } catch (error) {
    handleError(res, error);
  }
};

// DELETE /api/attributes/:id
const deleteAttribute = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID thuộc tính không hợp lệ'
      });
    }

    const attribute = await attributeModel.deleteAttribute(id);

    if (!attribute) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thuộc tính'
      });
    }

    return res.json({
      success: true,
      message: 'Xóa thuộc tính thành công',
      data: attribute
    });
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = {
  createAttribute,
  updateAttribute,
  deleteAttribute
};
