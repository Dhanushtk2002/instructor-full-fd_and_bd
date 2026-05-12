const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    assignedTo: {
        type: String, // Storing Supabase Profile ID (string)
        required: true
    },
    courseId: {
        type: String, // Optional: Link to a specific course
        default: null
    },
    dueDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['Pending', 'Submitted', 'Completed', 'Rejected'],
        default: 'Pending'
    },
    submissionUrl: {
        type: String,
        default: null
    },
    githubLink: {
        type: String,
        default: null
    },
    submittedAt: {
        type: Date,
        default: null
    },
    feedback: {
        type: String,
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Task', taskSchema);
