const express = require("express");
const Message = require("../models/Message");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Get chat history for a specific food item
router.get("/:foodId", protect, async (req, res) => {
    try {
        const messages = await Message.find({ foodId: req.params.foodId })
            .populate("senderId", "name email role")
            .sort({ createdAt: 1 });

        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Save a new message
router.post("/:foodId", protect, async (req, res) => {
    try {
        const { text } = req.body;

        const message = await Message.create({
            foodId: req.params.foodId,
            senderId: req.user.id,
            text
        });

        // Populate sender info before returning
        await message.populate("senderId", "name role");

        res.status(201).json(message);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
