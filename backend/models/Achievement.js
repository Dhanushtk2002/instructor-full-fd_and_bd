const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    icon: { type: String, required: true }, // lucide-react icon name
    points: { type: Number, default: 0 },
    category: { type: String, enum: ['streak', 'completion', 'quiz', 'contribution'], required: true },
    requirement: {
        type: { type: String }, // e.g., 'streak_days', 'courses_completed'
        value: { type: Number }
    }
});

module.exports = mongoose.model('Achievement', achievementSchema);
