const mongoose = require('mongoose');

const lectureSchema = new mongoose.Schema({
    title: String,
    time: String,
    type: { type: String, enum: ['video', 'project', 'quiz'], default: 'video' },
    free: { type: Boolean, default: false },
    videoUrl: String // Url for the specific lecture video
});

const moduleSchema = new mongoose.Schema({
    title: String,
    duration: String,
    lectures: [lectureSchema],
    quiz: [{
        question: String,
        options: [String],
        correctAnswer: Number // Index of the correct option
    }]
});

const courseSchema = new mongoose.Schema({
    title: { type: String, required: true },
    subtitle: String,
    instructor: String,
    instructorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Instructor' }, // Link to Instructor model
    instructorImage: String, // Cache the image URL for easy access
    rating: Number,
    reviews: Number,
    students: Number,
    lastUpdated: String,
    price: String,
    livePrice: String, // Separate price for Live Classes
    originalPrice: String,
    language: String,
    duration: String,
    videoLink: String, // Create field for video URL (User Request)
    lecturesCount: Number,
    level: String,
    thumbnail: String, // Course Image
    category: {
        type: String,
        enum: ['Full Stack Development', 'Data & Analysis', 'Design And Branding', 'Cloud And Digital', 'Other'],
        default: 'Other'
    },
    description: String,
    whatYouWillLearn: [String],
    curriculum: [moduleSchema],
    status: {
        type: String,
        enum: ['Draft', 'Published', 'Archived'],
        default: 'Draft'
    },
    validity: {
        type: Number, // Validity in days
        default: 365 // Default to 1 year
    }
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
