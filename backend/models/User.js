const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    resetToken: String,
    resetTokenExpiry: Date,
    // Gamification fields
    achievements: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Achievement' }],
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastActivityDate: { type: Date },
    mobile: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: false // Optional initially, set by admin later
    },
    registeredAt: {
        type: Date,
        default: Date.now
    },
    enrolledCourses: [
        {
            course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
            progress: { type: Number, default: 0 },
            completedLectures: [String], // Array of lecture IDs or titles
            certificateStatus: {
                type: String,
                enum: ['Not Started', 'Pending', 'Approved', 'Rejected'],
                default: 'Not Started'
            },
            certificateUrl: String, // URL to the uploaded certificate
            certificateIssuedAt: Date,
            enrollmentType: {
                type: String,
                enum: ['recorded', 'live'],
                default: 'recorded'
            },
            enrolledAt: { type: Date, default: Date.now },
            expiryDate: { type: Date }, // Calculated from course validity
            amountPaid: { type: Number, default: 0 } // Track revenue
        }
    ],
    lastLogin: {
        type: Date,
        default: Date.now
    },
    role: {
        type: String,
        enum: ['student', 'admin'],
        default: 'student'
    },
    activityLog: [
        {
            action: String, // e.g., "Logged In", "Started Course", "Completed Lecture"
            date: { type: Date, default: Date.now },
            details: String
        }
    ]
});

module.exports = mongoose.model('User', userSchema);
