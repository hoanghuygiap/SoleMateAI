
const pool = require('../config/database');

// =====================================================
// LẤY DANH SÁCH SẢN PHẨM VÀ BỘ LỌC
// =====================================================

const getAllProducts = async (filters = {}) => {
  const {
    keyword,
    brand,
    categoryId,
    minPrice,
    maxPrice,
    size,
    sort = 'newest',
    page = 1,
    limit = 12
  } = filters;

  const conditions = ['p.is_active = TRUE'];
  const values = [];

  const addCondition = (sql, value) => {
    values.push(value);
    conditions.push(
      sql.replace('?', `$${values.length}`)
    );
  };

  if (keyword) {
    values.push(`%${keyword}%`);
    const index = values.length;

    conditions.push(`
      (
        p.name ILIKE $${index}
        OR p.brand ILIKE $${index}
        OR p.description ILIKE $${index}
      )
    `);
  }

  if (brand) {
    addCondition('p.brand ILIKE ?', `%${brand}%`);
  }

  if (categoryId) {
    addCondition('p.category_id = ?', Number(categoryId));
  }

  if (minPrice !== undefined && minPrice !== '') {
    addCondition('p.base_price >= ?', Number(minPrice));
  }

  if (maxPrice !== undefined && maxPrice !== '') {
    addCondition('p.base_price <= ?', Number(maxPrice));
  }

  if (size) {
    addCondition(
      `EXISTS (
        SELECT 1
        FROM product_variants pv
        WHERE pv.product_id = p.product_id
          AND pv.size = ?
          AND pv.is_active = TRUE
          AND pv.stock_quantity > 0
      )`,
      size
    );
  }

  const whereClause = conditions.join(' AND ');

  const sortOptions = {
    newest: 'p.created_at DESC',
    oldest: 'p.created_at ASC',
    price_asc: 'p.base_price ASC',
    price_desc: 'p.base_price DESC',
    name_asc: 'p.name ASC',
    name_desc: 'p.name DESC'
  };

  const orderBy = sortOptions[sort] || sortOptions.newest;

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 12));
  const offset = (safePage - 1) * safeLimit;

  const countResult = await pool.query(
    `SELECT COUNT(*)::INT AS total
     FROM products p
     WHERE ${whereClause}`,
    values
  );

  const dataValues = [...values, safeLimit, offset];

  const result = await pool.query(
    `SELECT
        p.product_id,
        p.category_id,
        p.name,
        p.brand,
        p.image_url,
        p.description,
        p.base_price,
        p.is_featured,
        p.is_active,
        p.created_at,
        p.updated_at,
        c.name AS category_name,

        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'variant_id', pv.variant_id,
              'size', pv.size,
              'color', pv.color,
              'sku', pv.sku,
              'stock_quantity', pv.stock_quantity,
              'price_override', pv.price_override,
              'image_url', pv.image_url,
              'is_active', pv.is_active
            )
          ) FILTER (WHERE pv.variant_id IS NOT NULL),
          '[]'::json
        ) AS variants

     FROM products p

     LEFT JOIN categories c
       ON c.category_id = p.category_id

     LEFT JOIN product_variants pv
       ON pv.product_id = p.product_id
       AND pv.is_active = TRUE

     WHERE ${whereClause}

     GROUP BY p.product_id, c.name

     ORDER BY ${orderBy}

     LIMIT $${dataValues.length - 1}
     OFFSET $${dataValues.length}`,
    dataValues
  );

  const total = countResult.rows[0].total;

  return {
    products: result.rows,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit)
    }
  };
};

// =====================================================
// CHI TIẾT SẢN PHẨM
// =====================================================

const getProductById = async (id) => {
  const result = await pool.query(
    `SELECT
        p.*,
        c.name AS category_name
     FROM products p
     LEFT JOIN categories c
       ON c.category_id = p.category_id
     WHERE p.product_id = $1
       AND p.is_active = TRUE`,
    [id]
  );

  return result.rows[0] || null;
};

// =====================================================
// THÊM SẢN PHẨM
// =====================================================

const createProduct = async (data) => {
  const {
    categoryId,
    name,
    brand,
    imageUrl,
    description,
    basePrice,
    isFeatured = false
  } = data;

  const result = await pool.query(
    `INSERT INTO products (
       category_id,
       name,
       brand,
       image_url,
       description,
       base_price,
       is_featured,
       is_active
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE)
     RETURNING *`,
    [
      categoryId || null,
      name,
      brand,
      imageUrl,
      description || null,
      basePrice,
      isFeatured
    ]
  );

  return result.rows[0];
};

// =====================================================
// CẬP NHẬT SẢN PHẨM
// =====================================================

const updateProduct = async (id, data) => {
  const {
    categoryId,
    name,
    brand,
    imageUrl,
    description,
    basePrice,
    isFeatured,
    isActive
  } = data;

  const result = await pool.query(
    `UPDATE products
     SET
       category_id = COALESCE($1, category_id),
       name = COALESCE($2, name),
       brand = COALESCE($3, brand),
       image_url = COALESCE($4, image_url),
       description = COALESCE($5, description),
       base_price = COALESCE($6, base_price),
       is_featured = COALESCE($7, is_featured),
       is_active = COALESCE($8, is_active),
       updated_at = CURRENT_TIMESTAMP
     WHERE product_id = $9
     RETURNING *`,
    [
      categoryId ?? null,
      name ?? null,
      brand ?? null,
      imageUrl ?? null,
      description ?? null,
      basePrice ?? null,
      isFeatured ?? null,
      isActive ?? null,
      id
    ]
  );

  return result.rows[0] || null;
};

// =====================================================
// ẨN SẢN PHẨM (XÓA MỀM)
// =====================================================

const deleteProduct = async (id) => {
  const result = await pool.query(
    `UPDATE products
     SET
       is_active = FALSE,
       updated_at = CURRENT_TIMESTAMP
     WHERE product_id = $1
     RETURNING product_id`,
    [id]
  );

  return result.rows[0] || null;
};

// =====================================================
// SẢN PHẨM NỔI BẬT
// =====================================================

const getFeaturedProducts = async (limit = 8) => {
  const result = await pool.query(
    `SELECT
        p.*,
        c.name AS category_name
     FROM products p
     LEFT JOIN categories c
       ON c.category_id = p.category_id
     WHERE p.is_active = TRUE
       AND p.is_featured = TRUE
     ORDER BY p.created_at DESC
     LIMIT $1`,
    [Math.min(100, Math.max(1, Number(limit) || 8))]
  );

  return result.rows;
};

// =====================================================
// TÌM KIẾM SẢN PHẨM
// =====================================================

const searchProducts = async (keyword, filters = {}) => {
  return getAllProducts({
    ...filters,
    keyword
  });
};

// =====================================================
// SẢN PHẨM THEO DANH MỤC
// =====================================================

const getProductsByCategory = async (categoryId, filters = {}) => {
  return getAllProducts({
    ...filters,
    categoryId
  });
};

// =====================================================
// SẢN PHẨM LIÊN QUAN
// =====================================================

const getRelatedProducts = async (productId, limit = 4) => {
  const result = await pool.query(
    `SELECT
        p.*,
        c.name AS category_name
     FROM products current_product

     JOIN products p
       ON p.category_id = current_product.category_id
       AND p.product_id <> current_product.product_id

     LEFT JOIN categories c
       ON c.category_id = p.category_id

     WHERE current_product.product_id = $1
       AND current_product.is_active = TRUE
       AND p.is_active = TRUE

     ORDER BY p.is_featured DESC, p.created_at DESC

     LIMIT $2`,
    [
      productId,
      Math.min(50, Math.max(1, Number(limit) || 4))
    ]
  );

  return result.rows;
};

// =====================================================
// THUỘC TÍNH SẢN PHẨM
// =====================================================

const getProductAttributes = async (productId) => {
  const result = await pool.query(
    `SELECT
        attribute_id,
        product_id,
        attribute_name,
        attribute_value
     FROM product_attributes
     WHERE product_id = $1
     ORDER BY attribute_id ASC`,
    [productId]
  );

  return result.rows;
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
