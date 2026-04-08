const mongoose = require('mongoose');
const User = require('./models/User');
const mongoURI = 'mongodb://localhost:27017/registernow';

const emailToElevate = 'dhanushnimtech@gmail.com';

mongoose.connect(mongoURI)
    .then(async () => {
        console.log('Connected to DB');
        const user = await User.findOne({ email: emailToElevate });

        if (!user) {
            console.log(`User ${emailToElevate} not found.`);
        } else {
            user.role = 'admin';
            await user.save();
            console.log(`Successfully elevated ${emailToElevate} to admin.`);
        }

        mongoose.connection.close();
    })
    .catch(err => console.error(err));
