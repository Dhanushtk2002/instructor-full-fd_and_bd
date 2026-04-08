const mongoose = require('mongoose');
const Course = require('./models/Course');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/registernow';

mongoose.connect(mongoURI).then(async () => {
    const courses = await Course.find({ title: 'Quiz Verification Course' });
    console.log('Courses found:', courses.length);
    courses.forEach(c => {
        console.log(`Course: ${c.title} (${c._id})`);
        c.curriculum.forEach((m, mIdx) => {
            console.log(`  Module ${mIdx + 1}: ${m.title}`);
            console.log(`    Quiz Questions: ${m.quiz ? m.quiz.length : 0}`);
            if (m.quiz) {
                m.quiz.forEach((q, qIdx) => {
                    console.log(`      Q${qIdx + 1}: ${q.question}`);
                    console.log(`         Options: ${q.options.join(', ')}`);
                    console.log(`         Correct: ${q.correctAnswer}`);
                });
            }
        });
    });
    mongoose.connection.close();
});
