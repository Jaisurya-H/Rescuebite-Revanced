const express = require("express");
const protect = require("../middleware/authMiddleware");
const Feedback = require("../models/Feedback");
const Food = require("../models/Food");

const router = express.Router();

// Get all feedback for a specific food item
router.get("/food/:foodId", protect, async (req, res) => {
    try {
        const feedbacks = await Feedback.find({ food: req.params.foodId }).populate("user", "name role");
        res.json(feedbacks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Leave Feedback
router.post("/", protect, async (req, res) => {
    try {
        const { foodId, rating, comment } = req.body;

        const food = await Food.findById(foodId);
        if (!food) {
            return res.status(404).json({ message: "Food not found" });
        }

        const feedback = await Feedback.create({
            user: req.user.id,
            role: req.user.role,
            food: foodId,
            rating,
            comment,
        });

        res.status(201).json(feedback);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
