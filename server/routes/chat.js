import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { chatLimiter } from "../middlewares/chatLimiter.js";
import { askAssistant } from "../controllers/chat.js";

const router = express.Router();

// order matters: who are you -> are you asking too often -> answer
router.route("/").post(
    authMiddleware,
    chatLimiter,
    askAssistant
)

export default router;