const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
        },
        password: {
            type: String,
            required: true,
        },
        contactNumber: {
            type: String,
            required: true,
        },
        location: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            enum: ["Donor", "NGO", "Admin"],
            default: "Donor",
        },
        // Role-Specific Optional Fields
        organizationName: {
            type: String,
            default: null,
        },
        businessType: {
            type: String, // Restaurant, Hotel, Event, Individual etc.
            default: null,
        },
        proofOfRegistration: {
            type: String, // NGO tax id / pan number / registration link
            default: null,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
