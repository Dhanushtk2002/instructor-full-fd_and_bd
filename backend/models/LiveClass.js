const mongoose = require('mongoose');

const liveClassSchema = new mongoose.Schema({
    title: { type: String, required: true },
    courseId: { type: String }, // Flexible ID (MongoDB ObjectId or Supabase UUID)
    instructor: { type: String, required: true },
    scheduledAt: { type: Date, required: true }, // Unified date and time
    duration: { type: Number, default: 60 }, // Duration in minutes
    meetingLink: { type: String, required: false }, // Optional if using internal call
    meetingType: { 
        type: String, 
        enum: ['external', 'internal'], 
        default: 'external' 
    },
    roomName: String, // For Jitsi internal calls
    status: {
        type: String,
        enum: ['Scheduled', 'Live', 'Completed', 'Cancelled'],
        default: 'Scheduled'
    },
    attendance: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Track students who joined
    description: String,
    thumbnail: String
}, { timestamps: true });

module.exports = mongoose.model('LiveClass', liveClassSchema);
