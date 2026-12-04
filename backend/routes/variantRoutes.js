
const express = require('express');
const router = express.Router();

const variantController = require('../controllers/variantController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// Danh sách biến thể theo sản phẩm
// router.get(
//     '/products/:id/variants',
//     authMiddleware,
//     adminMiddleware,
//     variantController.getVariantsByProductId
// );
router.get(
  '/products/:id/variants',
  authMiddleware,
  variantController.getVariantsByProductId
);
// Thêm biến thể
router.post(
    '/products/:id/variants',
    authMiddleware,
    adminMiddleware,
    variantController.createVariant
);

// Chi tiết biến thể
router.get(
    '/variants/:id',
    authMiddleware,
    adminMiddleware,
    variantController.getVariantById
);

// Cập nhật tồn kho
router.put(
    '/variants/:id/stock',
    authMiddleware,
    adminMiddleware,
    variantController.updateVariantStock
);

// Cập nhật biến thể
router.put(
    '/variants/:id',
    authMiddleware,
    adminMiddleware,
    variantController.updateVariant
);

// Xóa biến thể
router.delete(
    '/variants/:id',
    authMiddleware,
    adminMiddleware,
    variantController.deleteVariant
);

module.exports = router;
