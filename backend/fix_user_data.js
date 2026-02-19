const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/registernow';

mongoose.connect(mongoURI)
    .then(async () => {
        console.log('Connected to DB');

        try {
            // 1. Get a valid course
            const validCourse = await Course.findOne();
            if (!validCourse) {
                console.log('No courses found in DB to link to!');
                return;
            }
            console.log(`Found valid course: ${validCourse.title} (${validCourse._id})`);

            // 2. Get user Suriya
            const user = await User.findOne({ fullName: { $regex: 'suriya', $options: 'i' } });
            if (!user) {
                console.log('User suriya not found');
                return;
            }

            // 3. Update enrollment
            console.log('Updating user enrollment...');
            // Clear existing invalid enrollments or just update the first one
            user.enrolledCourses = [{
                course: validCourse._id,
                progress: 0,
                completedLectures: [],
                enrolledAt: new Date()
            }];

            await user.save();
            console.log('User updated successfully!');

        } catch (err) {
            console.error(err);
        } finally {
            mongoose.disconnect();
        }
    })
    .catch(err => console.error(err));
