const mongoose = require('mongoose');
const User = require('./models/User'); // Adjust path if necessary
const mongoURI = 'mongodb://localhost:27017/registernow';

mongoose.connect(mongoURI)
    .then(async () => {
        console.log('Connected to DB');
        const users = await User.find({}, 'fullName email role _id');
        console.log('Users found:', users.length);
        users.forEach(u => {
            console.log(`- ${u.fullName} (${u.email}): Role = ${u.role}, ID = ${u._id}`);
        });
        mongoose.connection.close();
    })
    .catch(err => console.error(err));
