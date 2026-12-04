
const productModel = require('../models/productModel');

// =====================================================
// VALIDATION
// =====================================================

const isValidId = (id) => {
  return Number.isInteger(Number(id)) && Number(id) > 0;
};

const isValidImageUrl = (url) => {
  if (typeof url !== 'string' || !url.trim()) {
    return false;
  }

  try {
    const parsedUrl = new URL(url.trim());

    return (
      ['http:', 'https:'].includes(parsedUrl.protocol) &&
      Boolean(parsedUrl.hostname)
    );
  } catch {
    return false;
  }
};

// =====================================================
// HANDLE ERROR
// =====================================================

const handleError = (res, error) => {
  console.error(error);

  if (error.code === '23505') {
    return res.status(409).json({
      success: false,
      message: 'Tên sản phẩm đã tồn tại'
    });
  }

  if (error.code === '23503') {
    return res.status(400).json({
      success: false,
      message: 'Danh mục không hợp lệ hoặc dữ liệu đang được tham chiếu'
    });
  }

  return res.status(500).json({
    success: false,
    message: 'Lỗi máy chủ'
  });
};

// =====================================================
// GET /api/products
// =====================================================

const getAllProducts = async (req, res) => {
  try {
    const result = await productModel.getAllProducts(req.query);

    res.json({
      success: true,
      message: 'Lấy danh sách sản phẩm thành công',
      data: result.products,
      pagination: result.pagination
    });
  } catch (error) {
    handleError(res, error);
  }
};

// =====================================================
// GET /api/products/:id
// =====================================================

const getProductById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID sản phẩm không hợp lệ'
      });
    }

    const product = await productModel.getProductById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    handleError(res, error);
  }
};

// =====================================================
// POST /api/products
// THÊM SẢN PHẨM
// =====================================================

const createProduct = async (req, res) => {
  try {
    const {
      categoryId,
      name,
      brand,
      imageUrl,
      description,
      basePrice,
      isFeatured
    } = req.body;

    // Kiểm tra tên, thương hiệu và giá
    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof brand !== 'string' ||
      !brand.trim() ||
      basePrice === undefined ||
      basePrice === null ||
      !Number.isFinite(Number(basePrice)) ||
      Number(basePrice) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Tên, thương hiệu và giá sản phẩm hợp lệ là bắt buộc'
      });
    }

    // Bắt buộc có ảnh đại diện
    if (!isValidImageUrl(imageUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập URL ảnh sản phẩm hợp lệ'
      });
    }

    // Kiểm tra danh mục
    if (
      categoryId !== undefined &&
      categoryId !== null &&
      categoryId !== '' &&
      !isValidId(categoryId)
    ) {
      return res.status(400).json({
        success: false,
        message: 'categoryId không hợp lệ'
      });
    }

    // Kiểm tra sản phẩm nổi bật
    if (
      isFeatured !== undefined &&
      typeof isFeatured !== 'boolean'
    ) {
      return res.status(400).json({
        success: false,
        message: 'isFeatured phải là true hoặc false'
      });
    }

    const product = await productModel.createProduct({
      categoryId:
        categoryId === '' ? null : categoryId,
      name: name.trim(),
      brand: brand.trim(),
      imageUrl: imageUrl.trim(),
      description:
        typeof description === 'string'
          ? description.trim()
          : null,
      basePrice: Number(basePrice),
      isFeatured
    });

    res.status(201).json({
      success: true,
      message: 'Thêm sản phẩm thành công',
      data: product
    });
  } catch (error) {
    handleError(res, error);
  }
};

// =====================================================
// PUT /api/products/:id
// CẬP NHẬT SẢN PHẨM
// =====================================================

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID sản phẩm không hợp lệ'
      });
    }

    const {
      categoryId,
      name,
      brand,
      imageUrl,
      basePrice,
      isFeatured,
      isActive
    } = req.body;

    if (
      name !== undefined &&
      (typeof name !== 'string' || !name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Tên sản phẩm không hợp lệ'
      });
    }

    if (
      brand !== undefined &&
      (typeof brand !== 'string' || !brand.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Thương hiệu không hợp lệ'
      });
    }

    if (
      imageUrl !== undefined &&
      !isValidImageUrl(imageUrl)
    ) {
      return res.status(400).json({
        success: false,
        message: 'URL ảnh sản phẩm không hợp lệ'
      });
    }

    if (
      basePrice !== undefined &&
      (
        !Number.isFinite(Number(basePrice)) ||
        Number(basePrice) < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Giá sản phẩm không hợp lệ'
      });
    }

    if (
      categoryId !== undefined &&
      categoryId !== null &&
      categoryId !== '' &&
      !isValidId(categoryId)
    ) {
      return res.status(400).json({
        success: false,
        message: 'categoryId không hợp lệ'
      });
    }

    if (
      isFeatured !== undefined &&
      typeof isFeatured !== 'boolean'
    ) {
      return res.status(400).json({
        success: false,
        message: 'isFeatured phải là true hoặc false'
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

    const product = await productModel.updateProduct(id, {
      categoryId:
        categoryId === '' ? null : categoryId,
      name: name === undefined ? undefined : name.trim(),
      brand: brand === undefined ? undefined : brand.trim(),
      imageUrl:
        imageUrl === undefined ? undefined : imageUrl.trim(),
      description: req.body.description,
      basePrice:
        basePrice === undefined ? undefined : Number(basePrice),
      isFeatured,
      isActive
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }

    res.json({
      success: true,
      message: 'Cập nhật sản phẩm thành công',
      data: product
    });
  } catch (error) {
    handleError(res, error);
  }
};

// =====================================================
// DELETE /api/products/:id
// ẨN SẢN PHẨM
// =====================================================

const deleteProduct = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID sản phẩm không hợp lệ'
      });
    }

    const product = await productModel.deleteProduct(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }

    res.json({
      success: true,
      message: 'Ẩn sản phẩm thành công'
    });
  } catch (error) {
    handleError(res, error);
  }
};

// =====================================================
// GET /api/products/featured
// =====================================================

const getFeaturedProducts = async (req, res) => {
  try {
    const products = await productModel.getFeaturedProducts(
      req.query.limit
    );

    res.json({
      success: true,
      data: products
    });
  } catch (error) {
    handleError(res, error);
  }
};

// =====================================================
// GET /api/products/search?q=nike
// =====================================================

const searchProducts = async (req, res) => {
  try {
    const keyword = String(req.query.q || '').trim();

    if (!keyword) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập từ khóa tìm kiếm qua tham số q'
      });
    }

    const result = await productModel.searchProducts(
      keyword,
      req.query
    );

    res.json({
      success: true,
      message: 'Tìm kiếm sản phẩm thành công',
      data: result.products,
      pagination: result.pagination
    });
  } catch (error) {
    handleError(res, error);
  }
};

// =====================================================
// GET /api/products/category/:id
// =====================================================

const getProductsByCategory = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID danh mục không hợp lệ'
      });
    }

    const result = await productModel.getProductsByCategory(
      req.params.id,
      req.query
    );

    res.json({
      success: true,
      data: result.products,
      pagination: result.pagination
    });
  } catch (error) {
    handleError(res, error);
  }
};

// =====================================================
// GET /api/products/:id/related
// =====================================================

const getRelatedProducts = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID sản phẩm không hợp lệ'
      });
    }

    const product = await productModel.getProductById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }

    const products = await productModel.getRelatedProducts(
      req.params.id,
      req.query.limit
    );

    res.json({
      success: true,
      data: products
    });
  } catch (error) {
    handleError(res, error);
  }
};

// =====================================================
// GET /api/products/:id/attributes
// =====================================================

const getProductAttributes = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID sản phẩm không hợp lệ'
      });
    }

    const product = await productModel.getProductById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }

    const attributes = await productModel.getProductAttributes(
      req.params.id
    );

    res.json({
      success: true,
      data: attributes
    });
  } catch (error) {
    handleError(res, error);
  }
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getFeaturedProducts,
  searchProducts,
  getProductsByCategory,
  getRelatedProducts,
  getProductAttributes
};
