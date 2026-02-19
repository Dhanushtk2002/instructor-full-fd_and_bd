const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/registernow';

const userToRecover = {
    fullName: "dhanush",
    email: "dhanuztk03@gmail.com",
    mobile: "9384984590"
};

mongoose.connect(mongoURI)
    .then(async () => {
        console.log('Connected to DB');

        // Check if already exists (just in case)
        const existing = await User.findOne({ email: userToRecover.email });
        if (existing) {
            console.log('User already exists in DB:', existing);
        } else {
            const newUser = new User(userToRecover);
            await newUser.save();
            console.log('User recovered and saved to DB:', newUser);
        }

        mongoose.connection.close();
    })
    .catch(err => {
        console.error(err);
        mongoose.connection.close();
    });
