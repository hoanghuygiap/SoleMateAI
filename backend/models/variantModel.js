
const pool = require('../config/database');

// Kiểm tra sản phẩm tồn tại
const productExists = async (productId) => {
  const result = await pool.query(
    'SELECT product_id FROM products WHERE product_id = $1',
    [productId]
  );

  return result.rowCount > 0;
};

// Lấy danh sách biến thể của sản phẩm
const getVariantsByProductId = async (productId) => {
  const result = await pool.query(
    `SELECT
       variant_id,
       product_id,
       size,
       color,
       sku,
       stock_quantity,
       price_override,
       image_url,
       is_active,
       created_at
     FROM product_variants
     WHERE product_id = $1
     ORDER BY size ASC, color ASC`,
    [productId]
  );

  return result.rows;
};

// Lấy chi tiết biến thể
const getVariantById = async (variantId) => {
  const result = await pool.query(
    `SELECT
       pv.*,
       p.name AS product_name,
       p.brand AS product_brand
     FROM product_variants pv
     JOIN products p ON p.product_id = pv.product_id
     WHERE pv.variant_id = $1`,
    [variantId]
  );

  return result.rows[0] || null;
};

// Thêm biến thể
const createVariant = async (productId, data) => {
  const {
    size,
    color,
    sku,
    stockQuantity = 0,
    priceOverride = null,
    imageUrl = null
  } = data;

  const result = await pool.query(
    `INSERT INTO product_variants (
       product_id,
       size,
       color,
       sku,
       stock_quantity,
       price_override,
       image_url,
       is_active
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE)
     RETURNING *`,
    [
      productId,
      size,
      color,
      sku,
      stockQuantity,
      priceOverride,
      imageUrl
    ]
  );

  return result.rows[0];
};

// Cập nhật biến thể
const updateVariant = async (variantId, data) => {
  const {
    size,
    color,
    sku,
    stockQuantity,
    priceOverride,
    imageUrl,
    isActive
  } = data;

  const result = await pool.query(
    `UPDATE product_variants
     SET
       size = COALESCE($1, size),
       color = COALESCE($2, color),
       sku = COALESCE($3, sku),
       stock_quantity = COALESCE($4, stock_quantity),
       price_override = COALESCE($5, price_override),
       image_url = COALESCE($6, image_url),
       is_active = COALESCE($7, is_active)
     WHERE variant_id = $8
     RETURNING *`,
    [
      size ?? null,
      color ?? null,
      sku ?? null,
      stockQuantity ?? null,
      priceOverride ?? null,
      imageUrl ?? null,
      isActive ?? null,
      variantId
    ]
  );

  return result.rows[0] || null;
};

// Xóa biến thể
const deleteVariant = async (variantId) => {
  const result = await pool.query(
    `DELETE FROM product_variants
     WHERE variant_id = $1
     RETURNING variant_id, product_id, size, color, sku`,
    [variantId]
  );

  return result.rows[0] || null;
};

// Cập nhật tồn kho
const updateVariantStock = async (variantId, stockQuantity) => {
  const result = await pool.query(
    `UPDATE product_variants
     SET stock_quantity = $1
     WHERE variant_id = $2
     RETURNING variant_id, product_id, size, color, sku, stock_quantity`,
    [stockQuantity, variantId]
  );

  return result.rows[0] || null;
};

module.exports = {
  productExists,
  getVariantsByProductId,
  getVariantById,
  createVariant,
  updateVariant,
  deleteVariant,
  updateVariantStock
};
