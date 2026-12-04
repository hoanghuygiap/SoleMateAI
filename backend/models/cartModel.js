
const pool = require('../config/database');

// Tạo giỏ hàng nếu người dùng chưa có
const getOrCreateCart = async (client, userId) => {
  const result = await client.query(
    `INSERT INTO carts (user_id)
     VALUES ($1)
     ON CONFLICT (user_id)
     DO UPDATE SET updated_at = CURRENT_TIMESTAMP
     RETURNING cart_id, user_id`,
    [userId]
  );

  return result.rows[0];
};

// Lấy giỏ hàng và danh sách sản phẩm
const getCart = async (userId) => {
  const client = await pool.connect();

  try {
    const cart = await getOrCreateCart(client, userId);

    const result = await client.query(
      `SELECT
         ci.cart_item_id,
         ci.cart_id,
         ci.variant_id,
         ci.quantity,
         ci.created_at,

         pv.product_id,
         pv.size,
         pv.color,
         pv.sku,
         pv.stock_quantity,
         pv.image_url AS variant_image,

         p.name AS product_name,
         p.brand,
         p.base_price,
         p.is_active AS product_active,

         COALESCE(pv.price_override, p.base_price) AS unit_price,

         (
           ci.quantity * COALESCE(pv.price_override, p.base_price)
         ) AS subtotal

       FROM cart_items ci
       JOIN product_variants pv
         ON pv.variant_id = ci.variant_id
       JOIN products p
         ON p.product_id = pv.product_id

       WHERE ci.cart_id = $1
       ORDER BY ci.created_at DESC`,
      [cart.cart_id]
    );

    const totalAmount = result.rows.reduce(
      (sum, item) => sum + Number(item.subtotal),
      0
    );

    const totalQuantity = result.rows.reduce(
      (sum, item) => sum + Number(item.quantity),
      0
    );

    return {
      cartId: cart.cart_id,
      items: result.rows,
      totalQuantity,
      totalAmount
    };
  } finally {
    client.release();
  }
};

// Thêm sản phẩm vào giỏ
const addCartItem = async (userId, variantId, quantity) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const cart = await getOrCreateCart(client, userId);

    // Khóa dòng biến thể để tránh hai yêu cầu đồng thời vượt tồn kho
    const variantResult = await client.query(
      `SELECT
         pv.variant_id,
         pv.product_id,
         pv.size,
         pv.color,
         pv.stock_quantity,
         pv.is_active,
         p.is_active AS product_active
       FROM product_variants pv
       JOIN products p ON p.product_id = pv.product_id
       WHERE pv.variant_id = $1
       FOR UPDATE OF pv`,
      [variantId]
    );

    if (variantResult.rowCount === 0) {
      const error = new Error('Không tìm thấy biến thể sản phẩm');
      error.status = 404;
      throw error;
    }

    const variant = variantResult.rows[0];

    if (!variant.is_active || !variant.product_active) {
      const error = new Error('Sản phẩm hoặc biến thể đã ngừng kinh doanh');
      error.status = 400;
      throw error;
    }

    if (Number(variant.stock_quantity) <= 0) {
      const error = new Error('Sản phẩm đã hết hàng');
      error.status = 400;
      throw error;
    }

    const existingResult = await client.query(
      `SELECT cart_item_id, quantity
       FROM cart_items
       WHERE cart_id = $1 AND variant_id = $2
       FOR UPDATE`,
      [cart.cart_id, variantId]
    );

    const currentQuantity = existingResult.rowCount
      ? Number(existingResult.rows[0].quantity)
      : 0;

    const newQuantity = currentQuantity + quantity;

    if (newQuantity > Number(variant.stock_quantity)) {
      const error = new Error(
        `Chỉ còn ${variant.stock_quantity} sản phẩm trong kho`
      );
      error.status = 400;
      throw error;
    }

    let result;

    if (existingResult.rowCount > 0) {
      result = await client.query(
        `UPDATE cart_items
         SET quantity = $1
         WHERE cart_item_id = $2
         RETURNING *`,
        [newQuantity, existingResult.rows[0].cart_item_id]
      );
    } else {
      result = await client.query(
        `INSERT INTO cart_items (cart_id, variant_id, quantity)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [cart.cart_id, variantId, quantity]
      );
    }

    await client.query(
      `UPDATE carts
       SET updated_at = CURRENT_TIMESTAMP
       WHERE cart_id = $1`,
      [cart.cart_id]
    );

    await client.query('COMMIT');

    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// Kiểm tra và cập nhật số lượng
const updateCartItem = async (userId, cartItemId, quantity) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const result = await client.query(
      `SELECT
         ci.cart_item_id,
         ci.cart_id,
         ci.quantity,
         pv.variant_id,
         pv.stock_quantity,
         pv.is_active AS variant_active,
         p.is_active AS product_active
       FROM cart_items ci
       JOIN carts c ON c.cart_id = ci.cart_id
       JOIN product_variants pv ON pv.variant_id = ci.variant_id
       JOIN products p ON p.product_id = pv.product_id
       WHERE ci.cart_item_id = $1
         AND c.user_id = $2
       FOR UPDATE OF ci, pv`,
      [cartItemId, userId]
    );

    if (result.rowCount === 0) {
      const error = new Error('Không tìm thấy sản phẩm trong giỏ hàng');
      error.status = 404;
      throw error;
    }

    const item = result.rows[0];

    if (!item.variant_active || !item.product_active) {
      const error = new Error('Sản phẩm hoặc biến thể đã ngừng kinh doanh');
      error.status = 400;
      throw error;
    }

    if (quantity > Number(item.stock_quantity)) {
      const error = new Error(
        `Chỉ còn ${item.stock_quantity} sản phẩm trong kho`
      );
      error.status = 400;
      throw error;
    }

    const updated = await client.query(
      `UPDATE cart_items
       SET quantity = $1
       WHERE cart_item_id = $2
       RETURNING *`,
      [quantity, cartItemId]
    );

    await client.query(
      `UPDATE carts
       SET updated_at = CURRENT_TIMESTAMP
       WHERE cart_id = $1`,
      [item.cart_id]
    );

    await client.query('COMMIT');

    return updated.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// Xóa một sản phẩm khỏi giỏ
const removeCartItem = async (userId, cartItemId) => {
  const result = await pool.query(
    `DELETE FROM cart_items ci
     USING carts c
     WHERE ci.cart_id = c.cart_id
       AND c.user_id = $1
       AND ci.cart_item_id = $2
     RETURNING ci.*`,
    [userId, cartItemId]
  );

  return result.rows[0] || null;
};

// Xóa toàn bộ giỏ hàng
const clearCart = async (userId) => {
  const result = await pool.query(
    `DELETE FROM cart_items ci
     USING carts c
     WHERE ci.cart_id = c.cart_id
       AND c.user_id = $1
     RETURNING ci.cart_item_id`,
    [userId]
  );

  return result.rowCount;
};

module.exports = {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart
};
