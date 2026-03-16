const express = require("express");
const User = require("../models/User");
const Food = require("../models/Food");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/authorize");

const router = express.Router();

// Get all users
router.get("/users", protect, authorize("Admin"), async (req, res) => {
    try {
        const users = await User.find().select("-password");
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get all foods
router.get("/foods", protect, authorize("Admin"), async (req, res) => {
    try {
        const foods = await Food.find()
            .populate("donor", "name email")
            .populate("acceptedBy", "name email");
        res.json(foods);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete a user
router.delete("/users/:id", protect, authorize("Admin"), async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.json({ message: "User deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete a food posting
router.delete("/foods/:id", protect, authorize("Admin"), async (req, res) => {
    try {
        await Food.findByIdAndDelete(req.params.id);
        res.json({ message: "Food deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
