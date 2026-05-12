const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    company: { type: String, required: false }, // Optional for general inquiries
    size: { type: String, required: false },    // Optional for general inquiries
    goal: { type: String },
    mobile: { type: String },
    message: { type: String },
    source: { type: String, default: 'Enterprise' }, // Distinguish source
    status: { 
        type: String, 
        enum: ['New', 'Contacted', 'Qualified', 'Lost', 'Converted'],
        default: 'New' 
    },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Lead', leadSchema);
