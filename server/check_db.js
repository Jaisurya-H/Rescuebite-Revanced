const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

require('dotenv').config();

async function checkDb() {
    await mongoose.connect(process.env.MONGO_URI);
    const users = await User.find({});
    console.log("Total users:", users.length);
    if(users.length > 0) {
        console.log("First user email:", users[0].email);
        const match = await bcrypt.compare("Password@123", users[0].password);
        console.log("Does Password@123 match first user?", match);
    }
    process.exit(0);
}

checkDb().catch(console.error);
