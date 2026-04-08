const mongoose = require('mongoose');
const Course = require('./models/Course');
const mongoURI = 'mongodb://localhost:27017/registernow';

mongoose.connect(mongoURI)
    .then(async () => {
        console.log('Connected to DB');
        const courses = await Course.find({}, 'title _id');
        console.log('Courses found:', courses.length);
        courses.forEach(c => {
            console.log(`- ${c.title} (ID: ${c._id})`);
        });
        mongoose.connection.close();
    })
    .catch(err => console.error(err));
