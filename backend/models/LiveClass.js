const mongoose = require('mongoose');

const liveClassSchema = new mongoose.Schema({
    title: { type: String, required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' }, // Link to specific Course
    instructor: { type: String, required: true },
    date: { type: String, required: true }, // Format: YYYY-MM-DD
    time: { type: String, required: true }, // Format: HH:MM AM/PM
    duration: { type: String, default: '1 hour' },
    meetingLink: { type: String, required: true },
    status: {
        type: String,
        enum: ['Scheduled', 'Live', 'Completed', 'Cancelled'],
        default: 'Scheduled'
    },
    description: String,
    thumbnail: String
}, { timestamps: true });

module.exports = mongoose.model('LiveClass', liveClassSchema);
