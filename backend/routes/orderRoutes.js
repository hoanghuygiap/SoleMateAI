
const express = require('express');
const router = express.Router();

const orderController = require('../controllers/orderController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// CUSTOMER
router.post(
  '/orders',
  authMiddleware,
  orderController.createOrder
);

router.get(
  '/orders',
  authMiddleware,
  orderController.getMyOrders
);

router.get(
  '/orders/:id',
  authMiddleware,
  orderController.getMyOrderDetail
);

router.put(
  '/orders/:id/cancel',
  authMiddleware,
  orderController.cancelOrder
);

// ADMIN
router.get(
  '/admin/orders',
  authMiddleware,
  adminMiddleware,
  orderController.getAllOrders
);

router.put(
  '/admin/orders/:id/status',
  authMiddleware,
  adminMiddleware,
  orderController.updateOrderStatus
);

router.get(
  '/admin/orders/statistics',
  authMiddleware,
  adminMiddleware,
  orderController.getOrderStatistics
);
router.get(
  '/admin/orders/:id',
  authMiddleware,
  adminMiddleware,
  orderController.getAdminOrderDetail
)

module.exports = router;
