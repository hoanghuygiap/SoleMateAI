
const pool = require('../config/database');

// 1. Ghi nhận hành vi người dùng
const createBehavior = async ({
    userId,
    productId,
    actionType,
    durationSeconds
}) => {
    const result = await pool.query(
        `INSERT INTO user_behavior_logs (
            user_id,
            product_id,
            action_type,
            duration_seconds
        )
        VALUES ($1, $2, $3, $4)
        RETURNING *`,
        [userId, productId, actionType, durationSeconds]
    );

    return result.rows[0];
};

// 2. Lấy lịch sử hành vi của người dùng
const getUserBehavior = async ({
    userId,
    page = 1,
    limit = 20,
    actionType
}) => {
    const offset = (page - 1) * limit;
    const conditions = ['b.user_id = $1'];
    const values = [userId];
    let index = 2;

    if (actionType) {
        conditions.push(`b.action_type = $${index++}`);
        values.push(actionType);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const countResult = await pool.query(
        `SELECT COUNT(*) AS total
         FROM user_behavior_logs b
         ${whereClause}`,
        values
    );

    const result = await pool.query(
        `SELECT
            b.log_id,
            b.user_id,
            b.product_id,
            p.name AS product_name,
            p.brand,
            p.base_price,
            b.action_type,
            b.duration_seconds,
            b.created_at
         FROM user_behavior_logs b
         JOIN products p ON b.product_id = p.product_id
         ${whereClause}
         ORDER BY b.created_at DESC
         LIMIT $${index++} OFFSET $${index}`,
        [...values, limit, offset]
    );

    const total = Number(countResult.rows[0].total);

    return {
        behaviors: result.rows,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
    };
};

// 3. Admin xem và thống kê hành vi
const getAllBehavior = async ({
    page = 1,
    limit = 20,
    actionType,
    productId,
    userId,
    fromDate,
    toDate
}) => {
    const offset = (page - 1) * limit;
    const conditions = [];
    const values = [];
    let index = 1;

    if (actionType) {
        conditions.push(`b.action_type = $${index++}`);
        values.push(actionType);
    }

    if (productId !== undefined) {
        conditions.push(`b.product_id = $${index++}`);
        values.push(productId);
    }

    if (userId !== undefined) {
        conditions.push(`b.user_id = $${index++}`);
        values.push(userId);
    }

    if (fromDate) {
        conditions.push(`b.created_at >= $${index++}`);
        values.push(fromDate);
    }

    if (toDate) {
        conditions.push(`b.created_at < ($${index++}::date + INTERVAL '1 day')`);
        values.push(toDate);
    }

    const whereClause = conditions.length
        ? `WHERE ${conditions.join(' AND ')}`
        : '';

    const countResult = await pool.query(
        `SELECT COUNT(*) AS total
         FROM user_behavior_logs b
         ${whereClause}`,
        values
    );

    const result = await pool.query(
        `SELECT
            b.log_id,
            b.user_id,
            u.full_name,
            b.product_id,
            p.name AS product_name,
            p.brand,
            b.action_type,
            b.duration_seconds,
            b.created_at
         FROM user_behavior_logs b
         LEFT JOIN users u ON b.user_id = u.user_id
         JOIN products p ON b.product_id = p.product_id
         ${whereClause}
         ORDER BY b.created_at DESC
         LIMIT $${index++} OFFSET $${index}`,
        [...values, limit, offset]
    );

    // Thống kê số lượng theo từng loại hành vi
    const statisticsResult = await pool.query(
        `SELECT
            action_type,
            COUNT(*) AS total
         FROM user_behavior_logs b
         ${whereClause}
         GROUP BY action_type
         ORDER BY total DESC`,
        values
    );

    const total = Number(countResult.rows[0].total);

    return {
        behaviors: result.rows,
        statistics: statisticsResult.rows,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
    };
};

// 4. Kiểm tra sản phẩm có tồn tại và đang hoạt động
const checkProduct = async (productId) => {
    const result = await pool.query(
        `SELECT product_id
         FROM products
         WHERE product_id = $1
           AND is_active = TRUE`,
        [productId]
    );

    return result.rows[0];
};

module.exports = {
    createBehavior,
    getUserBehavior,
    getAllBehavior,
    checkProduct
};
