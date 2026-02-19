const mongoose = require('mongoose');
const Course = require('./models/Course');
const mongoURI = 'mongodb://localhost:27017/registernow';

mongoose.connect(mongoURI)
    .then(async () => {
        console.log('Connected to DB:', mongoose.connection.name);
        const count = await Course.countDocuments();
        console.log('Course Count:', count);
        console.log('Collection Name:', Course.collection.name);
        mongoose.connection.close();
    })
    .catch(err => console.error(err));
