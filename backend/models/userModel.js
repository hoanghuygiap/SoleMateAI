
const pool = require('../config/database');

// =====================================================
// NHÓM 1: AUTHENTICATION
// =====================================================

// 1. Tìm tài khoản theo email
const findUserByEmail = async (email) => {
  const result = await pool.query(
    `SELECT *
     FROM users
     WHERE email = $1
     LIMIT 1`,
    [email]
  );

  return result.rows[0] || null;
};

// 2. Tìm tài khoản theo ID
const findUserById = async (userId) => {
  const result = await pool.query(
    `SELECT
      user_id, email, full_name, phone, gender,
      role, avatar_url, foot_length_cm,
      foot_width_cm, preferred_size,
      style_preference, is_active,
      token_version, created_at, updated_at
     FROM users
     WHERE user_id = $1
     LIMIT 1`,
    [userId]
  );

  return result.rows[0] || null;
};

// 3. Tạo tài khoản mới
const createUser = async ({
  email,
  passwordHash,
  fullName,
  phone = null,
  gender = null
}) => {
  const result = await pool.query(
    `INSERT INTO users (
      email,
      password_hash,
      full_name,
      phone,
      gender,
      role,
      is_active
    )
    VALUES ($1, $2, $3, $4, $5, 'customer', TRUE)
    RETURNING
      user_id, email, full_name, phone,
      gender, role, is_active, created_at`,
    [email, passwordHash, fullName || null, phone, gender]
  );

  return result.rows[0];
};

// =====================================================
// NHÓM 2: USER MANAGEMENT
// =====================================================

// 4. Lấy hồ sơ người dùng
const getUserProfile = async (userId) => {
  const result = await pool.query(
    `SELECT
      user_id, email, full_name, phone, gender,
      role, avatar_url, foot_length_cm,
      foot_width_cm, preferred_size,
      style_preference, is_active,
      created_at, updated_at
     FROM users
     WHERE user_id = $1`,
    [userId]
  );

  return result.rows[0] || null;
};

// 5. Cập nhật hồ sơ người dùng
const updateUserProfile = async (userId, data) => {
  const {
    fullName,
    phone,
    gender,
    avatarUrl
  } = data;

  const result = await pool.query(
    `UPDATE users
     SET
       full_name = COALESCE($1, full_name),
       phone = COALESCE($2, phone),
       gender = COALESCE($3, gender),
       avatar_url = COALESCE($4, avatar_url),
       updated_at = CURRENT_TIMESTAMP
     WHERE user_id = $5
     RETURNING
       user_id, email, full_name, phone,
       gender, role, avatar_url,
       foot_length_cm, foot_width_cm,
       preferred_size, updated_at`,
    [
      fullName ?? null,
      phone ?? null,
      gender ?? null,
      avatarUrl ?? null,
      userId
    ]
  );

  return result.rows[0] || null;
};

// 6. Cập nhật số đo bàn chân
const updateUserMeasurements = async (userId, data) => {
  const {
    footLengthCm,
    footWidthCm,
    preferredSize
  } = data;

  const result = await pool.query(
    `UPDATE users
     SET
       foot_length_cm = COALESCE($1, foot_length_cm),
       foot_width_cm = COALESCE($2, foot_width_cm),
       preferred_size = COALESCE($3, preferred_size),
       updated_at = CURRENT_TIMESTAMP
     WHERE user_id = $4
     RETURNING
       user_id, foot_length_cm,
       foot_width_cm, preferred_size, updated_at`,
    [
      footLengthCm ?? null,
      footWidthCm ?? null,
      preferredSize ?? null,
      userId
    ]
  );

  return result.rows[0] || null;
};

// 7. Lấy danh sách sở thích
const getUserPreferences = async (userId) => {
  const result = await pool.query(
    `SELECT
      preference_id,
      user_id,
      preference_type,
      preference_value,
      preference_weight,
      updated_at
     FROM user_preferences
     WHERE user_id = $1
     ORDER BY preference_type, preference_value`,
    [userId]
  );

  return result.rows;
};

// 8. Cập nhật danh sách sở thích
const updateUserPreferences = async (userId, preferences) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    await client.query(
      `DELETE FROM user_preferences
       WHERE user_id = $1`,
      [userId]
    );

    for (const preference of preferences) {
      await client.query(
        `INSERT INTO user_preferences (
          user_id,
          preference_type,
          preference_value,
          preference_weight
        )
        VALUES ($1, $2, $3, $4)`,
        [
          userId,
          preference.preferenceType,
          preference.preferenceValue,
          preference.preferenceWeight ?? 1
        ]
      );
    }

    await client.query('COMMIT');

    return await getUserPreferences(userId);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// =====================================================
// NHÓM 3: ADMIN USER MANAGEMENT
// =====================================================

// 9. Lấy danh sách khách hàng
// Có tìm kiếm và phân trang
const getAllUsers = async (page = 1, limit = 10, search = '') => {
  const offset = (page - 1) * limit;
  const keyword = `%${search}%`;

  const [usersResult, countResult] = await Promise.all([
    pool.query(
      `SELECT
        user_id,
        email,
        full_name,
        phone,
        gender,
        role,
        avatar_url,
        is_active,
        created_at
       FROM users
       WHERE role = 'customer'
         AND (
           full_name ILIKE $1
           OR email ILIKE $1
           OR COALESCE(phone, '') ILIKE $1
         )
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [keyword, limit, offset]
    ),

    pool.query(
      `SELECT COUNT(*) AS total
       FROM users
       WHERE role = 'customer'
         AND (
           full_name ILIKE $1
           OR email ILIKE $1
           OR COALESCE(phone, '') ILIKE $1
         )`,
      [keyword]
    )
  ]);

  return {
    users: usersResult.rows,
    total: Number(countResult.rows[0].total),
    page,
    limit
  };
};

// 10. Lấy chi tiết khách hàng
const getUserById = async (userId) => {
  const result = await pool.query(
    `SELECT
      user_id,
      email,
      full_name,
      phone,
      gender,
      role,
      avatar_url,
      foot_length_cm,
      foot_width_cm,
      preferred_size,
      style_preference,
      is_active,
      created_at,
      updated_at
     FROM users
     WHERE user_id = $1`,
    [userId]
  );

  return result.rows[0] || null;
};

// 11. Admin cập nhật thông tin người dùng
const adminUpdateUser = async (userId, data) => {
  const {
    fullName,
    phone,
    gender,
    avatarUrl,
    role
  } = data;

  const result = await pool.query(
    `UPDATE users
     SET
       full_name = COALESCE($1, full_name),
       phone = COALESCE($2, phone),
       gender = COALESCE($3, gender),
       avatar_url = COALESCE($4, avatar_url),
       role = COALESCE($5, role),
       updated_at = CURRENT_TIMESTAMP
     WHERE user_id = $6
     RETURNING
       user_id,
       email,
       full_name,
       phone,
       gender,
       role,
       avatar_url,
       is_active,
       updated_at`,
    [
      fullName ?? null,
      phone ?? null,
      gender ?? null,
      avatarUrl ?? null,
      role ?? null,
      userId
    ]
  );

  return result.rows[0] || null;
};

// 12. Khóa / mở khóa tài khoản
const updateUserStatus = async (userId, isActive) => {
  const result = await pool.query(
    `UPDATE users
     SET
       is_active = $1,
       token_version = token_version + 1,
       updated_at = CURRENT_TIMESTAMP
     WHERE user_id = $2
     RETURNING
       user_id,
       email,
       full_name,
       role,
       is_active,
       updated_at`,
    [isActive, userId]
  );

  return result.rows[0] || null;
};

// 13. Xóa người dùng
const deleteUser = async (userId) => {
  const result = await pool.query(
    `DELETE FROM users
     WHERE user_id = $1
     RETURNING user_id, email`,
    [userId]
  );

  return result.rows[0] || null;
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  // Authentication
  findUserByEmail,
  findUserById,
  createUser,

  // User Management
  getUserProfile,
  updateUserProfile,
  updateUserMeasurements,
  getUserPreferences,
  updateUserPreferences,

  // Admin User Management
  getAllUsers,
  getUserById,
  adminUpdateUser,
  updateUserStatus,
  deleteUser
};
