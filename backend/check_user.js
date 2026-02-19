const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const emailToCheck = "dhanuztk03@gmail.com";
const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/registernow';

mongoose.connect(mongoURI)
    .then(async () => {
        console.log('Connected to DB');
        const user = await User.findOne({ email: emailToCheck });
        console.log(`Searching for: ${emailToCheck}`);
        if (user) {
            console.log('User found:', user);
        } else {
            console.log('User NOT found');
            // List all users to see what's there
            const allUsers = await User.find({}, 'email');
            console.log('Existing emails:', allUsers.map(u => u.email));
        }
        mongoose.connection.close();
    })
    .catch(err => console.error(err));
