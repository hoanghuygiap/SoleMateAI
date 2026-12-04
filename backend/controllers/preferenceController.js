
const preferenceModel = require('../models/preferenceModel');

// Kiểm tra trọng số sở thích
const isValidWeight = (weight) => {
    return typeof weight === 'number' &&
        Number.isFinite(weight) &&
        weight >= 0 &&
        weight <= 10;
};

// 1. Lấy danh sách sở thích
const getPreferences = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const preferences = await preferenceModel.getPreferencesByUserId(userId);

        return res.status(200).json({
            success: true,
            message: 'Lấy danh sách sở thích thành công',
            data: preferences
        });
    } catch (error) {
        console.error('Lỗi lấy sở thích:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi lấy sở thích'
        });
    }
};

// 2. Thêm hoặc cập nhật sở thích
const savePreference = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const {
            preferenceType,
            preferenceValue,
            preferenceWeight
        } = req.body;

        if (
            typeof preferenceType !== 'string' ||
            !preferenceType.trim() ||
            typeof preferenceValue !== 'string' ||
            !preferenceValue.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Loại sở thích và giá trị sở thích không được để trống'
            });
        }

        const weight = preferenceWeight === undefined
            ? 1
            : Number(preferenceWeight);

        if (!isValidWeight(weight)) {
            return res.status(400).json({
                success: false,
                message: 'Trọng số sở thích phải nằm trong khoảng 0 đến 10'
            });
        }

        const preference = await preferenceModel.upsertPreference(userId, {
            preferenceType: preferenceType.trim(),
            preferenceValue: preferenceValue.trim(),
            preferenceWeight: weight
        });

        return res.status(200).json({
            success: true,
            message: 'Lưu sở thích thành công',
            data: preference
        });
    } catch (error) {
        console.error('Lỗi lưu sở thích:', error);

        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'Sở thích đã tồn tại'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi lưu sở thích'
        });
    }
};

// 3. Cập nhật một sở thích theo ID
const updatePreference = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const preferenceId = Number(req.params.id);

        const {
            preferenceType,
            preferenceValue,
            preferenceWeight
        } = req.body;

        if (!Number.isInteger(preferenceId) || preferenceId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID sở thích không hợp lệ'
            });
        }

        if (
            preferenceType !== undefined &&
            (
                typeof preferenceType !== 'string' ||
                !preferenceType.trim()
            )
        ) {
            return res.status(400).json({
                success: false,
                message: 'Loại sở thích không hợp lệ'
            });
        }

        if (
            preferenceValue !== undefined &&
            (
                typeof preferenceValue !== 'string' ||
                !preferenceValue.trim()
            )
        ) {
            return res.status(400).json({
                success: false,
                message: 'Giá trị sở thích không hợp lệ'
            });
        }

        const weight = preferenceWeight === undefined
            ? undefined
            : Number(preferenceWeight);

        if (
            weight !== undefined &&
            !isValidWeight(weight)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Trọng số sở thích phải nằm trong khoảng 0 đến 10'
            });
        }

        // Kiểm tra sở thích có thuộc người dùng không
        const existing = await preferenceModel.getPreferenceById(
            userId,
            preferenceId
        );

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy sở thích'
            });
        }

        const updated = await preferenceModel.updatePreference(
            userId,
            preferenceId,
            {
                preferenceType: preferenceType?.trim(),
                preferenceValue: preferenceValue?.trim(),
                preferenceWeight: weight
            }
        );

        return res.status(200).json({
            success: true,
            message: 'Cập nhật sở thích thành công',
            data: updated
        });
    } catch (error) {
        console.error('Lỗi cập nhật sở thích:', error);

        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'Sở thích này đã tồn tại'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi cập nhật sở thích'
        });
    }
};

// 4. Xóa sở thích
const removePreference = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const preferenceId = Number(req.params.id);

        if (!Number.isInteger(preferenceId) || preferenceId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID sở thích không hợp lệ'
            });
        }

        const deletedPreference = await preferenceModel.deletePreference(
            userId,
            preferenceId
        );

        if (!deletedPreference) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy sở thích'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Xóa sở thích thành công',
            data: deletedPreference
        });
    } catch (error) {
        console.error('Lỗi xóa sở thích:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi xóa sở thích'
        });
    }
};

module.exports = {
    getPreferences,
    savePreference,
    updatePreference,
    removePreference
};
