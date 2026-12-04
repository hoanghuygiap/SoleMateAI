
const pool = require("../config/database");

// =====================================================
// 1. LẤY THÔNG TIN NGƯỜI DÙNG PHỤC VỤ AI
// =====================================================
const getUserAIContext = async (userId) => {
    const userQuery = `
        SELECT
            user_id,
            full_name,
            gender,
            foot_length_cm,
            foot_width_cm,
            preferred_size,
            style_preference
        FROM users
        WHERE user_id = $1
    `;

    const userResult = await pool.query(userQuery, [userId]);

    if (userResult.rows.length === 0) {
        throw new Error("Không tìm thấy người dùng");
    }

    const preferenceQuery = `
        SELECT
            preference_type,
            preference_value,
            preference_weight
        FROM user_preferences
        WHERE user_id = $1
        ORDER BY preference_weight DESC
    `;

    const preferenceResult = await pool.query(
        preferenceQuery,
        [userId]
    );

    const behaviorQuery = `
        SELECT
            ubl.action_type,
            ubl.duration_seconds,
            ubl.created_at,
            p.product_id,
            p.name AS product_name,
            p.brand,
            p.base_price
        FROM user_behavior_logs ubl
        JOIN products p
            ON p.product_id = ubl.product_id
        WHERE ubl.user_id = $1
        ORDER BY ubl.created_at DESC
        LIMIT 20
    `;

    const behaviorResult = await pool.query(
        behaviorQuery,
        [userId]
    );

    return {
        user: userResult.rows[0],
        preferences: preferenceResult.rows,
        behaviors: behaviorResult.rows
    };
};

// =====================================================
// 2. LẤY DANH SÁCH SẢN PHẨM ĐANG KINH DOANH CÒN HÀNG
// =====================================================
const getAvailableProducts = async () => {
    const query = `
        SELECT
            p.product_id,
            p.name,
            p.brand,
            p.description,
            p.base_price,
            p.is_featured,
            c.name AS category_name,

            COALESCE(
                JSON_AGG(
                    DISTINCT JSONB_BUILD_OBJECT(
                        'variant_id', pv.variant_id,
                        'size', pv.size,
                        'color', pv.color,
                        'stock_quantity', pv.stock_quantity,
                        'price_override', pv.price_override
                    )
                ) FILTER (
                    WHERE pv.variant_id IS NOT NULL
                    AND pv.is_active = TRUE
                    AND pv.stock_quantity > 0
                ),
                '[]'::json
            ) AS variants

        FROM products p

        LEFT JOIN categories c
            ON c.category_id = p.category_id

        LEFT JOIN product_variants pv
            ON pv.product_id = p.product_id
            AND pv.is_active = TRUE
            AND pv.stock_quantity > 0

        WHERE p.is_active = TRUE

        GROUP BY
            p.product_id,
            c.name

        HAVING COALESCE(SUM(pv.stock_quantity), 0) > 0

        ORDER BY p.is_featured DESC, p.created_at DESC

        LIMIT 100
    `;

    const result = await pool.query(query);

    return result.rows;
};

// =====================================================
// 3. LƯU LỊCH SỬ CHAT AI
// =====================================================
const createChatHistory = async ({
    userId,
    userMessage,
    aiResponse
}) => {
    const query = `
        INSERT INTO ai_chat_history (
            user_id,
            user_message,
            ai_response
        )
        VALUES ($1, $2, $3)
        RETURNING *
    `;

    const result = await pool.query(query, [
        userId,
        userMessage,
        aiResponse
    ]);

    return result.rows[0];
};

// =====================================================
// 4. LẤY DANH SÁCH LỊCH SỬ CHAT
// =====================================================
const getChatHistory = async (userId, page = 1, limit = 20) => {
    const offset = (page - 1) * limit;

    const query = `
        SELECT
            chat_id,
            user_message,
            ai_response,
            created_at
        FROM ai_chat_history
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
    `;

    const result = await pool.query(query, [
        userId,
        limit,
        offset
    ]);

    const countQuery = `
        SELECT COUNT(*) AS total
        FROM ai_chat_history
        WHERE user_id = $1
    `;

    const countResult = await pool.query(countQuery, [userId]);

    return {
        chats: result.rows,
        pagination: {
            page,
            limit,
            total: Number(countResult.rows[0].total),
            totalPages: Math.ceil(
                Number(countResult.rows[0].total) / limit
            )
        }
    };
};

// =====================================================
// 5. LẤY CHI TIẾT MỘT CUỘC CHAT
// =====================================================
const getChatById = async (chatId, userId) => {
    const query = `
        SELECT *
        FROM ai_chat_history
        WHERE chat_id = $1
        AND user_id = $2
    `;

    const result = await pool.query(query, [
        chatId,
        userId
    ]);

    return result.rows[0] || null;
};

// =====================================================
// 6. XÓA LỊCH SỬ CHAT
// =====================================================
const deleteChatHistory = async (chatId, userId) => {
    const query = `
        DELETE FROM ai_chat_history
        WHERE chat_id = $1
        AND user_id = $2
        RETURNING *
    `;

    const result = await pool.query(query, [
        chatId,
        userId
    ]);

    return result.rows[0] || null;
};

// =====================================================
// 7. LƯU DANH SÁCH SẢN PHẨM AI ĐỀ XUẤT
// =====================================================
const saveRecommendations = async (chatId, recommendations) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        for (let i = 0; i < recommendations.length; i++) {
            const item = recommendations[i];

            await client.query(
                `
                INSERT INTO ai_chat_recommendations (
                    chat_id,
                    product_id,
                    recommendation_score,
                    position
                )
                VALUES ($1, $2, $3, $4)
                ON CONFLICT (chat_id, product_id)
                DO UPDATE SET
                    recommendation_score = EXCLUDED.recommendation_score,
                    position = EXCLUDED.position
                `,
                [
                    chatId,
                    item.product_id,
                    item.recommendation_score,
                    i + 1
                ]
            );
        }

        await client.query("COMMIT");
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

// =====================================================
// 8. LẤY DANH SÁCH SẢN PHẨM ĐƯỢC AI ĐỀ XUẤT
// =====================================================
const getRecommendations = async (chatId, userId) => {
    const query = `
        SELECT
            acr.recommendation_id,
            acr.recommendation_score,
            acr.position,
            p.product_id,
            p.name,
            p.brand,
            p.description,
            p.base_price,
            p.is_featured,
            c.name AS category_name,

            COALESCE(
                JSON_AGG(
                    DISTINCT JSONB_BUILD_OBJECT(
                        'variant_id', pv.variant_id,
                        'size', pv.size,
                        'color', pv.color,
                        'stock_quantity', pv.stock_quantity,
                        'price_override', pv.price_override
                    )
                ) FILTER (
                    WHERE pv.variant_id IS NOT NULL
                    AND pv.is_active = TRUE
                    AND pv.stock_quantity > 0
                ),
                '[]'::json
            ) AS variants

        FROM ai_chat_recommendations acr

        JOIN ai_chat_history ach
            ON ach.chat_id = acr.chat_id

        JOIN products p
            ON p.product_id = acr.product_id

        LEFT JOIN categories c
            ON c.category_id = p.category_id

        LEFT JOIN product_variants pv
            ON pv.product_id = p.product_id

        WHERE acr.chat_id = $1
        AND ach.user_id = $2
        AND p.is_active = TRUE

        GROUP BY
            acr.recommendation_id,
            acr.recommendation_score,
            acr.position,
            p.product_id,
            c.name

        HAVING COALESCE(
            SUM(
                CASE
                    WHEN pv.is_active = TRUE
                    AND pv.stock_quantity > 0
                    THEN pv.stock_quantity
                    ELSE 0
                END
            ),
            0
        ) > 0

        ORDER BY acr.position ASC
    `;

    const result = await pool.query(query, [
        chatId,
        userId
    ]);

    return result.rows;
};

// =====================================================
// EXPORT
// =====================================================
module.exports = {
    getUserAIContext,
    getAvailableProducts,
    createChatHistory,
    getChatHistory,
    getChatById,
    deleteChatHistory,
    saveRecommendations,
    getRecommendations
};
