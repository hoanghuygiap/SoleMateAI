
const reviewModel = require('../models/reviewModel');

const VALID_FIT_FEEDBACK = [
  'chat_mui',
  'vua_van',
  'hoi_rong',
  'qua_rong',
  'qua_chat'
];

const isValidId = (id) =>
  Number.isInteger(Number(id)) && Number(id) > 0;

// =====================================================
// 1. GET /api/products/:id/reviews
// =====================================================

const getProductReviews = async (req, res) => {
  try {
    const productId = Number(req.params.id);
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    if (!isValidId(productId)) {
      return res.status(400).json({
        success: false,
        message: 'ID sản phẩm không hợp lệ'
      });
    }

    if (
      !Number.isInteger(page) || page < 1 ||
      !Number.isInteger(limit) || limit < 1 || limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Thông tin phân trang không hợp lệ'
      });
    }

    const result = await reviewModel.getProductReviews(
      productId,
      page,
      limit
    );

    return res.status(200).json({
      success: true,
      message: 'Lấy danh sách đánh giá thành công',
      data: result
    });
  } catch (error) {
    console.error('getProductReviews error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi máy chủ'
    });
  }
};

// =====================================================
// 2. GET /api/reviews/:id
// =====================================================

const getReviewById = async (req, res) => {
  try {
    const reviewId = Number(req.params.id);

    if (!isValidId(reviewId)) {
      return res.status(400).json({
        success: false,
        message: 'ID đánh giá không hợp lệ'
      });
    }

    const review = await reviewModel.getReviewById(reviewId);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đánh giá'
      });
    }

    return res.status(200).json({
      success: true,
      data: review
    });
  } catch (error) {
    console.error('getReviewById error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi máy chủ'
    });
  }
};

// =====================================================
// 3. POST /api/products/:id/reviews
// =====================================================

const createReview = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const productId = Number(req.params.id);

    const {
      orderId,
      rating,
      fitFeedback,
      comment
    } = req.body;

    if (!isValidId(productId)) {
      return res.status(400).json({
        success: false,
        message: 'ID sản phẩm không hợp lệ'
      });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Số sao phải là số nguyên từ 1 đến 5'
      });
    }

    if (
      fitFeedback !== undefined &&
      fitFeedback !== null &&
      !VALID_FIT_FEEDBACK.includes(fitFeedback)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Phản hồi độ vừa chân không hợp lệ'
      });
    }

    if (
      comment !== undefined &&
      comment !== null &&
      typeof comment !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Nội dung đánh giá phải là chuỗi'
      });
    }

    const product = await reviewModel.checkProduct(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm hoặc sản phẩm đã ngừng kinh doanh'
      });
    }

    if (orderId !== undefined && orderId !== null) {
      const parsedOrderId = Number(orderId);

      if (!isValidId(parsedOrderId)) {
        return res.status(400).json({
          success: false,
          message: 'ID đơn hàng không hợp lệ'
        });
      }

      const order = await reviewModel.checkCompletedOrder(
        parsedOrderId,
        userId,
        productId
      );

      if (!order) {
        return res.status(400).json({
          success: false,
          message: 'Đơn hàng không hợp lệ, chưa hoàn thành hoặc không chứa sản phẩm này'
        });
      }
    }

    const review = await reviewModel.createReview({
      userId,
      productId,
      orderId,
      rating,
      fitFeedback,
      comment
    });

    return res.status(201).json({
      success: true,
      message: 'Tạo đánh giá thành công',
      data: review
    });
  } catch (error) {
    console.error('createReview error:', error);

    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Bạn đã đánh giá sản phẩm này theo đơn hàng tương ứng'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Lỗi máy chủ'
    });
  }
};

// =====================================================
// 4. PUT /api/reviews/:id
// =====================================================

const updateReview = async (req, res) => {
  try {
    const reviewId = Number(req.params.id);
    const userId = req.user.user_id;
    const isAdmin = req.user.role === 'admin';

    const { rating, fitFeedback, comment } = req.body;

    if (!isValidId(reviewId)) {
      return res.status(400).json({
        success: false,
        message: 'ID đánh giá không hợp lệ'
      });
    }

    if (
      rating !== undefined &&
      (!Number.isInteger(rating) || rating < 1 || rating > 5)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Số sao phải là số nguyên từ 1 đến 5'
      });
    }

    if (
      fitFeedback !== undefined &&
      fitFeedback !== null &&
      !VALID_FIT_FEEDBACK.includes(fitFeedback)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Phản hồi độ vừa chân không hợp lệ'
      });
    }

    if (
      comment !== undefined &&
      comment !== null &&
      typeof comment !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Nội dung đánh giá phải là chuỗi'
      });
    }

    const existingReview = await reviewModel.getReviewById(reviewId);

    if (!existingReview) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đánh giá'
      });
    }

    if (
      !isAdmin &&
      Number(existingReview.user_id) !== Number(userId)
    ) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền sửa đánh giá này'
      });
    }

    const updatedReview = await reviewModel.updateReview(
      reviewId,
      userId,
      isAdmin,
      { rating, fitFeedback, comment }
    );

    if (!updatedReview) {
      return res.status(400).json({
        success: false,
        message: 'Không có thông tin nào được cập nhật'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Cập nhật đánh giá thành công',
      data: updatedReview
    });
  } catch (error) {
    console.error('updateReview error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi máy chủ'
    });
  }
};

// =====================================================
// 5. DELETE /api/reviews/:id
// =====================================================

const deleteReview = async (req, res) => {
  try {
    const reviewId = Number(req.params.id);
    const userId = req.user.user_id;
    const isAdmin = req.user.role === 'admin';

    if (!isValidId(reviewId)) {
      return res.status(400).json({
        success: false,
        message: 'ID đánh giá không hợp lệ'
      });
    }

    const review = await reviewModel.getReviewById(reviewId);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đánh giá'
      });
    }

    if (
      !isAdmin &&
      Number(review.user_id) !== Number(userId)
    ) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xóa đánh giá này'
      });
    }

    await reviewModel.deleteReview(reviewId, userId, isAdmin);

    return res.status(200).json({
      success: true,
      message: 'Xóa đánh giá thành công'
    });
  } catch (error) {
    console.error('deleteReview error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi máy chủ'
    });
  }
};

// =====================================================
// 6. GET /api/admin/reviews
// =====================================================

const getAllReviews = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const rating = req.query.rating !== undefined &&
      req.query.rating !== ''
      ? Number(req.query.rating)
      : undefined;

    const productId = req.query.productId !== undefined &&
      req.query.productId !== ''
      ? Number(req.query.productId)
      : undefined;

    const search = typeof req.query.search === 'string'
      ? req.query.search.trim()
      : '';

    if (
      !Number.isInteger(page) || page < 1 ||
      !Number.isInteger(limit) || limit < 1 || limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Thông tin phân trang không hợp lệ'
      });
    }

    if (
      rating !== undefined &&
      (!Number.isInteger(rating) || rating < 1 || rating > 5)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Rating phải từ 1 đến 5'
      });
    }

    if (
      productId !== undefined &&
      !isValidId(productId)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Product ID không hợp lệ'
      });
    }

    const [result, statistics] = await Promise.all([
      reviewModel.getAllReviews({
        page,
        limit,
        rating,
        productId,
        search
      }),
      reviewModel.getReviewStatistics()
    ]);

    return res.status(200).json({
      success: true,
      message: 'Lấy danh sách đánh giá thành công',
      data: {
        ...result,
        statistics
      }
    });
  } catch (error) {
    console.error('getAllReviews error:', error);

    return res.status(500).json({
      success: false,
      message: 'Lỗi máy chủ'
    });
  }
};

module.exports = {
  getProductReviews,
  getReviewById,
  createReview,
  updateReview,
  deleteReview,
  getAllReviews
};
