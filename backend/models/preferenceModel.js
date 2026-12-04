
const pool = require('../config/database');

// 1. Lấy danh sách sở thích của người dùng
const getPreferencesByUserId = async (userId) => {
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

// 2. Thêm hoặc cập nhật sở thích
const upsertPreference = async (userId, data) => {
    const {
        preferenceType,
        preferenceValue,
        preferenceWeight = 1
    } = data;

    const result = await pool.query(
        `INSERT INTO user_preferences (
            user_id,
            preference_type,
            preference_value,
            preference_weight
        )
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (user_id, preference_type, preference_value)
        DO UPDATE SET
            preference_weight = EXCLUDED.preference_weight,
            updated_at = CURRENT_TIMESTAMP
        RETURNING *`,
        [userId, preferenceType, preferenceValue, preferenceWeight]
    );

    return result.rows[0];
};

// 3. Lấy một sở thích theo ID và user ID
const getPreferenceById = async (userId, preferenceId) => {
    const result = await pool.query(
        `SELECT *
         FROM user_preferences
         WHERE user_id = $1
           AND preference_id = $2`,
        [userId, preferenceId]
    );

    return result.rows[0];
};

// 4. Cập nhật sở thích theo ID
const updatePreference = async (userId, preferenceId, data) => {
    const {
        preferenceType,
        preferenceValue,
        preferenceWeight
    } = data;

    const values = [];
    const setClauses = [];
    let index = 1;

    if (preferenceType !== undefined) {
        setClauses.push(`preference_type = $${index++}`);
        values.push(preferenceType);
    }

    if (preferenceValue !== undefined) {
        setClauses.push(`preference_value = $${index++}`);
        values.push(preferenceValue);
    }

    if (preferenceWeight !== undefined) {
        setClauses.push(`preference_weight = $${index++}`);
        values.push(preferenceWeight);
    }

    if (setClauses.length === 0) {
        return null;
    }

    setClauses.push('updated_at = CURRENT_TIMESTAMP');

    values.push(userId, preferenceId);

    const result = await pool.query(
        `UPDATE user_preferences
         SET ${setClauses.join(', ')}
         WHERE user_id = $${index++}
           AND preference_id = $${index}
         RETURNING *`,
        values
    );

    return result.rows[0];
};

// 5. Xóa sở thích
const deletePreference = async (userId, preferenceId) => {
    const result = await pool.query(
        `DELETE FROM user_preferences
         WHERE user_id = $1
           AND preference_id = $2
         RETURNING *`,
        [userId, preferenceId]
    );

    return result.rows[0];
};

module.exports = {
    getPreferencesByUserId,
    upsertPreference,
    getPreferenceById,
    updatePreference,
    deletePreference
};
