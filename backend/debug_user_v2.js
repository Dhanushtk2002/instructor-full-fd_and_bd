const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/registernow';

mongoose.connect(mongoURI)
    .then(async () => {
        console.log('Connected to DB');

        try {
            const user = await User.findOne({ fullName: { $regex: 'suriya', $options: 'i' } });

            if (!user) {
                console.log('User suriya not found');
                return;
            }

            console.log('User ID:', user._id);
            console.log('Raw Enrolled Courses:', JSON.stringify(user.enrolledCourses, null, 2));

            if (user.enrolledCourses.length > 0) {
                const firstEnrollment = user.enrolledCourses[0];
                const courseId = firstEnrollment.course;

                console.log('Checking Course ID:', courseId);

                const course = await Course.findById(courseId);
                console.log('Explicit Course Fetch Result:', course ? course.title : 'NULL (Course not found)');
            } else {
                console.log('No enrolled courses.');
            }

        } catch (err) {
            console.error(err);
        } finally {
            mongoose.disconnect();
        }
    })
    .catch(err => console.error(err));
