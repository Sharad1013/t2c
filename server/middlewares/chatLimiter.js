const WINDOW_MS = 60 * 1000;
const MAX_QUESTIONS = 5;

// userId -> times of their recent questions
const recentQuestions = new Map();

export const chatLimiter = (req, res, next) => {
    const now = Date.now();
    const { userId } = req.user;

    const recent = (
        recentQuestions.get(userId) || []).filter(
            (time) => now - time < WINDOW_MS
        )

    if (recent.length >= MAX_QUESTIONS) {
        return res.status(429).json({
            success: false,
            message: "You're asking too fast. Please wait a minute and try again."
        })
    }

    recent.push(now);
    recentQuestions.set(userId, recent);
    next();
}
