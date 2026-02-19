const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/registernow';

mongoose.connect(mongoURI)
    .then(async () => {
        console.log('Connected to DB');
        const users = await User.find({});
        console.log(`Total Users: ${users.length}`);
        users.forEach(u => {
            console.log(`- ${u.fullName} (${u.email}) [Registered: ${u.registeredAt}]`);
        });
        mongoose.connection.close();
    })
    .catch(err => console.error(err));
