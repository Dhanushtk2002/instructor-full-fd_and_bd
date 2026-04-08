const mongoose = require('mongoose');
const Course = require('./models/Course');
const User = require('./models/User');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/registernow';

const verifyQuiz = async () => {
    try {
        await mongoose.connect(mongoURI);
        console.log('Connected to DB');

        // 1. Create Test Course
        const testCourse = new Course({
            title: "Quiz Verification Course",
            subtitle: "A course to verify module quiz functionality",
            price: "FREE",
            instructor: "Test Instructor",
            level: "Beginner",
            curriculum: [
                {
                    title: "Module 1: Getting Started",
                    duration: "10m",
                    lectures: [
                        { title: "Verification Lecture", time: "05:00", type: "video", free: true }
                    ],
                    quiz: [
                        {
                            question: "Is this quiz functional?",
                            options: ["Yes", "No", "Maybe", "Not sure"],
                            correctAnswer: 0
                        },
                        {
                            question: "What is the capital of France?",
                            options: ["Berlin", "London", "Paris", "Madrid"],
                            correctAnswer: 2
                        }
                    ]
                }
            ]
        });

        const savedCourse = await testCourse.save();
        console.log('Test Course Created:', savedCourse._id);

        // 2. Find a user to enroll
        const user = await User.findOne({});
        if (!user) {
            console.log('No user found to enroll');
            return;
        }

        console.log(`Enrolling user: ${user.fullName} (${user.email})`);

        // 3. Enroll and Mark Lecture Complete
        if (!user.enrolledCourses) user.enrolledCourses = [];

        // Remove existing enrollment if any
        user.enrolledCourses = user.enrolledCourses.filter(e => e.course?.toString() !== savedCourse._id.toString());

        user.enrolledCourses.push({
            course: savedCourse._id,
            progress: 100,
            completedLectures: ["Verification Lecture"],
            enrolledAt: new Date()
        });

        await user.save();
        console.log('User enrolled and progress updated');

        console.log('\x1b[32m%s\x1b[0m', 'Verification data seeded successfully!');
        console.log('Course ID:', savedCourse._id);
        console.log('User Email:', user.email);

    } catch (err) {
        console.error(err);
    } finally {
        mongoose.connection.close();
    }
};

verifyQuiz();
