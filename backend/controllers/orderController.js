
const orderModel = require('../models/orderModel');

// Kiểm tra ID hợp lệ
const isValidId = (id) => {
  return /^\d+$/.test(String(id)) && Number(id) > 0;
};

// POST /api/orders
const createOrder = async (req, res) => {
  try {
    const { addressId, note } = req.body;

    if (!isValidId(addressId)) {
      return res.status(400).json({
        success: false,
        message: 'Địa chỉ giao hàng không hợp lệ'
      });
    }

    const order = await orderModel.createOrder(
      req.user.user_id,
      Number(addressId),
      note
    );

    res.status(201).json({
      success: true,
      message: 'Đặt hàng thành công',
      data: order
    });
  } catch (error) {
    const errors = {
      CART_EMPTY: [400, 'Giỏ hàng đang trống'],
      ADDRESS_NOT_FOUND: [404, 'Không tìm thấy địa chỉ giao hàng của bạn'],
      PRODUCT_INACTIVE: [400, 'Có sản phẩm đã ngừng kinh doanh'],
      INSUFFICIENT_STOCK: [400, 'Số lượng sản phẩm trong kho không đủ']
    };

    if (errors[error.message]) {
      const [status, message] = errors[error.message];

      return res.status(status).json({
        success: false,
        message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Lỗi khi tạo đơn hàng',
      error: error.message
    });
  }
};

// GET /api/orders
const getMyOrders = async (req, res) => {
  try {
    const orders = await orderModel.getOrdersByUser(
      req.user.user_id
    );

    res.status(200).json({
      success: true,
      total: orders.length,
      data: orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách đơn hàng',
      error: error.message
    });
  }
};

// GET /api/orders/:id
const getMyOrderDetail = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID đơn hàng không hợp lệ'
      });
    }

    const order = await orderModel.getOrderById(
      Number(req.params.id),
      req.user.user_id
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng'
      });
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy chi tiết đơn hàng',
      error: error.message
    });
  }
};

// PUT /api/orders/:id/cancel
const cancelOrder = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID đơn hàng không hợp lệ'
      });
    }

    const result = await orderModel.cancelOrder(
      Number(req.params.id),
      req.user.user_id
    );

    if (result.type === 'NOT_FOUND') {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng'
      });
    }

    if (result.type === 'CANNOT_CANCEL') {
      return res.status(400).json({
        success: false,
        message: 'Không thể hủy đơn hàng ở trạng thái hiện tại'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Hủy đơn hàng thành công',
      data: result.order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi hủy đơn hàng',
      error: error.message
    });
  }
};

// GET /api/admin/orders
const getAllOrders = async (req, res) => {
  try {
    const { status } = req.query;

    const allowedStatuses = [
      'pending',
      'confirmed',
      'shipping',
      'completed',
      'cancelled'
    ];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Trạng thái đơn hàng không hợp lệ'
      });
    }

    const orders = await orderModel.getAllOrders({ status });

    res.status(200).json({
      success: true,
      total: orders.length,
      data: orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy tất cả đơn hàng',
      error: error.message
    });
  }
};

// PUT /api/admin/orders/:id/status
const updateOrderStatus = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID đơn hàng không hợp lệ'
      });
    }

    const { status } = req.body;

    const allowedStatuses = [
      'confirmed',
      'shipping',
      'completed',
      'cancelled'
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Trạng thái mới không hợp lệ'
      });
    }

    const result = await orderModel.updateOrderStatus(
      Number(req.params.id),
      status
    );

    if (result.type === 'NOT_FOUND') {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng'
      });
    }

    if (result.type === 'INVALID_TRANSITION') {
      return res.status(400).json({
        success: false,
        message: 'Không thể chuyển từ trạng thái hiện tại sang trạng thái mới'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Cập nhật trạng thái đơn hàng thành công',
      data: result.order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật trạng thái đơn hàng',
      error: error.message
    });
  }
};

// GET /api/admin/orders/statistics
const getOrderStatistics = async (req, res) => {
  try {
    const statistics = await orderModel.getOrderStatistics();

    res.status(200).json({
      success: true,
      data: statistics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi thống kê đơn hàng',
      error: error.message
    });
  }
};

// =====================================================
// ADMIN: CHI TIẾT ĐƠN HÀNG
// GET /api/admin/orders/:id
// =====================================================
const getAdminOrderDetail = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID đơn hàng không hợp lệ',
      })
    }

    // Không truyền userId để Admin xem được đơn của mọi khách hàng
    const order = await orderModel.getOrderById(
      Number(req.params.id)
    )

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng',
      })
    }

    return res.status(200).json({
      success: true,
      data: order,
    })
  } catch (error) {
    console.error('Get admin order detail error:', error)

    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy chi tiết đơn hàng',
    })
  }
}


module.exports = {
  createOrder,
  getMyOrders,
  getMyOrderDetail,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  getOrderStatistics,
  getAdminOrderDetail,
};
