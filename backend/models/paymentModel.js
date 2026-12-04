
const pool = require('../config/database');

// =====================================================
// CUSTOMER: TẠO BẢN GHI THANH TOÁN
// =====================================================
const createPayment = async (userId, orderId, paymentMethod) => {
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
      throw new Error('ORDER_NOT_FOUND');
    }

    const order = orderResult.rows[0];

    if (order.status === 'cancelled') {
      throw new Error('ORDER_CANCELLED');
    }

    const existingPayment = await client.query(
      `SELECT payment_id
       FROM payments
       WHERE order_id = $1
         AND payment_status IN ('pending', 'paid')
       LIMIT 1`,
      [orderId]
    );

    if (existingPayment.rows.length > 0) {
      throw new Error('PAYMENT_ALREADY_EXISTS');
    }

    const paymentStatus =
      paymentMethod === 'cod' ? 'unpaid' : 'pending';

    const result = await client.query(
      `INSERT INTO payments (
        order_id,
        payment_method,
        payment_status,
        amount,
        payment_provider
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *`,
      [
        orderId,
        paymentMethod,
        paymentStatus,
        order.total_amount,
        paymentMethod === 'cod' ? 'COD' : paymentMethod.toUpperCase()
      ]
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

// =====================================================
// CUSTOMER: XEM MỘT THANH TOÁN CỦA MÌNH
// =====================================================
const getPaymentById = async (paymentId, userId = null) => {
  const values = [paymentId];

  let whereClause = 'WHERE p.payment_id = $1';

  if (userId !== null) {
    values.push(userId);
    whereClause += ' AND o.user_id = $2';
  }

  const result = await pool.query(
    `SELECT
       p.*,
       o.user_id,
       o.status AS order_status
     FROM payments p
     JOIN orders o ON p.order_id = o.order_id
     ${whereClause}`,
    values
  );

  return result.rows[0] || null;
};

// =====================================================
// CUSTOMER: LỊCH SỬ THANH TOÁN CỦA ĐƠN HÀNG
// =====================================================
const getPaymentsByOrder = async (orderId, userId) => {
  const orderResult = await pool.query(
    `SELECT order_id
     FROM orders
     WHERE order_id = $1 AND user_id = $2`,
    [orderId, userId]
  );

  if (orderResult.rows.length === 0) {
    return null;
  }

  const result = await pool.query(
    `SELECT *
     FROM payments
     WHERE order_id = $1
     ORDER BY created_at DESC`,
    [orderId]
  );

  return result.rows;
};

// =====================================================
// ADMIN: XÁC NHẬN THANH TOÁN
// Chỉ dùng xác nhận thủ công trong phiên bản hiện tại.
// =====================================================
const confirmPayment = async (paymentId, transactionCode) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const paymentResult = await client.query(
      `SELECT *
       FROM payments
       WHERE payment_id = $1
       FOR UPDATE`,
      [paymentId]
    );

    if (paymentResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return { type: 'NOT_FOUND' };
    }

    const payment = paymentResult.rows[0];

    if (!['pending', 'unpaid'].includes(payment.payment_status)) {
      await client.query('ROLLBACK');
      return { type: 'INVALID_STATUS' };
    }

    const result = await client.query(
      `UPDATE payments
       SET payment_status = 'paid',
           transaction_code = $1,
           paid_at = CURRENT_TIMESTAMP
       WHERE payment_id = $2
       RETURNING *`,
      [transactionCode || null, paymentId]
    );

    await client.query('COMMIT');

    return {
      type: 'SUCCESS',
      payment: result.rows[0]
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// =====================================================
// ADMIN: HOÀN TIỀN
// =====================================================
const refundPayment = async (paymentId) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const paymentResult = await client.query(
      `SELECT *
       FROM payments
       WHERE payment_id = $1
       FOR UPDATE`,
      [paymentId]
    );

    if (paymentResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return { type: 'NOT_FOUND' };
    }

    const payment = paymentResult.rows[0];

    if (payment.payment_status !== 'paid') {
      await client.query('ROLLBACK');
      return { type: 'INVALID_STATUS' };
    }

    const result = await client.query(
      `UPDATE payments
       SET payment_status = 'refunded'
       WHERE payment_id = $1
       RETURNING *`,
      [paymentId]
    );

    await client.query('COMMIT');

    return {
      type: 'SUCCESS',
      payment: result.rows[0]
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// =====================================================
// ADMIN: DANH SÁCH THANH TOÁN
// =====================================================
const getAllPayments = async (filters = {}) => {
  const values = [];
  const conditions = [];

  if (filters.status) {
    values.push(filters.status);
    conditions.push(`p.payment_status = $${values.length}`);
  }

  if (filters.method) {
    values.push(filters.method);
    conditions.push(`p.payment_method = $${values.length}`);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : '';

  const result = await pool.query(
    `SELECT
       p.*,
       o.user_id,
       o.status AS order_status,
       u.full_name,
       u.email
     FROM payments p
     JOIN orders o ON p.order_id = o.order_id
     JOIN users u ON o.user_id = u.user_id
     ${whereClause}
     ORDER BY p.created_at DESC`,
    values
  );

  return result.rows;
};

module.exports = {
  createPayment,
  getPaymentById,
  getPaymentsByOrder,
  confirmPayment,
  refundPayment,
  getAllPayments
};
