
const express = require('express');
const router = express.Router();

const productController = require('../controllers/productController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// Tất cả API sản phẩm đều yêu cầu đăng nhập
router.use(authMiddleware);

// API xem sản phẩm - Customer và Admin
router.get('/featured', productController.getFeaturedProducts);
router.get('/search', productController.searchProducts);
router.get('/category/:id', productController.getProductsByCategory);

router.get('/', productController.getAllProducts);
router.get('/:id/related', productController.getRelatedProducts);
router.get('/:id/attributes', productController.getProductAttributes);
router.get('/:id', productController.getProductById);

// API quản lý - chỉ Admin
router.post('/', adminMiddleware, productController.createProduct);
router.put('/:id', adminMiddleware, productController.updateProduct);
router.delete('/:id', adminMiddleware, productController.deleteProduct);

module.exports = router;
