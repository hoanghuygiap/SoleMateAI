
const pool = require('../config/database');

// =====================================================
// REVIEW MODEL
// =====================================================

// 1. Lấy đánh giá của một sản phẩm
const getProductReviews = async (productId, page = 1, limit = 10) => {
  const offset = (page - 1) * limit;

  const query = `
    SELECT
      r.review_id,
      r.user_id,
      u.full_name,
      u.avatar_url,
      r.product_id,
      r.order_id,
      r.rating,
      r.fit_feedback,
      r.comment,
      r.created_at
    FROM reviews r
    JOIN users u ON r.user_id = u.user_id
    WHERE r.product_id = $1
    ORDER BY r.created_at DESC
    LIMIT $2 OFFSET $3
  `;

  const countQuery = `
    SELECT COUNT(*) AS total
    FROM reviews
    WHERE product_id = $1
  `;

  const [reviews, count, statistics] = await Promise.all([
    pool.query(query, [productId, limit, offset]),
    pool.query(countQuery, [productId]),
    pool.query(
      `SELECT
        COUNT(*) AS total_reviews,
        COALESCE(ROUND(AVG(rating)::numeric, 1), 0) AS average_rating
       FROM reviews
       WHERE product_id = $1`,
      [productId]
    )
  ]);

  const total = Number(count.rows[0].total);

  return {
    reviews: reviews.rows,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    statistics: statistics.rows[0]
  };
};

// 2. Lấy chi tiết đánh giá
const getReviewById = async (reviewId) => {
  const result = await pool.query(
    `SELECT
      r.*,
      u.full_name,
      u.email,
      u.avatar_url,
      p.name AS product_name
     FROM reviews r
     JOIN users u ON r.user_id = u.user_id
     JOIN products p ON r.product_id = p.product_id
     WHERE r.review_id = $1`,
    [reviewId]
  );

  return result.rows[0] || null;
};

// 3. Kiểm tra sản phẩm
const checkProduct = async (productId) => {
  const result = await pool.query(
    `SELECT product_id
     FROM products
     WHERE product_id = $1
       AND is_active = TRUE`,
    [productId]
  );

  return result.rows[0] || null;
};

// 4. Kiểm tra đơn hàng hoàn thành
const checkCompletedOrder = async (orderId, userId, productId) => {
  const result = await pool.query(
    `SELECT o.order_id
     FROM orders o
     JOIN order_items oi ON o.order_id = oi.order_id
     WHERE o.order_id = $1
       AND o.user_id = $2
       AND o.status = 'completed'
       AND oi.product_id = $3`,
    [orderId, userId, productId]
  );

  return result.rows[0] || null;
};

// 5. Tạo đánh giá
const createReview = async ({
  userId,
  productId,
  orderId,
  rating,
  fitFeedback,
  comment
}) => {
  const result = await pool.query(
    `INSERT INTO reviews (
      user_id,
      product_id,
      order_id,
      rating,
      fit_feedback,
      comment
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *`,
    [
      userId,
      productId,
      orderId || null,
      rating,
      fitFeedback || null,
      comment || null
    ]
  );

  return result.rows[0];
};

// 6. Cập nhật đánh giá
const updateReview = async (
  reviewId,
  userId,
  isAdmin,
  { rating, fitFeedback, comment }
) => {
  const values = [];
  const setClauses = [];
  let index = 1;

  if (rating !== undefined) {
    setClauses.push(`rating = $${index++}`);
    values.push(rating);
  }

  if (fitFeedback !== undefined) {
    setClauses.push(`fit_feedback = $${index++}`);
    values.push(fitFeedback);
  }

  if (comment !== undefined) {
    setClauses.push(`comment = $${index++}`);
    values.push(comment);
  }

  if (setClauses.length === 0) {
    return null;
  }

  values.push(reviewId);

  let query = `
    UPDATE reviews
    SET ${setClauses.join(', ')}
    WHERE review_id = $${index++}
  `;

  if (!isAdmin) {
    query += ` AND user_id = $${index++}`;
    values.push(userId);
  }

  query += ' RETURNING *';

  const result = await pool.query(query, values);

  return result.rows[0] || null;
};

// 7. Xóa đánh giá
const deleteReview = async (reviewId, userId, isAdmin) => {
  let query = `
    DELETE FROM reviews
    WHERE review_id = $1
  `;

  const values = [reviewId];

  if (!isAdmin) {
    query += ' AND user_id = $2';
    values.push(userId);
  }

  query += ' RETURNING *';

  const result = await pool.query(query, values);

  return result.rows[0] || null;
};

// 8. Admin lấy danh sách tất cả đánh giá
const getAllReviews = async ({
  page = 1,
  limit = 10,
  rating,
  productId,
  search
}) => {
  const offset = (page - 1) * limit;
  const conditions = [];
  const values = [];
  let index = 1;

  if (rating !== undefined) {
    conditions.push(`r.rating = $${index++}`);
    values.push(rating);
  }

  if (productId !== undefined) {
    conditions.push(`r.product_id = $${index++}`);
    values.push(productId);
  }

  if (search && search.trim()) {
    conditions.push(`(
      LOWER(COALESCE(u.full_name, '')) LIKE $${index}
      OR LOWER(COALESCE(u.email, '')) LIKE $${index}
      OR LOWER(COALESCE(p.name, '')) LIKE $${index}
      OR LOWER(COALESCE(r.comment, '')) LIKE $${index}
    )`);

    values.push(`%${search.trim().toLowerCase()}%`);
    index++;
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : '';

  const countResult = await pool.query(
    `SELECT COUNT(*) AS total
     FROM reviews r
     JOIN users u ON r.user_id = u.user_id
     JOIN products p ON r.product_id = p.product_id
     ${whereClause}`,
    values
  );

  const dataValues = [...values, limit, offset];

  const result = await pool.query(
    `SELECT
      r.review_id,
      r.user_id,
      r.product_id,
      r.order_id,
      r.rating,
      r.fit_feedback,
      r.comment,
      r.created_at,
      u.full_name,
      u.email,
      u.avatar_url,
      p.name AS product_name
     FROM reviews r
     JOIN users u ON r.user_id = u.user_id
     JOIN products p ON r.product_id = p.product_id
     ${whereClause}
     ORDER BY r.created_at DESC
     LIMIT $${index++}
     OFFSET $${index}`,
    dataValues
  );

  const total = Number(countResult.rows[0].total);

  return {
    reviews: result.rows,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit)
  };
};

// 9. Thống kê đánh giá cho Admin
const getReviewStatistics = async () => {
  const result = await pool.query(
    `SELECT
      COUNT(*) AS total_reviews,
      COALESCE(ROUND(AVG(rating)::numeric, 1), 0) AS average_rating,
      COUNT(*) FILTER (WHERE rating = 5) AS five_star,
      COUNT(*) FILTER (WHERE rating = 4) AS four_star,
      COUNT(*) FILTER (WHERE rating = 3) AS three_star,
      COUNT(*) FILTER (WHERE rating = 2) AS two_star,
      COUNT(*) FILTER (WHERE rating = 1) AS one_star
     FROM reviews`
  );

  return result.rows[0];
};

module.exports = {
  getProductReviews,
  getReviewById,
  checkProduct,
  checkCompletedOrder,
  createReview,
  updateReview,
  deleteReview,
  getAllReviews,
  getReviewStatistics
};
