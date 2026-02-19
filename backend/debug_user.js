const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/registernow';

mongoose.connect(mongoURI)
    .then(async () => {
        console.log('Connected to DB');

        try {
            // Find the user Suriya (fuzzy match)
            const users = await User.find({ fullName: { $regex: 'suriya', $options: 'i' } }).populate('enrolledCourses.course');

            console.log(`Found ${users.length} users matching 'suriya'`);

            users.forEach(u => {
                console.log(`User: ${u.fullName} (${u._id})`);
                console.log('Enrolled Courses Raw:', JSON.stringify(u.enrolledCourses, null, 2));

                u.enrolledCourses.forEach((e, i) => {
                    console.log(`  Enrollment ${i}:`);
                    console.log(`    Course ID/Obj:`, e.course);
                    if (e.course && e.course.title) {
                        console.log(`    Resolved Title: ${e.course.title}`);
                        console.log(`    Modules Count: ${e.course.curriculum ? e.course.curriculum.length : 0}`);
                    } else {
                        console.log(`    FAILED TO RESOLVE COURSE. Is it null? ${e.course === null}`);
                    }
                });
            });

        } catch (err) {
            console.error(err);
        } finally {
            mongoose.disconnect();
        }
    })
    .catch(err => console.error(err));
