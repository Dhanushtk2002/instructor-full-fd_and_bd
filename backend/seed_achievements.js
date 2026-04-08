const mongoose = require('mongoose');
const Achievement = require('./models/Achievement');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/registernow';

const achievementData = [
    {
        title: "First Step",
        description: "Complete your first day of learning.",
        icon: "Play",
        points: 10,
        category: "streak",
        requirement: { type: "streak_days", value: 1 }
    },
    {
        title: "3-Day Consistency",
        description: "Maintain a study streak for 3 consecutive days.",
        icon: "Award",
        points: 50,
        category: "streak",
        requirement: { type: "streak_days", value: 3 }
    },
    {
        title: "Week Warrior",
        description: "Maintain a study streak for 7 consecutive days.",
        icon: "Shield",
        points: 200,
        category: "streak",
        requirement: { type: "streak_days", value: 7 }
    }
];

const seedAchievements = async () => {
    try {
        await mongoose.connect(mongoURI);
        await Achievement.deleteMany({ category: 'streak' });
        await Achievement.insertMany(achievementData);
        console.log('Achievements Seeded Successfully');
    } catch (err) {
        console.error(err);
    } finally {
        mongoose.connection.close();
    }
};

seedAchievements();
