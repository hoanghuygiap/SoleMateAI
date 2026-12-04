
const pool = require('../config/database');

// =====================================================
// CUSTOMER: TẠO ĐƠN HÀNG TỪ GIỎ HÀNG
// =====================================================
const createOrder = async (userId, addressId, note) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Khóa giỏ hàng để tránh hai yêu cầu tạo đơn đồng thời
    const cartResult = await client.query(
      `SELECT cart_id
       FROM carts
       WHERE user_id = $1
       FOR UPDATE`,
      [userId]
    );

    if (cartResult.rows.length === 0) {
      throw new Error('CART_EMPTY');
    }

    const cartId = cartResult.rows[0].cart_id;

    // Kiểm tra địa chỉ thuộc khách hàng
    const addressResult = await client.query(
      `SELECT *
       FROM addresses
       WHERE address_id = $1 AND user_id = $2`,
      [addressId, userId]
    );

    if (addressResult.rows.length === 0) {
      throw new Error('ADDRESS_NOT_FOUND');
    }

    const address = addressResult.rows[0];

    // Lấy các sản phẩm trong giỏ và khóa biến thể để kiểm tra tồn kho
    const cartItemsResult = await client.query(
      `SELECT
         ci.cart_item_id,
         ci.variant_id,
         ci.quantity,
         pv.product_id,
         pv.size,
         pv.color,
         pv.sku,
         pv.stock_quantity,
         pv.price_override,
         pv.is_active AS variant_active,
         p.name AS product_name,
         p.brand,
         p.base_price,
         p.is_active AS product_active
       FROM cart_items ci
       JOIN product_variants pv
         ON ci.variant_id = pv.variant_id
       JOIN products p
         ON pv.product_id = p.product_id
       WHERE ci.cart_id = $1
       ORDER BY pv.variant_id
       FOR UPDATE OF pv`,
      [cartId]
    );

    const items = cartItemsResult.rows;

    if (items.length === 0) {
      throw new Error('CART_EMPTY');
    }

    let totalAmount = 0;

    const orderItems = items.map((item) => {
      if (!item.variant_active || !item.product_active) {
        throw new Error('PRODUCT_INACTIVE');
      }

      if (item.quantity > item.stock_quantity) {
        throw new Error('INSUFFICIENT_STOCK');
      }

      const unitPrice =
        item.price_override !== null
          ? Number(item.price_override)
          : Number(item.base_price);

      const subtotal = unitPrice * item.quantity;
      totalAmount += subtotal;

      return {
        ...item,
        unitPrice,
        subtotal
      };
    });

    // Phí vận chuyển và giảm giá mặc định
    // Có thể tích hợp chính sách vận chuyển/khuyến mãi sau
    const shippingFee = 0;
    const discountAmount = 0;
    const finalAmount = totalAmount + shippingFee - discountAmount;

    // Lưu đơn hàng và snapshot địa chỉ
    const orderResult = await client.query(
      `INSERT INTO orders (
        user_id,
        address_id,
        total_amount,
        shipping_fee,
        discount_amount,
        status,
        recipient_name,
        recipient_phone,
        shipping_address,
        note
      )
      VALUES ($1, $2, $3, $4, $5, 'pending', $6, $7, $8, $9)
      RETURNING *`,
      [
        userId,
        addressId,
        finalAmount,
        shippingFee,
        discountAmount,
        address.recipient_name,
        address.phone,
        [
          address.street_address,
          address.ward,
          address.district,
          address.province
        ].filter(Boolean).join(', '),
        note || null
      ]
    );

    const order = orderResult.rows[0];

    // Lưu chi tiết đơn hàng
    for (const item of orderItems) {
      await client.query(
        `INSERT INTO order_items (
          order_id,
          product_id,
          variant_id,
          product_name,
          brand,
          size,
          color,
          sku,
          quantity,
          unit_price,
          subtotal
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          order.order_id,
          item.product_id,
          item.variant_id,
          item.product_name,
          item.brand,
          item.size,
          item.color,
          item.sku,
          item.quantity,
          item.unitPrice,
          item.subtotal
        ]
      );

      // Trừ tồn kho
      await client.query(
        `UPDATE product_variants
         SET stock_quantity = stock_quantity - $1
         WHERE variant_id = $2`,
        [item.quantity, item.variant_id]
      );

      // Ghi nhận hành vi mua hàng
      await client.query(
        `INSERT INTO user_behavior_logs (
          user_id,
          product_id,
          action_type
        )
        VALUES ($1, $2, 'purchase')`,
        [userId, item.product_id]
      );
    }

    // Xóa giỏ hàng sau khi đặt đơn thành công
    await client.query(
      'DELETE FROM cart_items WHERE cart_id = $1',
      [cartId]
    );

    await client.query('COMMIT');

    return {
      ...order,
      items: orderItems.map((item) => ({
        product_id: item.product_id,
        product_name: item.product_name,
        brand: item.brand,
        variant_id: item.variant_id,
        size: item.size,
        color: item.color,
        sku: item.sku,
        quantity: item.quantity,
        unit_price: item.unitPrice,
        subtotal: item.subtotal
      }))
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// =====================================================
// CUSTOMER: DANH SÁCH ĐƠN HÀNG CỦA MÌNH
// =====================================================
const getOrdersByUser = async (userId) => {
  const result = await pool.query(
    `SELECT
       o.*,
       COUNT(oi.order_item_id)::int AS total_items
     FROM orders o
     LEFT JOIN order_items oi ON o.order_id = oi.order_id
     WHERE o.user_id = $1
     GROUP BY o.order_id
     ORDER BY o.created_at DESC`,
    [userId]
  );

  return result.rows;
};

// =====================================================
// CUSTOMER: CHI TIẾT ĐƠN HÀNG
// =====================================================
const getOrderById = async (orderId, userId = null) => {
  const params = [orderId];

  let whereClause = 'WHERE o.order_id = $1';

  if (userId !== null) {
    params.push(userId);
    whereClause += ' AND o.user_id = $2';
  }

  const orderResult = await pool.query(
    `SELECT o.*, u.email
     FROM orders o
     JOIN users u ON o.user_id = u.user_id
     ${whereClause}`,
    params
  );

  if (orderResult.rows.length === 0) {
    return null;
  }

  const order = orderResult.rows[0];

  const itemsResult = await pool.query(
    `SELECT *
     FROM order_items
     WHERE order_id = $1
     ORDER BY order_item_id`,
    [orderId]
  );

  return {
    ...order,
    items: itemsResult.rows
  };
};

// =====================================================
// CUSTOMER: HỦY ĐƠN HÀNG
// =====================================================
const cancelOrder = async (orderId, userId) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const orderResult = await client.query(
      `SELECT *
       FROM orders
       WHERE order_id = $1 AND user_id = $2
       FOR UPDATE`,
      [orderId, userId]
    );

    if (orderResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return { type: 'NOT_FOUND' };
    }

    const order = orderResult.rows[0];

    // Chỉ cho hủy khi đơn còn pending hoặc confirmed
    if (!['pending', 'confirmed'].includes(order.status)) {
      await client.query('ROLLBACK');
      return { type: 'CANNOT_CANCEL' };
    }

    // Trả lại tồn kho
    const itemsResult = await client.query(
      `SELECT variant_id, quantity
       FROM order_items
       WHERE order_id = $1`,
      [orderId]
    );

    for (const item of itemsResult.rows) {
      await client.query(
        `UPDATE product_variants
         SET stock_quantity = stock_quantity + $1
         WHERE variant_id = $2`,
        [item.quantity, item.variant_id]
      );
    }

    const updateResult = await client.query(
      `UPDATE orders
       SET status = 'cancelled',
           updated_at = CURRENT_TIMESTAMP
       WHERE order_id = $1
       RETURNING *`,
      [orderId]
    );

    await client.query('COMMIT');

    return {
      type: 'SUCCESS',
      order: updateResult.rows[0]
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// =====================================================
// ADMIN: DANH SÁCH TẤT CẢ ĐƠN HÀNG
// =====================================================
const getAllOrders = async (filters = {}) => {
  const values = [];
  const conditions = [];

  if (filters.status) {
    values.push(filters.status);
    conditions.push(`o.status = $${values.length}`);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : '';

  const result = await pool.query(
    `SELECT
       o.*,
       u.full_name,
       u.email,
       COUNT(oi.order_item_id)::int AS total_items
     FROM orders o
     JOIN users u ON o.user_id = u.user_id
     LEFT JOIN order_items oi ON o.order_id = oi.order_id
     ${whereClause}
     GROUP BY o.order_id, u.user_id
     ORDER BY o.created_at DESC`,
    values
  );

  return result.rows;
};

// =====================================================
// ADMIN: CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG
// =====================================================
const updateOrderStatus = async (orderId, newStatus) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const orderResult = await client.query(
      `SELECT *
       FROM orders
       WHERE order_id = $1
       FOR UPDATE`,
      [orderId]
    );

    if (orderResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return { type: 'NOT_FOUND' };
    }

    const order = orderResult.rows[0];

    const allowedTransitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['shipping', 'cancelled'],
      shipping: ['completed'],
      completed: [],
      cancelled: []
    };

    if (!allowedTransitions[order.status]?.includes(newStatus)) {
      await client.query('ROLLBACK');
      return { type: 'INVALID_TRANSITION' };
    }

    // Nếu Admin hủy đơn thì trả lại tồn kho
    if (newStatus === 'cancelled') {
      const itemsResult = await client.query(
        `SELECT variant_id, quantity
         FROM order_items
         WHERE order_id = $1`,
        [orderId]
      );

      for (const item of itemsResult.rows) {
        await client.query(
          `UPDATE product_variants
           SET stock_quantity = stock_quantity + $1
           WHERE variant_id = $2`,
          [item.quantity, item.variant_id]
        );
      }
    }

    const result = await client.query(
      `UPDATE orders
       SET status = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE order_id = $2
       RETURNING *`,
      [newStatus, orderId]
    );

    await client.query('COMMIT');

    return {
      type: 'SUCCESS',
      order: result.rows[0]
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// =====================================================
// ADMIN: THỐNG KÊ ĐƠN HÀNG
// =====================================================
const getOrderStatistics = async () => {
  const result = await pool.query(
    `SELECT
       COUNT(*)::int AS total_orders,
       COUNT(*) FILTER (WHERE status = 'pending')::int AS pending_orders,
       COUNT(*) FILTER (WHERE status = 'confirmed')::int AS confirmed_orders,
       COUNT(*) FILTER (WHERE status = 'shipping')::int AS shipping_orders,
       COUNT(*) FILTER (WHERE status = 'completed')::int AS completed_orders,
       COUNT(*) FILTER (WHERE status = 'cancelled')::int AS cancelled_orders,
       COALESCE(
         SUM(total_amount) FILTER (WHERE status = 'completed'),
         0
       ) AS completed_revenue
     FROM orders`
  );

  return result.rows[0];
};

module.exports = {
  createOrder,
  getOrdersByUser,
  getOrderById,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  getOrderStatistics
};
