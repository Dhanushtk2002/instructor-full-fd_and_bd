const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const makeAdmin = async (email) => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/registernow');
        const user = await User.findOneAndUpdate(
            { email },
            { role: 'admin' },
            { new: true }
        );

        if (user) {
            console.log(`Success: ${email} is now an admin.`);
        } else {
            console.log(`Error: User with email ${email} not found.`);
        }

        await mongoose.connection.close();
    } catch (err) {
        console.error(err);
    }
};

const email = process.argv[2];
if (!email) {
    console.log('Please provide an email: node make_admin.js "user@example.com"');
    process.exit(1);
}

makeAdmin(email);
