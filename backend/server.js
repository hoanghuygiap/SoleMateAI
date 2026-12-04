
require('dotenv').config()

const express = require('express')
const cors = require('cors')
const pool = require('./config/database')

// Import routes
const authRoutes = require('./routes/authRoutes')
const userRoutes = require('./routes/userRoutes')
const preferenceRoutes = require('./routes/preferenceRoutes');
const adminUserRoutes = require('./routes/adminUserRoutes');
const categoryRoutes = require("./routes/categoryRoutes");
const productRoutes = require('./routes/productRoutes');
const variantRoutes = require('./routes/variantRoutes');
const attributeRoutes = require('./routes/attributeRoutes');
const cartRoutes = require('./routes/cartRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const addressRoutes = require('./routes/addressRoutes');
const orderRoutes = require('./routes/orderRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const behaviorRoutes = require('./routes/behaviorRoutes');
const aiRoutes = require("./routes/aiRoutes");
const dashboardRoutes = require('./routes/dashboardRoutes');
const app = express()

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use((req, res, next) => {
    console.log("REQUEST:", req.method, req.originalUrl);
    next();
});
// ===============================
// ROUTES
// ===============================

// Trang chủ
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'SoleMate AI Backend API is running!',
  })
})

// Kiểm tra kết nối PostgreSQL
app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW() AS current_time')

    res.json({
      success: true,
      message: 'Backend kết nối PostgreSQL thành công!',
      databaseTime: result.rows[0].current_time,
    })
  } catch (error) {
    console.error('Database health check error:', error.message)

    res.status(500).json({
      success: false,
      message: 'Không thể kết nối PostgreSQL!',
    })
  }
})

// Authentication
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/users/preferences', preferenceRoutes);
app.use('/api/admin/users', adminUserRoutes);
app.use("/api/categories", categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api', variantRoutes);
app.use('/api', attributeRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api', orderRoutes);
app.use('/api', paymentRoutes);
app.use('/api', reviewRoutes);
app.use('/api', behaviorRoutes);


app.use("/api/ai", aiRoutes);
app.use('/api/admin', dashboardRoutes);
// ===============================
// SERVER
// ===============================

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`SoleMate AI Backend đang chạy tại http://localhost:${PORT}`)
})
