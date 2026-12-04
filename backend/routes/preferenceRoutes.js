
const express = require('express');
const router = express.Router();

const preferenceController = require('../controllers/preferenceController');
const authMiddleware = require('../middleware/authMiddleware');

// Lấy danh sách sở thích
router.get(
    '/',
    authMiddleware,
    preferenceController.getPreferences
);

// Thêm hoặc cập nhật sở thích
router.post(
    '/',
    authMiddleware,
    preferenceController.savePreference
);

// Cập nhật một sở thích theo ID
router.put(
    '/:id',
    authMiddleware,
    preferenceController.updatePreference
);

// Xóa sở thích
router.delete(
    '/:id',
    authMiddleware,
    preferenceController.removePreference
);

module.exports = router;
