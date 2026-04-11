
const mongoose = require('mongoose');
const mongoURI = 'mongodb+srv://nimtech:nimtech123@nimtech.c5xnbox.mongodb.net/registernow';

async function verify() {
    try {
        await mongoose.connect(mongoURI);
        console.log('✅ DATABASE CONNECTED');
        
        const User = mongoose.connection.db.collection('users');
        const admin = await User.findOne({ email: 'contactnimacademy@gmail.com' });
        
        if (admin) {
            console.log('✅ ADMIN USER FOUND:', JSON.stringify(admin, null, 2));
        } else {
            console.log('❌ ADMIN USER NOT FOUND');
        }
        
        await mongoose.disconnect();
    } catch (e) {
        console.error('❌ ERROR:', e.message);
    }
}
verify();
