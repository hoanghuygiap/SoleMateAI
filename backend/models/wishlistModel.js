
const pool = require('../config/database');

// Lấy danh sách sản phẩm yêu thích
const getWishlist = async (userId) => {
  const result = await pool.query(
    `SELECT
       w.wishlist_id,
       w.user_id,
       w.product_id,
       w.created_at,

       p.name,
       p.brand,
       p.description,
       p.base_price,
       p.is_featured,

       c.name AS category_name,

       (
         SELECT pv.image_url
         FROM product_variants pv
         WHERE pv.product_id = p.product_id
           AND pv.is_active = TRUE
         ORDER BY pv.variant_id
         LIMIT 1
       ) AS image_url,

       COALESCE(
         (
           SELECT SUM(pv.stock_quantity)
           FROM product_variants pv
           WHERE pv.product_id = p.product_id
             AND pv.is_active = TRUE
         ), 0
       ) AS total_stock

     FROM wishlists w
     JOIN products p ON p.product_id = w.product_id
     LEFT JOIN categories c ON c.category_id = p.category_id

     WHERE w.user_id = $1
       AND p.is_active = TRUE

     ORDER BY w.created_at DESC`,
    [userId]
  );

  return result.rows;
};

// Kiểm tra sản phẩm tồn tại và đang hoạt động
const productExists = async (productId) => {
  const result = await pool.query(
    `SELECT product_id
     FROM products
     WHERE product_id = $1
       AND is_active = TRUE`,
    [productId]
  );

  return result.rowCount > 0;
};

// Thêm sản phẩm yêu thích
const addWishlist = async (userId, productId) => {
  const result = await pool.query(
    `INSERT INTO wishlists (user_id, product_id)
     VALUES ($1, $2)
     ON CONFLICT (user_id, product_id) DO NOTHING
     RETURNING *`,
    [userId, productId]
  );

  return result.rows[0] || null;
};

// Xóa một sản phẩm yêu thích
const removeWishlist = async (userId, productId) => {
  const result = await pool.query(
    `DELETE FROM wishlists
     WHERE user_id = $1
       AND product_id = $2
     RETURNING *`,
    [userId, productId]
  );

  return result.rows[0] || null;
};

// Xóa toàn bộ danh sách yêu thích
const clearWishlist = async (userId) => {
  const result = await pool.query(
    `DELETE FROM wishlists
     WHERE user_id = $1
     RETURNING wishlist_id`,
    [userId]
  );

  return result.rowCount;
};

module.exports = {
  getWishlist,
  productExists,
  addWishlist,
  removeWishlist,
  clearWishlist
};
