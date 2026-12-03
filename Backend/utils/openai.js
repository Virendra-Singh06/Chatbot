import "dotenv/config";

const getOpenAIAPIResponse = async (messages) => {
    try {
        if (!process.env.GROQ_API_KEY) {
            throw new Error("GROQ_API_KEY is missing in .env");
        }

        // Make sure messages is an array
        if (!Array.isArray(messages)) {
            messages = [
                {
                    role: "user",
                    content: String(messages)
                }
            ];
        }

        // Convert all message content into plain text
        const formattedMessages = messages.map((msg) => {
            let content = msg.content;

            if (Array.isArray(content)) {
                content = content.map(item => {
                    if (typeof item === "string") return item;
                    return item.text || item.content || "";
                }).join("\n");
            }

            if (typeof content !== "string") {
                content = String(content ?? "");
            }

            return {
                role: msg.role,
                content: content
            };
        }).filter(msg =>
            ["user", "assistant"].includes(msg.role) &&
            msg.content.trim()
        );

        const response = await fetch(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
                },
                body: JSON.stringify({
                    model: "openai/gpt-oss-20b",
                    messages: [
                        {
                            role: "system",
                            content: "You are SigmaGPT, a helpful AI assistant. Remember previous messages and answer naturally."
                        },
                        ...formattedMessages.slice(-20)
                    ],
                    temperature: 0.7,
                    max_completion_tokens: 2048
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Groq API Error:", data);

            throw new Error(
                data.error?.message || `API Error: ${response.status}`
            );
        }

        const reply = data.choices?.[0]?.message?.content;

        if (!reply || !reply.trim()) {
            throw new Error("Groq returned an empty response");
        }

        return reply;

    } catch (err) {
        console.error("Groq Response Error:", err.message);
        throw err;
    }
};

export default getOpenAIAPIResponse;