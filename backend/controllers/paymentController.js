
const paymentModel = require('../models/paymentModel');

const isValidId = (id) => {
  return /^\d+$/.test(String(id)) && Number(id) > 0;
};

// POST /api/payments
const createPayment = async (req, res) => {
  try {
    const { orderId, paymentMethod } = req.body;

    if (!isValidId(orderId)) {
      return res.status(400).json({
        success: false,
        message: 'ID đơn hàng không hợp lệ'
      });
    }

    const allowedMethods = [
      'cod',
      'bank_transfer',
      'vnpay',
      'momo'
    ];

    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Phương thức thanh toán không hợp lệ'
      });
    }

    const payment = await paymentModel.createPayment(
      req.user.user_id,
      Number(orderId),
      paymentMethod
    );

    res.status(201).json({
      success: true,
      message: 'Tạo bản ghi thanh toán thành công',
      data: payment
    });
  } catch (error) {
    const errors = {
      ORDER_NOT_FOUND: [404, 'Không tìm thấy đơn hàng của bạn'],
      ORDER_CANCELLED: [400, 'Không thể thanh toán đơn hàng đã hủy'],
      PAYMENT_ALREADY_EXISTS: [409, 'Đơn hàng đã có thanh toán đang chờ hoặc đã hoàn tất']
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
      message: 'Lỗi khi tạo thanh toán',
      error: error.message
    });
  }
};

// GET /api/payments/:id
const getPayment = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID thanh toán không hợp lệ'
      });
    }

    const isAdmin = req.user.role === 'admin';

    const payment = await paymentModel.getPaymentById(
      Number(req.params.id),
      isAdmin ? null : req.user.user_id
    );

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thanh toán'
      });
    }

    res.status(200).json({
      success: true,
      data: payment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin thanh toán',
      error: error.message
    });
  }
};

// GET /api/orders/:id/payments
const getOrderPayments = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID đơn hàng không hợp lệ'
      });
    }

    const payments = await paymentModel.getPaymentsByOrder(
      Number(req.params.id),
      req.user.user_id
    );

    if (payments === null) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đơn hàng'
      });
    }

    res.status(200).json({
      success: true,
      total: payments.length,
      data: payments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy lịch sử thanh toán',
      error: error.message
    });
  }
};

// POST /api/payments/:id/confirm
// Admin xác nhận thủ công trong phiên bản hiện tại
const confirmPayment = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID thanh toán không hợp lệ'
      });
    }

    const { transactionCode } = req.body;

    const result = await paymentModel.confirmPayment(
      Number(req.params.id),
      transactionCode
    );

    if (result.type === 'NOT_FOUND') {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thanh toán'
      });
    }

    if (result.type === 'INVALID_STATUS') {
      return res.status(400).json({
        success: false,
        message: 'Thanh toán không ở trạng thái có thể xác nhận'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Xác nhận thanh toán thành công',
      data: result.payment
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Mã giao dịch đã được sử dụng'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Lỗi khi xác nhận thanh toán',
      error: error.message
    });
  }
};

// POST /api/payments/:id/refund
const refundPayment = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID thanh toán không hợp lệ'
      });
    }

    const result = await paymentModel.refundPayment(
      Number(req.params.id)
    );

    if (result.type === 'NOT_FOUND') {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thanh toán'
      });
    }

    if (result.type === 'INVALID_STATUS') {
      return res.status(400).json({
        success: false,
        message: 'Chỉ có thể hoàn tiền cho thanh toán đã thành công'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Cập nhật trạng thái hoàn tiền thành công',
      data: result.payment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi hoàn tiền',
      error: error.message
    });
  }
};

// GET /api/admin/payments
const getAllPayments = async (req, res) => {
  try {
    const { status, method } = req.query;

    const allowedStatuses = [
      'unpaid',
      'pending',
      'paid',
      'failed',
      'refunded'
    ];

    const allowedMethods = [
      'cod',
      'bank_transfer',
      'vnpay',
      'momo'
    ];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Trạng thái thanh toán không hợp lệ'
      });
    }

    if (method && !allowedMethods.includes(method)) {
      return res.status(400).json({
        success: false,
        message: 'Phương thức thanh toán không hợp lệ'
      });
    }

    const payments = await paymentModel.getAllPayments({
      status,
      method
    });

    res.status(200).json({
      success: true,
      total: payments.length,
      data: payments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách thanh toán',
      error: error.message
    });
  }
};

module.exports = {
  createPayment,
  getPayment,
  getOrderPayments,
  confirmPayment,
  refundPayment,
  getAllPayments
};
