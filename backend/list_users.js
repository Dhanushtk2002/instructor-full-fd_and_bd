
const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/registernow';

mongoose.connect(mongoURI)
    .then(async () => {
        console.log('Connected to DB');
        const users = await User.find({});
        console.log('--- REGISTERED USERS ---');
        users.forEach(u => {
            console.log(`Email: '${u.email}', Mobile: ${u.mobile}, Name: ${u.fullName}`);
        });
        console.log('------------------------');
        mongoose.disconnect();
    })
    .catch(err => console.error(err));
