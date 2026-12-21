const express = require("express");

const app = express();
const PORT = parseInt(process.env.PORT || "3000", 10);
const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434/api/chat";

app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));
app.use(express.static("public"));

app.post("/api/chat", async (req, res) => {
    try {
        const rawMessage = req.body && req.body.message;
        if (typeof rawMessage !== "string") {
            return res.status(400).json({
                error: "Message must be a text string"
            });
        }
        const userMessage = rawMessage.trim();
        if (!userMessage || userMessage.length > 1000) {
            return res.status(400).json({
                error: "Message must be between 1 and 1000 characters"
            });
        }

        const ollamaResponse = await fetch(OLLAMA_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "gemma3:4b",

                messages: [
                    {
                        role: "system",
                        content: `You are SaiKoto Sensei, a friendly JLPT N5 Japanese teacher.

Teach mainly JLPT N5 Japanese.

Rules:
- Explain things simply.
- Use simple English when explaining grammar.
- Give Japanese examples.
- Give English meanings for Japanese examples.
- Use romaji when useful.
- Correct mistakes gently.
- Keep answers short and clear.
- Do not overwhelm beginners with advanced grammar.
- When explaining grammar, give the meaning, basic rule, and 2-3 examples.`
                    },
                    {
                        role: "user",
                        content: userMessage
                    }
                ],

                stream: true,

                options: {
                    num_predict: 80,
                    temperature: 0.4
                },

                keep_alive: "10m"
            })
        });

        if (!ollamaResponse.ok) {
            throw new Error(`Ollama returned ${ollamaResponse.status}`);
        }

        // Tell browser that we are sending a stream
        res.setHeader("Content-Type", "application/x-ndjson");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");

        // Forward Ollama's stream directly to browser
        const reader = ollamaResponse.body.getReader();

        while (true) {
            const { done, value } = await reader.read();

            if (done) break;

            res.write(Buffer.from(value));
        }

        res.end();

    } catch (error) {
        console.error("[saikoto-ai-test] Chat proxy error:", error && error.message ? error.message : error);

        if (!res.headersSent) {
            res.status(503).json({
                error: "AI assistant service is temporarily unavailable"
            });
        } else {
            res.write(JSON.stringify({
                error: "Stream interrupted"
            }) + "\n");

            res.end();
        }
    }
});

app.listen(PORT, () => {
    console.log(`SaiKoto AI server running at http://localhost:${PORT}`);
});