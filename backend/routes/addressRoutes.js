
const express = require('express');
const router = express.Router();

const addressController = require('../controllers/addressController');
const authMiddleware = require('../middleware/authMiddleware');

// Tất cả API yêu cầu đăng nhập và vai trò Customer
router.use(authMiddleware);

router.use((req, res, next) => {
  if (req.user.role !== 'customer') {
    return res.status(403).json({
      success: false,
      message: 'Chỉ khách hàng mới được sử dụng chức năng quản lý địa chỉ'
    });
  }

  next();
});

// GET /api/addresses
router.get('/', addressController.getAddresses);

// GET /api/addresses/:id
router.get('/:id', addressController.getAddress);

// POST /api/addresses
router.post('/', addressController.createAddress);

// PUT /api/addresses/:id/default
// Đặt trước /:id để tránh nhầm route
router.put('/:id/default', addressController.setDefaultAddress);

// PUT /api/addresses/:id
router.put('/:id', addressController.updateAddress);

// DELETE /api/addresses/:id
router.delete('/:id', addressController.deleteAddress);

module.exports = router;
