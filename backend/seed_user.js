
const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/registernow';

mongoose.connect(mongoURI)
    .then(async () => {
        console.log('Connected to DB');

        const email = 'dhanushtk2002@gmail.com';
        // Delete existing if any to avoid duplicates
        await User.deleteOne({ email });

        const newUser = new User({
            fullName: 'Dhanush TK',
            email: email,
            mobile: '9876543210'
        });

        await newUser.save();
        console.log(`User registered: ${newUser.email}`);
        mongoose.disconnect();
    })
    .catch(err => console.error(err));
