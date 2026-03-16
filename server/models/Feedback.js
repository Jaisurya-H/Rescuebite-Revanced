const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        food: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Food",
            required: true,
        },
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
        },
        comment: {
            type: String,
            required: false,
        },
        role: {
            type: String,
            enum: ["Donor", "NGO"],
            required: true,
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Feedback", feedbackSchema);
