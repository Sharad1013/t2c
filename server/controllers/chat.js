const RAG_TIMEOUT_MS = 60 * 1000;

export const askAssistant = async (req, res) => {
    const question = req.body?.question;
    if (
        typeof question !== "string" ||
        question.trim().length < 2 ||
        question.trim().length > 500
    ) {
        return res.status(400).json({
            success: false,
            message: "Please ask a question between 2 and 500 characters."
        });
    }


    try {
        const ragUrl = process.env.RAG_URL || "http://127.0.0.1:8001";
        const response = await fetch(`${ragUrl}/chat`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-Internal-Key": process.env.RAG_INTERNAL_KEY,
            },
            body: JSON.stringify({
                question: question.trim(),
                role: req.user.role // from the JWT, never from req.body
            }),
            signal: AbortSignal.timeout(RAG_TIMEOUT_MS)
        });

        if (!response.ok) {
            throw new Error(`RAG service returned ${response.status}`);
        }

        const { answer, sources } = await response.json();
        return res.status(200).json({
            success: true,
            answer,
            sources
        })
    } catch (err) {
        console.log("Chat error:", err.message);
        return res.status(503).json({
            success: false,
            message: "The assistant is unavailable right now. Please try again later."
        });
    }
}