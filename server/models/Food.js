const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema(
    {
        title: String,
        quantity: String,
        location: String,
        description: String,
        image: {
            type: String,
            default: null,
        },
        foodType: {
            type: String, // e.g., cooked, raw, packed
            default: "cooked",
        },
        packagingType: {
            type: String,
            default: null,
        },
        expiryTime: {
            type: Date,
            default: null,
        },

        status: {
            type: String,
            enum: ["Available", "Accepted", "Collected"],
            default: "Available",
        },

        donor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },

        acceptedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
        latitude: {
            type: Number,
            default: null
        },
        longitude: {
            type: Number,
            default: null
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Food", foodSchema);
