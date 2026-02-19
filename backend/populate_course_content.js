const mongoose = require('mongoose');
const Course = require('./models/Course');
require('dotenv').config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected');
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
};

const coursesData = [
    {
        title: "UI/UX Design Masterclass",
        curriculum: [
            {
                title: "Introduction to UI/UX",
                duration: "1h 30m",
                lectures: [
                    { title: "What is UI vs UX?", time: "15:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" },
                    { title: "Design Thinking Process", time: "20:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" },
                    { title: "Tools of the Trade (Figma, Sketch)", time: "15:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" }
                ]
            },
            {
                title: "User Research & Personas",
                duration: "2h 15m",
                lectures: [
                    { title: "Conducting User Interviews", time: "25:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" },
                    { title: "Creating User Personas", time: "20:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" },
                    { title: "Empathy Maps", time: "15:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" }
                ]
            },
            {
                title: "Wireframing & Prototyping",
                duration: "3h 00m",
                lectures: [
                    { title: "Low-Fidelity Wireframes", time: "30:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" },
                    { title: "High-Fidelity Mockups", time: "45:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" },
                    { title: "Interactive Prototyping in Figma", time: "40:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" }
                ]
            }
        ]
    },
    {
        title: "Data Science with Python",
        curriculum: [
            {
                title: "Python for Data Science",
                duration: "2h 00m",
                lectures: [
                    { title: "Python Basics Refresher", time: "20:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" },
                    { title: "NumPy & Pandas Essentials", time: "40:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" },
                    { title: "Data Visualization with Matplotlib", time: "30:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" }
                ]
            },
            {
                title: "Exploratory Data Analysis",
                duration: "2h 30m",
                lectures: [
                    { title: "Data Cleaning Techniques", time: "35:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" },
                    { title: "Statistical Analysis", time: "40:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" },
                    { title: "Feature Engineering", time: "30:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" }
                ]
            },
            {
                title: "Machine Learning Basics",
                duration: "3h 30m",
                lectures: [
                    { title: "Supervised vs Unsupervised Learning", time: "25:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" },
                    { title: "Linear Regression Model", time: "45:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" },
                    { title: "K-Means Clustering", time: "40:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" }
                ]
            }
        ]
    },
    {
        title: "Cybersecurity Essentials",
        curriculum: [
            {
                title: "Introduction to Cybersecurity",
                duration: "1h 45m",
                lectures: [
                    { title: "The CIA Triad", time: "20:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" },
                    { title: "Common Cyber Threats", time: "30:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" },
                    { title: "Security Terminology", time: "25:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" }
                ]
            },
            {
                title: "Network Security",
                duration: "2h 30m",
                lectures: [
                    { title: "OSI Model & TCP/IP", time: "35:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" },
                    { title: "Firewalls & VPNs", time: "30:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" },
                    { title: "Intrusion Detection Systems", time: "30:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" }
                ]
            },
            {
                title: "Ethical Hacking Basics",
                duration: "3h 00m",
                lectures: [
                    { title: "Penetration Testing Phases", time: "30:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" },
                    { title: "Reconnaissance Tools", time: "40:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" },
                    { title: "Social Engineering", time: "30:00", type: "video", free: false, videoUrl: "https://www.youtube.com/watch?v=YZkyL-f-YXY" }
                ]
            }
        ]
    }
];

const populateContent = async () => {
    await connectDB();

    for (const data of coursesData) {
        try {
            const course = await Course.findOne({ title: data.title });
            if (course) {
                console.log(`Updating content for: ${course.title}`);
                course.curriculum = data.curriculum;
                course.lecturesCount = data.curriculum.reduce((acc, module) => acc + module.lectures.length, 0);
                await course.save();
                console.log(`Successfully updated ${course.title}`);
            } else {
                console.log(`Course not found: ${data.title} - Use Add Course in UI to create it first.`);
                // Optional: Create it if it doesn't exist? Use default values.
                // For now, assuming they exist or we just log. 
                // Let's create if not exists for better UX
                console.log(`Creating new course: ${data.title}`);
                const newCourse = new Course({
                    title: data.title,
                    subtitle: "Comprehensive guide to mastering this skill.",
                    instructor: "Expert Instructor",
                    price: "$89.99",
                    originalPrice: "$149.99",
                    rating: 4.8,
                    students: 0,
                    level: "Intermediate",
                    language: "English",
                    duration: "20h",
                    description: "<p>Learn from the best.</p>",
                    curriculum: data.curriculum,
                    lecturesCount: data.curriculum.reduce((acc, module) => acc + module.lectures.length, 0),
                    videoLink: "https://www.youtube.com/watch?v=YZkyL-f-YXY"
                });
                await newCourse.save();
                console.log(`Created ${data.title}`);
            }
        } catch (err) {
            console.error(`Error updating ${data.title}:`, err.message);
        }
    }

    console.log('Content population complete.');
    process.exit(0);
};

populateContent();
