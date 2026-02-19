const mongoose = require('mongoose');

const instructorSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    bio: String,
    expertise: String, // e.g., "Web Development", "Data Science"
    image: String, // URL to profile image
    joinedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Instructor', instructorSchema);
