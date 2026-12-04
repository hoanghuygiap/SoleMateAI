
const categoryModel = require('../models/categoryModel');

// =====================================================
// VALIDATION
// =====================================================

const isValidId = (id) => {
  return Number.isInteger(Number(id)) && Number(id) > 0;
};

const isValidImageUrl = (url) => {
  if (url === undefined || url === null || url === '') {
    return true;
  }

  if (typeof url !== 'string') {
    return false;
  }

  try {
    const parsed = new URL(url);
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch {
    return false;
  }
};

// =====================================================
// 1. GET /api/categories
// Lấy danh sách danh mục
// =====================================================

const getAllCategories = async (req, res) => {
  try {
    const categories = await categoryModel.getAllCategories();

    return res.status(200).json({
      success: true,
      message: 'Lấy danh sách danh mục thành công',
      data: categories
    });
  } catch (error) {
    console.error('getAllCategories:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách danh mục'
    });
  }
};

// =====================================================
// 2. GET /api/categories/:id
// Chi tiết danh mục
// =====================================================

const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID danh mục không hợp lệ'
      });
    }

    const category = await categoryModel.getCategoryById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy danh mục'
      });
    }

    return res.status(200).json({
      success: true,
      data: category
    });
  } catch (error) {
    console.error('getCategoryById:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin danh mục'
    });
  }
};

// =====================================================
// 3. POST /api/categories
// Tạo danh mục
// =====================================================

const createCategory = async (req, res) => {
  try {
    const {
      name,
      slug,
      description,
      imageUrl
    } = req.body;

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof slug !== 'string' ||
      !slug.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Tên và slug danh mục là bắt buộc'
      });
    }

    if (
      name.trim().length > 100 ||
      slug.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Tên và slug không được vượt quá 100 ký tự'
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Mô tả không hợp lệ'
      });
    }

    if (!isValidImageUrl(imageUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Đường dẫn hình ảnh phải là URL HTTP hoặc HTTPS hợp lệ'
      });
    }

    const category = await categoryModel.createCategory({
      name: name.trim(),
      slug: slug.trim(),
      description: description?.trim() || null,
      imageUrl: imageUrl?.trim() || null
    });

    return res.status(201).json({
      success: true,
      message: 'Tạo danh mục thành công',
      data: category
    });
  } catch (error) {
    console.error('createCategory:', error);

    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Tên hoặc slug danh mục đã tồn tại'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi tạo danh mục'
    });
  }
};

// =====================================================
// 4. PUT /api/categories/:id
// Cập nhật danh mục
// =====================================================

const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      slug,
      description,
      imageUrl,
      isActive
    } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID danh mục không hợp lệ'
      });
    }

    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập thông tin cần cập nhật'
      });
    }

    if (
      name !== undefined &&
      (
        typeof name !== 'string' ||
        !name.trim() ||
        name.trim().length > 100
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Tên danh mục không hợp lệ'
      });
    }

    if (
      slug !== undefined &&
      (
        typeof slug !== 'string' ||
        !slug.trim() ||
        slug.trim().length > 100
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Slug danh mục không hợp lệ'
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Mô tả không hợp lệ'
      });
    }

    if (!isValidImageUrl(imageUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Đường dẫn hình ảnh không hợp lệ'
      });
    }

    if (
      isActive !== undefined &&
      typeof isActive !== 'boolean'
    ) {
      return res.status(400).json({
        success: false,
        message: 'isActive phải là true hoặc false'
      });
    }

    const existingCategory = await categoryModel.getCategoryById(id);

    if (!existingCategory) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy danh mục'
      });
    }

    const category = await categoryModel.updateCategory(id, {
      name: name === undefined ? undefined : name.trim(),
      slug: slug === undefined ? undefined : slug.trim(),
      description,
      imageUrl,
      isActive
    });

    return res.status(200).json({
      success: true,
      message: 'Cập nhật danh mục thành công',
      data: category
    });
  } catch (error) {
    console.error('updateCategory:', error);

    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Slug danh mục đã tồn tại'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật danh mục'
    });
  }
};

// =====================================================
// 5. DELETE /api/categories/:id
// Xóa danh mục
// =====================================================

const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID danh mục không hợp lệ'
      });
    }

    const category = await categoryModel.deleteCategory(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy danh mục'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Xóa danh mục thành công',
      data: category
    });
  } catch (error) {
    console.error('deleteCategory:', error);

    if (error.code === '23503') {
      return res.status(409).json({
        success: false,
        message: 'Không thể xóa danh mục vì đang được sản phẩm sử dụng. Hãy ngừng hoạt động danh mục thay vì xóa.'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa danh mục'
    });
  }
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};
