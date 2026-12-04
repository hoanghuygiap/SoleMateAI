
const pool = require('../config/database');

// ========================================
// 1. TỔNG QUAN DASHBOARD
// ========================================
const getDashboard = async () => {
    const [
        revenue,
        orders,
        products,
        users,
        lowStock,
        recentOrders,
        topProducts
    ] = await Promise.all([
        pool.query(`
            SELECT
                COALESCE(SUM(total_amount), 0) AS total_revenue,
                COUNT(*) AS completed_orders
            FROM orders
            WHERE status = 'completed'
        `),

        pool.query(`
            SELECT
                COUNT(*) AS total_orders,
                COUNT(*) FILTER (WHERE status = 'pending') AS pending_orders,
                COUNT(*) FILTER (WHERE status = 'confirmed') AS confirmed_orders,
                COUNT(*) FILTER (WHERE status = 'shipping') AS shipping_orders,
                COUNT(*) FILTER (WHERE status = 'completed') AS completed_orders,
                COUNT(*) FILTER (WHERE status = 'cancelled') AS cancelled_orders
            FROM orders
        `),

        pool.query(`
            SELECT
                COUNT(*) AS total_products,
                COUNT(*) FILTER (WHERE is_active = TRUE) AS active_products,
                COUNT(*) FILTER (WHERE is_active = FALSE) AS inactive_products
            FROM products
        `),

        pool.query(`
            SELECT
                COUNT(*) AS total_users,
                COUNT(*) FILTER (WHERE role = 'customer') AS total_customers,
                COUNT(*) FILTER (WHERE role = 'admin') AS total_admins,
                COUNT(*) FILTER (WHERE is_active = TRUE) AS active_users,
                COUNT(*) FILTER (WHERE is_active = FALSE) AS inactive_users
            FROM users
        `),

        pool.query(`
            SELECT COUNT(*) AS low_stock_products
            FROM (
                SELECT p.product_id
                FROM products p
                JOIN product_variants pv
                    ON pv.product_id = p.product_id
                WHERE p.is_active = TRUE
                  AND pv.is_active = TRUE
                GROUP BY p.product_id
                HAVING SUM(pv.stock_quantity) <= 5
            ) AS low_stock
        `),

        pool.query(`
            SELECT
                o.order_id,
                o.user_id,
                u.full_name,
                o.total_amount,
                o.status,
                o.created_at
            FROM orders o
            JOIN users u ON u.user_id = o.user_id
            ORDER BY o.created_at DESC
            LIMIT 10
        `),

        pool.query(`
            SELECT
                oi.product_id,
                oi.product_name,
                SUM(oi.quantity)::INTEGER AS total_sold,
                SUM(oi.subtotal) AS total_revenue
            FROM order_items oi
            JOIN orders o ON o.order_id = oi.order_id
            WHERE o.status = 'completed'
            GROUP BY oi.product_id, oi.product_name
            ORDER BY total_sold DESC
            LIMIT 5
        `)
    ]);

    return {
        revenue: revenue.rows[0],
        orders: orders.rows[0],
        products: products.rows[0],
        users: users.rows[0],
        lowStock: lowStock.rows[0],
        recentOrders: recentOrders.rows,
        topProducts: topProducts.rows
    };
};

// ========================================
// 2. THỐNG KÊ DOANH THU
// Mặc định 12 tháng gần nhất
// ========================================
const getRevenueStatistics = async () => {
    const result = await pool.query(`
        SELECT
            TO_CHAR(
                DATE_TRUNC('month', created_at),
                'YYYY-MM'
            ) AS month,
            COUNT(*) AS total_orders,
            COALESCE(SUM(total_amount), 0) AS revenue
        FROM orders
        WHERE status = 'completed'
          AND created_at >=
              DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '11 months'
        GROUP BY DATE_TRUNC('month', created_at)
        ORDER BY DATE_TRUNC('month', created_at) ASC
    `);

    return result.rows;
};

// ========================================
// 3. THỐNG KÊ ĐƠN HÀNG
// ========================================
const getOrderStatistics = async () => {
    const result = await pool.query(`
        SELECT
            status,
            COUNT(*) AS total_orders,
            COALESCE(SUM(total_amount), 0) AS total_amount
        FROM orders
        GROUP BY status
        ORDER BY status
    `);

    return result.rows;
};

// ========================================
// 4. THỐNG KÊ SẢN PHẨM
// ========================================
const getProductStatistics = async () => {
    const result = await pool.query(`
        SELECT
            COUNT(DISTINCT p.product_id) AS total_products,
            COUNT(DISTINCT p.product_id)
                FILTER (WHERE p.is_active = TRUE) AS active_products,
            COUNT(DISTINCT p.product_id)
                FILTER (WHERE p.is_active = FALSE) AS inactive_products,
            COALESCE(SUM(pv.stock_quantity)
                FILTER (
                    WHERE pv.is_active = TRUE
                      AND p.is_active = TRUE
                ), 0) AS total_stock,
            COUNT(DISTINCT p.category_id) AS total_categories
        FROM products p
        LEFT JOIN product_variants pv
            ON pv.product_id = p.product_id
    `);

    return result.rows[0];
};

// ========================================
// 5. THỐNG KÊ NGƯỜI DÙNG
// ========================================
const getUserStatistics = async () => {
    const result = await pool.query(`
        SELECT
            COUNT(*) AS total_users,
            COUNT(*) FILTER (
                WHERE role = 'customer'
            ) AS total_customers,
            COUNT(*) FILTER (
                WHERE role = 'admin'
            ) AS total_admins,
            COUNT(*) FILTER (
                WHERE is_active = TRUE
            ) AS active_users,
            COUNT(*) FILTER (
                WHERE is_active = FALSE
            ) AS inactive_users,
            COUNT(*) FILTER (
                WHERE role = 'customer'
                  AND created_at >= CURRENT_DATE - INTERVAL '30 days'
            ) AS new_customers_30_days
        FROM users
    `);

    return result.rows[0];
};

// ========================================
// 6. TOP SẢN PHẨM BÁN CHẠY
// ========================================
const getTopProducts = async (limit = 10) => {
    const result = await pool.query(`
        SELECT
            oi.product_id,
            oi.product_name,
            oi.brand,
            SUM(oi.quantity)::INTEGER AS total_sold,
            SUM(oi.subtotal) AS total_revenue
        FROM order_items oi
        JOIN orders o ON o.order_id = oi.order_id
        WHERE o.status = 'completed'
        GROUP BY
            oi.product_id,
            oi.product_name,
            oi.brand
        ORDER BY total_sold DESC, total_revenue DESC
        LIMIT $1
    `, [limit]);

    return result.rows;
};

// ========================================
// 7. SẢN PHẨM SẮP HẾT HÀNG
// Mặc định ngưỡng tồn kho <= 5
// ========================================
const getLowStockProducts = async (threshold = 5) => {
    const result = await pool.query(`
        SELECT
            p.product_id,
            p.name AS product_name,
            p.brand,
            COALESCE(SUM(pv.stock_quantity), 0)::INTEGER
                AS total_stock,
            COUNT(pv.variant_id)::INTEGER AS total_variants
        FROM products p
        LEFT JOIN product_variants pv
            ON pv.product_id = p.product_id
           AND pv.is_active = TRUE
        WHERE p.is_active = TRUE
        GROUP BY p.product_id, p.name, p.brand
        HAVING COALESCE(SUM(pv.stock_quantity), 0) <= $1
        ORDER BY total_stock ASC, p.name ASC
    `, [threshold]);

    return result.rows;
};

module.exports = {
    getDashboard,
    getRevenueStatistics,
    getOrderStatistics,
    getProductStatistics,
    getUserStatistics,
    getTopProducts,
    getLowStockProducts
};
