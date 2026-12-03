import express from "express";
import "dotenv/config";
import cors from "cors";
import mongoose from "mongoose";
import chatRoutes from "./routes/chat.js";

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(express.json());

app.use(cors({
    origin: ["http://localhost:5173",
        "https://chatbot-pi-weld-98.vercel.app"
    ]
}));

// API routes
app.use("/api", chatRoutes);

// Simple server test route
app.get("/health", (req, res) => {
    res.json({ status: "Server is running" });
});

// Connect database first, then start server
const startServer = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing in .env");
        }

        await mongoose.connect(process.env.MONGODB_URI);

        console.log("Connected with Database!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (err) {
        console.error("Server startup failed:", err.message);
        process.exit(1);
    }
};

startServer();