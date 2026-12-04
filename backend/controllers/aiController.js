
const {
    genAI,
    GEMINI_MODEL
} = require("../config/gemini");

const aiModel = require("../models/aiModel");

// =====================================================
// HÀM GỌI GEMINI
// =====================================================
const generateGeminiResponse = async (prompt, jsonMode = false) => {
    const config = {
        temperature: 0.7,
        maxOutputTokens: 2048
    };

    if (jsonMode) {
        config.responseMimeType = "application/json";
    }

    const response = await genAI.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config
    });

    return response.text;
};

// =====================================================
// HÀM LẤY USER ID TỪ TOKEN
// =====================================================
const getUserId = (req) => {
    return req.user?.user_id;
};

// =====================================================
// 1. CHAT VỚI GEMINI
// POST /api/ai/chat
// =====================================================
const chat = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { message } = req.body;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Không xác định được người dùng"
            });
        }

        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập nội dung câu hỏi"
            });
        }

        if (message.length > 4000) {
            return res.status(400).json({
                success: false,
                message: "Câu hỏi không được vượt quá 4000 ký tự"
            });
        }

        // Lấy thông tin cá nhân hóa
        const userContext = await aiModel.getUserAIContext(userId);

        // Lấy sản phẩm đang bán và còn hàng
        const products = await aiModel.getAvailableProducts();

        const prompt = `
Bạn là SoleMate AI, trợ lý tư vấn giày thông minh
của website thương mại điện tử SoleMate AI.

NHIỆM VỤ:
- Tư vấn lựa chọn giày phù hợp với khách hàng.
- Tư vấn kích thước giày dựa trên số đo bàn chân.
- Gợi ý sản phẩm dựa trên sở thích và lịch sử mua sắm.
- Giải thích ưu điểm của từng sản phẩm.
- Trả lời bằng tiếng Việt, thân thiện, dễ hiểu.

THÔNG TIN KHÁCH HÀNG:
${JSON.stringify(userContext, null, 2)}

DANH SÁCH SẢN PHẨM HIỆN CÓ:
${JSON.stringify(products, null, 2)}

CÂU HỎI KHÁCH HÀNG:
${message.trim()}

QUY TẮC:
1. Chỉ tư vấn sản phẩm xuất hiện trong danh sách.
2. Không tự bịa tên sản phẩm, thương hiệu hoặc giá bán.
3. Không đề xuất sản phẩm hết hàng.
4. Nếu chưa có số đo bàn chân, hãy hỏi khách hàng bổ sung.
5. Không khẳng định chắc chắn size giày nếu thiếu thông tin.
6. Nếu không có sản phẩm phù hợp, hãy nói rõ.
7. Không tiết lộ dữ liệu cá nhân của khách hàng.
8. Trả lời tự nhiên bằng tiếng Việt.
`;

        const aiResponse = await generateGeminiResponse(prompt);

        if (!aiResponse) {
            throw new Error("Gemini không trả về nội dung");
        }

        // Lưu lịch sử chat
        const chatHistory = await aiModel.createChatHistory({
            userId,
            userMessage: message.trim(),
            aiResponse
        });

        return res.status(200).json({
            success: true,
            message: "Chat với AI thành công",
            data: {
                chatId: chatHistory.chat_id,
                userMessage: message.trim(),
                aiResponse,
                createdAt: chatHistory.created_at
            }
        });

    } catch (error) {
        console.error("AI CHAT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Không thể xử lý câu hỏi AI",
            error: error.message
        });
    }
};

// =====================================================
// 2. LẤY LỊCH SỬ CHAT
// GET /api/ai/history
// =====================================================
const getHistory = async (req, res) => {
    try {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Không xác định được người dùng"
            });
        }

        const page = Math.max(
            1,
            parseInt(req.query.page, 10) || 1
        );

        const limit = Math.min(
            50,
            Math.max(1, parseInt(req.query.limit, 10) || 20)
        );

        const result = await aiModel.getChatHistory(
            userId,
            page,
            limit
        );

        return res.status(200).json({
            success: true,
            message: "Lấy lịch sử chat thành công",
            data: result
        });

    } catch (error) {
        console.error("GET AI HISTORY ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Không thể lấy lịch sử chat",
            error: error.message
        });
    }
};

// =====================================================
// 3. LẤY CHI TIẾT MỘT CUỘC CHAT
// GET /api/ai/history/:id
// =====================================================
const getHistoryDetail = async (req, res) => {
    try {
        const userId = getUserId(req);
        const chatId = parseInt(req.params.id, 10);

        if (!Number.isInteger(chatId) || chatId <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID cuộc chat không hợp lệ"
            });
        }

        const chat = await aiModel.getChatById(
            chatId,
            userId
        );

        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy cuộc chat"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Lấy chi tiết chat thành công",
            data: chat
        });

    } catch (error) {
        console.error("GET AI HISTORY DETAIL ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Không thể lấy chi tiết chat",
            error: error.message
        });
    }
};

// =====================================================
// 4. XÓA LỊCH SỬ CHAT
// DELETE /api/ai/history/:id
// =====================================================
const deleteHistory = async (req, res) => {
    try {
        const userId = getUserId(req);
        const chatId = parseInt(req.params.id, 10);

        if (!Number.isInteger(chatId) || chatId <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID cuộc chat không hợp lệ"
            });
        }

        const deleted = await aiModel.deleteChatHistory(
            chatId,
            userId
        );

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy cuộc chat"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Xóa lịch sử chat thành công"
        });

    } catch (error) {
        console.error("DELETE AI HISTORY ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Không thể xóa lịch sử chat",
            error: error.message
        });
    }
};

// =====================================================
// 5. AI ĐỀ XUẤT SẢN PHẨM
// POST /api/ai/recommend
// =====================================================
const recommend = async (req, res) => {
    try {
        const userId = getUserId(req);
        const { message } = req.body;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Không xác định được người dùng"
            });
        }

        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập yêu cầu tìm giày"
            });
        }

        if (message.length > 4000) {
            return res.status(400).json({
                success: false,
                message: "Yêu cầu không được vượt quá 4000 ký tự"
            });
        }

        const userContext = await aiModel.getUserAIContext(userId);
        const products = await aiModel.getAvailableProducts();

        if (products.length === 0) {
            return res.status(200).json({
                success: true,
                message: "Hiện chưa có sản phẩm còn hàng để đề xuất",
                data: {
                    recommendations: []
                }
            });
        }

        const prompt = `
Bạn là SoleMate AI, hệ thống đề xuất giày thông minh.

THÔNG TIN KHÁCH HÀNG:
${JSON.stringify(userContext, null, 2)}

DANH SÁCH SẢN PHẨM CÒN HÀNG:
${JSON.stringify(products, null, 2)}

YÊU CẦU KHÁCH HÀNG:
${message.trim()}

Hãy chọn tối đa 5 sản phẩm phù hợp nhất.

YÊU CẦU:
- Chỉ chọn product_id có trong danh sách sản phẩm.
- Chỉ chọn sản phẩm đang hoạt động và còn hàng.
- Dựa vào thương hiệu, giá, kiểu dáng, size và sở thích.
- recommendation_score là số từ 0 đến 1.
- Không tự tạo product_id.
- Nếu không có sản phẩm phù hợp, trả về mảng rỗng.

CHỈ TRẢ VỀ JSON ĐÚNG ĐỊNH DẠNG:
{
    "answer": "Lời giải thích tư vấn bằng tiếng Việt",
    "recommendations": [
        {
            "product_id": 1,
            "recommendation_score": 0.95
        }
    ]
}
`;

        const rawResponse = await generateGeminiResponse(
            prompt,
            true
        );

        let aiData;

        try {
            aiData = JSON.parse(rawResponse);
        } catch (parseError) {
            throw new Error("Gemini trả về dữ liệu JSON không hợp lệ");
        }

        if (!Array.isArray(aiData.recommendations)) {
            throw new Error("Dữ liệu đề xuất không hợp lệ");
        }

        // Chỉ chấp nhận sản phẩm thật sự có trong database
        const availableIds = new Set(
            products.map(product => Number(product.product_id))
        );

        const recommendations = [];
        const usedIds = new Set();

        for (const item of aiData.recommendations) {
            const productId = Number(item.product_id);
            const score = Number(item.recommendation_score);

            if (
                !Number.isInteger(productId) ||
                !availableIds.has(productId) ||
                usedIds.has(productId) ||
                !Number.isFinite(score)
            ) {
                continue;
            }

            usedIds.add(productId);

            recommendations.push({
                product_id: productId,
                recommendation_score: Math.min(
                    1,
                    Math.max(0, score)
                )
            });

            if (recommendations.length === 5) {
                break;
            }
        }

        const answer =
            typeof aiData.answer === "string"
                ? aiData.answer
                : "Đây là những sản phẩm phù hợp với yêu cầu của bạn.";

        // Lưu lịch sử tư vấn
        const chatHistory = await aiModel.createChatHistory({
            userId,
            userMessage: message.trim(),
            aiResponse: answer
        });

        // Lưu sản phẩm được đề xuất
        if (recommendations.length > 0) {
            await aiModel.saveRecommendations(
                chatHistory.chat_id,
                recommendations
            );
        }

        // Lấy thông tin sản phẩm thực tế từ database
        const savedRecommendations =
            recommendations.length > 0
                ? await aiModel.getRecommendations(
                    chatHistory.chat_id,
                    userId
                )
                : [];

        return res.status(200).json({
            success: true,
            message: "Đề xuất sản phẩm thành công",
            data: {
                chatId: chatHistory.chat_id,
                answer,
                recommendations: savedRecommendations
            }
        });

    } catch (error) {
        console.error("AI RECOMMEND ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Không thể đề xuất sản phẩm",
            error: error.message
        });
    }
};

// =====================================================
// 6. LẤY SẢN PHẨM ĐÃ ĐƯỢC AI ĐỀ XUẤT
// GET /api/ai/recommendations/:chatId
// =====================================================
const getRecommendations = async (req, res) => {
    try {
        const userId = getUserId(req);
        const chatId = parseInt(req.params.chatId, 10);

        if (!Number.isInteger(chatId) || chatId <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID cuộc chat không hợp lệ"
            });
        }

        const chat = await aiModel.getChatById(
            chatId,
            userId
        );

        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy cuộc chat"
            });
        }

        const recommendations =
            await aiModel.getRecommendations(chatId, userId);

        return res.status(200).json({
            success: true,
            message: "Lấy danh sách đề xuất thành công",
            data: recommendations
        });

    } catch (error) {
        console.error("GET AI RECOMMENDATIONS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Không thể lấy danh sách đề xuất",
            error: error.message
        });
    }
};

// =====================================================
// EXPORT
// =====================================================
module.exports = {
    chat,
    getHistory,
    getHistoryDetail,
    deleteHistory,
    recommend,
    getRecommendations
};
