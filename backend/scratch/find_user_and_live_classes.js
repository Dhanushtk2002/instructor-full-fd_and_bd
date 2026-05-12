const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');
const LiveClass = require('../models/LiveClass');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/registernow';

mongoose.connect(mongoURI)
    .then(async () => {
        console.log('Connected to DB');

        try {
            const email = 'ejsdx86566@minitts.net';
            const user = await User.findOne({ email }).populate('enrolledCourses.course');

            if (!user) {
                console.log(`User with email ${email} not found.`);
            } else {
                console.log(`User Found: ${user.fullName} (${user._id})`);
                console.log('Enrolled Course IDs:');
                user.enrolledCourses.forEach(e => {
                    const courseId = e.course ? (e.course._id || e.course) : 'null';
                    const title = e.course ? e.course.title : 'Unknown';
                    console.log(`  - ${courseId} (${title})`);
                });
            }

            console.log('\nAll Live Classes:');
            const liveClasses = await LiveClass.find();
            liveClasses.forEach(c => {
                console.log(`Live Class: ${c.title}`);
                console.log(`  ID: ${c._id}`);
                console.log(`  Course ID: ${c.courseId}`);
                console.log(`  Status: ${c.status}`);
                console.log(`  Scheduled At: ${c.scheduledAt}`);
                console.log('---');
            });

        } catch (err) {
            console.error(err);
        } finally {
            mongoose.disconnect();
        }
    })
    .catch(err => console.error(err));
