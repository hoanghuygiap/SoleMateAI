
const pool = require('../config/database');

// =====================================================
// CATEGORY MODEL
// =====================================================

// 1. Lấy tất cả danh mục
const getAllCategories = async () => {
  const result = await pool.query(`
    SELECT
      category_id,
      name,
      slug,
      description,
      image_url,
      is_active,
      created_at
    FROM categories
    ORDER BY category_id DESC
  `);

  return result.rows;
};

// 2. Lấy danh mục theo ID
const getCategoryById = async (id) => {
  const result = await pool.query(
    `SELECT
      category_id,
      name,
      slug,
      description,
      image_url,
      is_active,
      created_at
     FROM categories
     WHERE category_id = $1`,
    [id]
  );

  return result.rows[0] || null;
};

// 3. Tạo danh mục
const createCategory = async (data) => {
  const {
    name,
    slug,
    description,
    imageUrl
  } = data;

  const result = await pool.query(
    `INSERT INTO categories (
      name,
      slug,
      description,
      image_url,
      is_active
    )
    VALUES ($1, $2, $3, $4, TRUE)
    RETURNING *`,
    [
      name,
      slug,
      description ?? null,
      imageUrl ?? null
    ]
  );

  return result.rows[0];
};

// 4. Cập nhật danh mục
const updateCategory = async (id, data) => {
  const {
    name,
    slug,
    description,
    imageUrl,
    isActive
  } = data;

  const result = await pool.query(
    `UPDATE categories
     SET
       name = COALESCE($1, name),
       slug = COALESCE($2, slug),
       description = COALESCE($3, description),
       image_url = COALESCE($4, image_url),
       is_active = COALESCE($5, is_active)
     WHERE category_id = $6
     RETURNING *`,
    [
      name ?? null,
      slug ?? null,
      description ?? null,
      imageUrl ?? null,
      isActive ?? null,
      id
    ]
  );

  return result.rows[0] || null;
};

// 5. Xóa danh mục
const deleteCategory = async (id) => {
  const result = await pool.query(
    `DELETE FROM categories
     WHERE category_id = $1
     RETURNING *`,
    [id]
  );

  return result.rows[0] || null;
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};
