import express from "express";
import Thread from "../models/Thread.js";
import getOpenAIAPIResponse from "../utils/openai.js";

const router = express.Router();

// Test route - Save a test thread
router.post("/test", async (req, res) => {
    try {
        const thread = new Thread({
            threadId: "abc",
            title: "Testing New Thread2"
        });

        const response = await thread.save();

        return res.status(200).json(response);

    } catch (err) {
        console.error("Test Route Error:", err);

        return res.status(500).json({
            error: "Failed to save in DB"
        });
    }
});


// Get all threads
router.get("/thread", async (req, res) => {
    try {
        const threads = await Thread.find({})
            .sort({ updatedAt: -1 });

        return res.status(200).json(threads);

    } catch (err) {
        console.error("Fetch Threads Error:", err);

        return res.status(500).json({
            error: "Failed to fetch threads"
        });
    }
});


// Get messages of a particular thread
router.get("/thread/:threadId", async (req, res) => {
    const { threadId } = req.params;

    try {
        const thread = await Thread.findOne({ threadId });

        if (!thread) {
            return res.status(404).json({
                error: "Thread not found"
            });
        }

        return res.status(200).json(thread.messages);

    } catch (err) {
        console.error("Fetch Chat Error:", err);

        return res.status(500).json({
            error: "Failed to fetch chat"
        });
    }
});


// Delete a thread
router.delete("/thread/:threadId", async (req, res) => {
    const { threadId } = req.params;

    try {
        const deletedThread = await Thread.findOneAndDelete({
            threadId
        });

        if (!deletedThread) {
            return res.status(404).json({
                error: "Thread not found"
            });
        }

        return res.status(200).json({
            success: "Thread deleted successfully"
        });

    } catch (err) {
        console.error("Delete Thread Error:", err);

        return res.status(500).json({
            error: "Failed to delete thread"
        });
    }
});


// Send message and get AI reply using Groq
router.post("/chat", async (req, res) => {
    const { threadId, message } = req.body;

    // Validate request
    if (
        !threadId ||
        typeof message !== "string" ||
        !message.trim()
    ) {
        return res.status(400).json({
            error: "threadId and message are required"
        });
    }

    try {
        let thread = await Thread.findOne({ threadId });

        // Create new thread if it doesn't exist
        if (!thread) {
            thread = new Thread({
                threadId,
                title: message.trim().slice(0, 50),
                messages: []
            });
        }

        // Save user message
        thread.messages.push({
            role: "user",
            content: message.trim()
        });

        // Send conversation history to Groq
        const conversationHistory = thread.messages
            .slice(-20)
            .map(msg => ({
                role: msg.role,
                content: msg.content
            }));

        const assistantReply =
            await getOpenAIAPIResponse(conversationHistory);

        if (
            typeof assistantReply !== "string" ||
            !assistantReply.trim()
        ) {
            throw new Error("Groq returned an empty response");
        }

        // Save assistant reply
        thread.messages.push({
            role: "assistant",
            content: assistantReply
        });

        thread.updatedAt = new Date();

        // Save conversation in MongoDB
        await thread.save();

        return res.status(200).json({
            reply: assistantReply
        });

    } catch (err) {
        console.error("Groq Chat API Error:", err);

        return res.status(500).json({
            error: "Something went wrong",
            details: err.message
        });
    }
});

export default router;