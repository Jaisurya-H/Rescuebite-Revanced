const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const path = require("path");

// Load env vars
dotenv.config({ path: path.join(__dirname, "../.env") });

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected...");

        const adminEmail = "admin@rescubite.com";

        // Check if admin already exists
        const existingAdmin = await User.findOne({ email: adminEmail });
        if (existingAdmin) {
            console.log("Admin already exists!");
            process.exit();
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash("admin123", salt);

        // Create Admin user
        const adminUser = await User.create({
            name: "Super Admin",
            email: adminEmail,
            role: "Admin",
            password: hashedPassword,
            contactNumber: "0000000000",
            location: "RescuBite Headquarters"
        });

        console.log("Admin created successfully:", adminUser);

        process.exit();
    } catch (error) {
        console.error("Error with seed:", error);
        process.exit(1);
    }
};

seedAdmin();
