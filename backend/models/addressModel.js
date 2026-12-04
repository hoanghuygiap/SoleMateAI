
const pool = require('../config/database');

// Lấy tất cả địa chỉ của người dùng
const getAddressesByUser = async (userId) => {
  const result = await pool.query(
    `SELECT *
     FROM addresses
     WHERE user_id = $1
     ORDER BY is_default DESC, created_at DESC`,
    [userId]
  );

  return result.rows;
};

// Lấy chi tiết một địa chỉ, đồng thời kiểm tra quyền sở hữu
const getAddressById = async (addressId, userId) => {
  const result = await pool.query(
    `SELECT *
     FROM addresses
     WHERE address_id = $1 AND user_id = $2`,
    [addressId, userId]
  );

  return result.rows[0] || null;
};

// Thêm địa chỉ
const createAddress = async (userId, data) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const countResult = await client.query(
      'SELECT COUNT(*)::int AS total FROM addresses WHERE user_id = $1',
      [userId]
    );

    // Địa chỉ đầu tiên tự động là mặc định
    const isDefault =
      data.isDefault === true || countResult.rows[0].total === 0;

    if (isDefault) {
      await client.query(
        'UPDATE addresses SET is_default = FALSE WHERE user_id = $1',
        [userId]
      );
    }

    const result = await client.query(
      `INSERT INTO addresses (
        user_id, recipient_name, phone, province,
        district, ward, street_address, is_default
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *`,
      [
        userId,
        data.recipientName,
        data.phone,
        data.province,
        data.district || null,
        data.ward || null,
        data.streetAddress,
        isDefault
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

// Cập nhật địa chỉ
const updateAddress = async (addressId, userId, data) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const existing = await client.query(
      `SELECT * FROM addresses
       WHERE address_id = $1 AND user_id = $2
       FOR UPDATE`,
      [addressId, userId]
    );

    if (existing.rows.length === 0) {
      await client.query('ROLLBACK');
      return null;
    }

    const current = existing.rows[0];

    const recipientName = data.recipientName ?? current.recipient_name;
    const phone = data.phone ?? current.phone;
    const province = data.province ?? current.province;
    const district = data.district ?? current.district;
    const ward = data.ward ?? current.ward;
    const streetAddress = data.streetAddress ?? current.street_address;
    const isDefault = data.isDefault ?? current.is_default;

    if (isDefault === true) {
      await client.query(
        `UPDATE addresses
         SET is_default = FALSE
         WHERE user_id = $1`,
        [userId]
      );
    }

    const result = await client.query(
      `UPDATE addresses
       SET recipient_name = $1,
           phone = $2,
           province = $3,
           district = $4,
           ward = $5,
           street_address = $6,
           is_default = $7,
           updated_at = CURRENT_TIMESTAMP
       WHERE address_id = $8 AND user_id = $9
       RETURNING *`,
      [
        recipientName,
        phone,
        province,
        district,
        ward,
        streetAddress,
        isDefault,
        addressId,
        userId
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

// Xóa địa chỉ
const deleteAddress = async (addressId, userId) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const existing = await client.query(
      `SELECT * FROM addresses
       WHERE address_id = $1 AND user_id = $2
       FOR UPDATE`,
      [addressId, userId]
    );

    if (existing.rows.length === 0) {
      await client.query('ROLLBACK');
      return null;
    }

    const wasDefault = existing.rows[0].is_default;

    const deleted = await client.query(
      `DELETE FROM addresses
       WHERE address_id = $1 AND user_id = $2
       RETURNING *`,
      [addressId, userId]
    );

    // Nếu xóa địa chỉ mặc định, chọn địa chỉ mới gần nhất
    if (wasDefault) {
      await client.query(
        `UPDATE addresses
         SET is_default = TRUE,
             updated_at = CURRENT_TIMESTAMP
         WHERE address_id = (
           SELECT address_id
           FROM addresses
           WHERE user_id = $1
           ORDER BY created_at DESC
           LIMIT 1
         )`,
        [userId]
      );
    }

    await client.query('COMMIT');
    return deleted.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// Đặt địa chỉ mặc định
const setDefaultAddress = async (addressId, userId) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const existing = await client.query(
      `SELECT address_id
       FROM addresses
       WHERE address_id = $1 AND user_id = $2
       FOR UPDATE`,
      [addressId, userId]
    );

    if (existing.rows.length === 0) {
      await client.query('ROLLBACK');
      return null;
    }

    await client.query(
      `UPDATE addresses
       SET is_default = FALSE
       WHERE user_id = $1`,
      [userId]
    );

    const result = await client.query(
      `UPDATE addresses
       SET is_default = TRUE,
           updated_at = CURRENT_TIMESTAMP
       WHERE address_id = $1 AND user_id = $2
       RETURNING *`,
      [addressId, userId]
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

module.exports = {
  getAddressesByUser,
  getAddressById,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress
};
