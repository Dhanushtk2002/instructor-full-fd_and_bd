const mongoose = require('mongoose');
const Course = require('./models/Course');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/registernow';

mongoose.connect(mongoURI)
    .then(() => console.log('MongoDB Connected for Seeding'))
    .catch(err => console.error(err));

const courseData = [
    {
        title: "Advanced Full-Stack Web Development Bootcamp",
        subtitle: "Master React, Node.js, and Modern Web Architecture from scratch to deployment.",
        instructor: "Dr. Sarah Mitchell",
        rating: 4.9,
        reviews: 1240,
        students: 15420,
        lastUpdated: "February 2026",
        price: "$99.99",
        originalPrice: "$199.99",
        language: "English",
        duration: "42h 30m",
        lecturesCount: 165,
        level: "All Levels",
        description: `
      <p class="mb-4">Become a full-stack web developer with just one course. HTML, CSS, Javascript, Node, React, MongoDB, Web3 and DApps, build real projects.</p>
      <p class="mb-4">This is the most comprehensive, up-to-date web development course on the internet. Whether you want to change career paths, expand your current set of skills, start your own entrepreneurial business, become a consultant, or just want to learn, this is the course for you!</p>
    `,
        whatYouWillLearn: [
            "Master HTML5, CSS3, JS, React, Node",
            "Build 15+ Real World Projects",
            "Understand RESTful APIs",
            "Deploy apps to production",
            "Database design with MongoDB",
            "Authentication & Security"
        ],
        curriculum: [
            {
                title: "Introduction to Web Development",
                duration: "1h 15m",
                lectures: [
                    { title: "Course Introduction", time: "05:20", type: "video", free: true },
                    { title: "How the Web Works", time: "12:15", type: "video", free: true },
                    { title: "Setting up your Environment", time: "08:45", type: "video", free: false }
                ]
            },
            {
                title: "HTML5 & CSS3 Fundamentals",
                duration: "4h 30m",
                lectures: [
                    { title: "HTML Basics", time: "15:20", type: "video", free: false },
                    { title: "CSS Selectors and Properties", time: "22:10", type: "video", free: false },
                    { title: "Box Model & Layouts", time: "18:30", type: "video", free: false },
                    { title: "Building a Portfolio Website", time: "45:00", type: "project", free: false }
                ]
            },
            {
                title: "Javascript: The Hard Parts",
                duration: "6h 45m",
                lectures: [
                    { title: "Execution Context & Call Stack", time: "25:00", type: "video", free: false },
                    { title: "Callbacks & Higher Order Functions", time: "30:15", type: "video", free: false },
                    { title: "Closure", time: "28:40", type: "video", free: false },
                    { title: "Asynchronous Javascript", time: "35:20", type: "video", free: false }
                ]
            },
            {
                title: "React.js Framework",
                duration: "8h 20m",
                lectures: [
                    { title: "Introduction to React", time: "15:00", type: "video", free: false },
                    { title: "Components and Props", time: "20:10", type: "video", free: false },
                    { title: "State and Lifecycle", time: "25:30", type: "video", free: false },
                    { title: "Hooks: useState & useEffect", time: "30:45", type: "video", free: false }
                ]
            }
        ]
    },
    {
        title: "UI/UX Design Masterclass",
        subtitle: "Learn to design beautiful interfaces and user experiences.",
        instructor: "Jessica Lee",
        rating: 4.8,
        reviews: 850,
        students: 12000,
        lastUpdated: "January 2026",
        price: "$89.99",
        originalPrice: "$179.99",
        language: "English",
        duration: "28h 15m",
        lecturesCount: 120,
        level: "Beginner",
        description: "<p>Master the art of UI/UX design.</p>",
        whatYouWillLearn: ["Figma Mastery", "User Research", "Prototyping"],
        curriculum: []
    },
    {
        title: "Data Science with Python",
        subtitle: "Complete Data Science Bootcamp: Pandas, NumPy, Seaborn, Matplotlib, Machine Learning.",
        instructor: "David Chen",
        rating: 4.7,
        reviews: 2100,
        students: 18500,
        lastUpdated: "March 2026",
        price: "$109.99",
        originalPrice: "$199.99",
        language: "English",
        duration: "55h 00m",
        lecturesCount: 200,
        level: "Intermediate",
        description: "<p>Become a Data Scientist.</p>",
        whatYouWillLearn: ["Python", "Machine Learning", "Data Visualization"],
        curriculum: []
    },
    {
        title: "Cybersecurity Essentials",
        subtitle: "Learn the basics of ethical hacking and network security.",
        instructor: "Mark Roberts",
        rating: 4.9,
        reviews: 540,
        students: 6000,
        lastUpdated: "December 2025",
        price: "$94.99",
        originalPrice: "$189.99",
        language: "English",
        duration: "32h 45m",
        lecturesCount: 140,
        level: "All Levels",
        description: "<p>Secure systems and networks.</p>",
        whatYouWillLearn: ["Network Security", "Ethical Hacking", "Cryptography"],
        curriculum: []
    }
];

const seedDB = async () => {
    try {
        await Course.deleteMany({});
        await Course.insertMany(courseData);
        console.log('Database Seeded Successfully');
    } catch (err) {
        console.error(err);
    } finally {
        mongoose.connection.close();
    }
};

seedDB();
