const mongoose = require('mongoose');

const userActivitySchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true }, // Truncated to YYYY-MM-DD
    type: {
        type: String,
        enum: ['login', 'lecture_complete', 'quiz_complete'],
        required: true
    },
    metadata: {
        courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
        lectureTitle: String,
        quizScore: Number
    }
}, { timestamps: true });

// Ensure unique activity per user per day per type
userActivitySchema.index({ user: 1, date: 1, type: 1 }, { unique: true });

module.exports = mongoose.model('UserActivity', userActivitySchema);
