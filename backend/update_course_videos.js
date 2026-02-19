const mongoose = require('mongoose');
const Course = require('./models/Course');
require('dotenv').config();

const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/registernow';
        await mongoose.connect(mongoURI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected');
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
};

const updateCourseVideos = async () => {
    await connectDB();

    try {
        const courseTitle = "Advanced Full-Stack Web Development Bootcamp";
        const videoUrl = "https://youtu.be/gdQ5127HcFU";

        // Filter to find ONLY the specific course
        const courses = await Course.find({ title: courseTitle });

        if (!courses || courses.length === 0) {
            console.log(`Course not found: ${courseTitle}`);
            process.exit(1);
        }

        console.log(`Found course: ${courseTitle}. Updating video links...`);

        for (const course of courses) {
            // Update the main video link (if schema supports it, otherwise just lectures)
            if (course.videoLink !== undefined) {
                course.videoLink = videoUrl;
            }

            if (course.curriculum && course.curriculum.length > 0) {
                course.curriculum.forEach(module => {
                    if (module.lectures && module.lectures.length > 0) {
                        module.lectures.forEach(lecture => {
                            // Update ALL lectures to this preview for now, or just specific ones if logic existed
                            // keeping original logic: update if missing, but user wants to CHANGE it.
                            // Let's force update it as per request
                            lecture.videoUrl = videoUrl;
                        });
                    }
                });
                await course.save();
                console.log(`Successfully updated video URLs for ${course.title}`);
            }
        }
        console.log('Successfully updated video URLs for all courses.');

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

updateCourseVideos();
