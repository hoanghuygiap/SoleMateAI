
const pool = require('../config/database');

// Kiểm tra sản phẩm tồn tại
const productExists = async (productId) => {
  const result = await pool.query(
    'SELECT product_id FROM products WHERE product_id = $1',
    [productId]
  );

  return result.rowCount > 0;
};

// Thêm thuộc tính sản phẩm
const createAttribute = async (productId, data) => {
  const { attributeName, attributeValue } = data;

  const result = await pool.query(
    `INSERT INTO product_attributes (
       product_id,
       attribute_name,
       attribute_value
     )
     VALUES ($1, $2, $3)
     RETURNING *`,
    [productId, attributeName, attributeValue]
  );

  return result.rows[0];
};

// Lấy thuộc tính theo ID
const getAttributeById = async (attributeId) => {
  const result = await pool.query(
    `SELECT
       attribute_id,
       product_id,
       attribute_name,
       attribute_value
     FROM product_attributes
     WHERE attribute_id = $1`,
    [attributeId]
  );

  return result.rows[0] || null;
};

// Cập nhật thuộc tính
const updateAttribute = async (attributeId, data) => {
  const { attributeName, attributeValue } = data;

  const result = await pool.query(
    `UPDATE product_attributes
     SET
       attribute_name = COALESCE($1, attribute_name),
       attribute_value = COALESCE($2, attribute_value)
     WHERE attribute_id = $3
     RETURNING *`,
    [
      attributeName ?? null,
      attributeValue ?? null,
      attributeId
    ]
  );

  return result.rows[0] || null;
};

// Xóa thuộc tính
const deleteAttribute = async (attributeId) => {
  const result = await pool.query(
    `DELETE FROM product_attributes
     WHERE attribute_id = $1
     RETURNING *`,
    [attributeId]
  );

  return result.rows[0] || null;
};

module.exports = {
  productExists,
  createAttribute,
  getAttributeById,
  updateAttribute,
  deleteAttribute
};
