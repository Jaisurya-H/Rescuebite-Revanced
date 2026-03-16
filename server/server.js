const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();

// Security Middleware
app.use(helmet({
    crossOriginResourcePolicy: false,
    contentSecurityPolicy: false,
}));

// Serve static files BEFORE rate limiting
app.use("/uploads", express.static(path.join(__dirname, "public", "uploads")));

app.use(
    rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 500, // increased to 500 for safety
    })
);

app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://localhost:5174",
        "https://your-frontend-name.onrender.com"
    ],
    credentials: true,
}));
app.use(express.json());

// Routes
const authRoutes = require("./routes/authRoutes");
const foodRoutes = require("./routes/foodRoutes");
const adminRoutes = require("./routes/adminRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const chatRoutes = require("./routes/chatRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/food", foodRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/chat", chatRoutes);

// Serve static files from the React frontend app
app.use(express.static(path.join(__dirname, "../client/dist")));

app.get("/", (req, res) => {
    const indexPath = path.join(__dirname, "../client/dist/index.html");
    if (require('fs').existsSync(indexPath)) {
        res.sendFile(indexPath);
    } else {
        res.send("RescueBite API Running... (Frontend build not found)");
    }
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        message: err.message || "Server Error",
    });
});

const PORT = process.env.PORT || 5000;

const http = require("http");
const { Server } = require("socket.io");

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: [
            "http://localhost:5173",
            "http://localhost:5174",
            "https://your-frontend-name.onrender.com"
        ],
        credentials: true
    },
});

// Make io accessible globally
app.set("io", io);

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Join a specific room based on the foodId to segregate chat channels
    socket.on("joinRoom", (foodId) => {
        socket.join(foodId);
    });

    // Listen for incoming chat messages and broadcast to the room
    socket.on("sendMessage", (messageData) => {
        io.to(messageData.foodId).emit("receiveMessage", messageData);
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
