const express = require("express");
const Food = require("../models/Food");
const AuditLog = require("../models/AuditLog");
const Notification = require("../models/Notification");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/authorize");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = "public/uploads/";
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

const router = express.Router();

// Create Food (Donor Only)
router.post("/", protect, authorize("Donor"), upload.single("image"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Food photo is required." });
        }
        const imagePath = `/uploads/${req.file.filename}`;
        const food = await Food.create({
            ...req.body,
            image: imagePath,
            donor: req.user.id,
        });

        const io = req.app.get("io");
        if (io) {
            io.emit("newFood", {
                message: `New food posted: ${food.title || 'Donation'}`,
                food: food
            });
        }

        res.status(201).json(food);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get All Foods (All Authenticated Users)
router.get("/", protect, async (req, res) => {
    try {
        const now = new Date();

        const foods = await Food.find({
            $or: [
                { status: { $ne: "Available" } }, // Return all history (Accepted/Collected)
                { expiryTime: null },
                { expiryTime: { $exists: false } },
                { expiryTime: { $gt: now } } // Show available foods if they haven't expired yet
            ]
        })
            .populate("donor", "name email")
            .populate("acceptedBy", "name email")
            .sort({ createdAt: -1 });

        res.json(foods);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Accept Food (NGO Only)
router.put("/:id/accept", protect, authorize("NGO"), async (req, res) => {
    try {
        const food = await Food.findById(req.params.id);

        if (!food || food.status !== "Available") {
            return res.status(400).json({ message: "Food not available" });
        }

        food.status = "Accepted";
        food.acceptedBy = req.user.id;
        await food.save();

        await AuditLog.create({
            user: req.user.id,
            action: "Food Accepted",
            food: food._id,
        });

        await Notification.create({
            recipientId: food.donor,
            message: "Your food listing has been accepted by an NGO and will be picked up soon.",
        });

        const io = req.app.get("io");
        if (io) {
            io.emit("foodAccepted", {
                message: "A food listing was accepted!",
                foodId: food._id
            });
        }

        res.json(food);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Mark Collected (NGO Only)
router.put("/:id/collect", protect, authorize("NGO"), async (req, res) => {
    try {
        const food = await Food.findById(req.params.id);

        if (!food || food.status !== "Accepted") {
            return res.status(400).json({ message: "Food not accepted yet" });
        }

        food.status = "Collected";
        await food.save();

        await AuditLog.create({
            user: req.user.id,
            action: "Food Collected",
            food: food._id,
        });

        await Notification.create({
            recipientId: food.donor,
            message: "Your food has been successfully collected. Thank you for your contribution!",
        });

        const io = req.app.get("io");
        if (io) {
            io.emit("foodCollected", {
                message: "A food listing was collected!",
                foodId: food._id
            });
        }

        res.json(food);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
