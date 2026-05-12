const mongoose = require('mongoose');
const LiveClass = require('../models/LiveClass');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/registernow';

mongoose.connect(mongoURI)
    .then(async () => {
        console.log('Connected to DB');

        try {
            const wrongCourseId = '6125a92a-1617-4959-9c90-b53a82e4b3c1';
            const rightCourseId = '699298bfe70115a82cdc8873';

            const result = await LiveClass.updateMany(
                { courseId: wrongCourseId },
                { courseId: rightCourseId }
            );

            console.log(`Updated ${result.modifiedCount} live classes from ${wrongCourseId} to ${rightCourseId}`);

        } catch (err) {
            console.error(err);
        } finally {
            mongoose.disconnect();
        }
    })
    .catch(err => console.error(err));
