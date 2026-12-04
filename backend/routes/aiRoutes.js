const express = require("express");
const router = express.Router();

const aiController = require("../controllers/aiController");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware);

router.use((req, res, next) => {
    console.log("========== AI REQUEST ==========");
    console.log("USER ID:", req.user?.user_id);
    console.log("USER ROLE:", req.user?.role);
    next();
});


// Chỉ yêu cầu đăng nhập, không yêu cầu Admin
router.post("/chat", aiController.chat);
router.get("/history", aiController.getHistory);
router.get("/history/:id", aiController.getHistoryDetail);
router.delete("/history/:id", aiController.deleteHistory);
router.post("/recommend", aiController.recommend);
router.get("/recommendations/:chatId", aiController.getRecommendations);

module.exports = router;