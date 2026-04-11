
const mongoose = require('mongoose');
const mongoURI = 'mongodb+srv://nimtech:nimtech123@nimtech.c5xnbox.mongodb.net/registernow';

async function fixUrls() {
    try {
        await mongoose.connect(mongoURI);
        console.log('✅ Connected to Atlas');
        
        const Course = mongoose.connection.db.collection('courses');
        const courses = await Course.find({}).toArray();
        
        let updateCount = 0;
        for (const course of courses) {
            if (course.thumbnail && course.thumbnail.includes('localhost:5000')) {
                const newUrl = course.thumbnail.replace('http://localhost:5000', 'https://student-dashboard-backend-1-xqzv.onrender.com');
                await Course.updateOne({ _id: course._id }, { $set: { thumbnail: newUrl } });
                updateCount++;
                console.log(`Updated course: ${course.title}`);
            }
        }
        
        console.log(`✅ Finished! Updated ${updateCount} courses.`);
        await mongoose.disconnect();
    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

fixUrls();
