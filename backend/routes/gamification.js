const express = require('express');
const router = express.Router();
const User = require('../models/User');
const UserActivity = require('../models/UserActivity');
const Achievement = require('../models/Achievement');

// Helper: Truncate date to day
const truncateDate = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
};

// Log activity and update streak
router.post('/log-activity', async (req, res) => {
    const { email, type, metadata } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: 'User not found' });

        const today = truncateDate(new Date());

        // 1. Log Activity (ignore duplicates via index)
        try {
            await new UserActivity({
                user: user._id,
                date: today,
                type,
                metadata
            }).save();
        } catch (err) {
            // Duplicate activity for today, but we still want to check streaks
        }

        // 2. Calculate Streak
        let streakUpdated = false;
        const lastActivity = user.lastActivityDate ? truncateDate(user.lastActivityDate) : null;
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (!lastActivity) {
            user.currentStreak = 1;
            streakUpdated = true;
        } else if (lastActivity.getTime() === yesterday.getTime()) {
            user.currentStreak += 1;
            streakUpdated = true;
        } else if (lastActivity.getTime() < yesterday.getTime()) {
            user.currentStreak = 1;
            streakUpdated = true;
        }
        // If today already has activity logged earlier, streak remains same

        if (streakUpdated) {
            user.lastActivityDate = today;
            if (user.currentStreak > user.longestStreak) {
                user.longestStreak = user.currentStreak;
            }
            await user.save();
        }

        // 3. Check for Achievements
        const earnedAchievements = await checkAchievements(user);

        res.json({
            currentStreak: user.currentStreak,
            longestStreak: user.longestStreak,
            newAchievements: earnedAchievements
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get user achievements
router.get('/stats/:email', async (req, res) => {
    try {
        const user = await User.findOne({ email: req.params.email }).populate('achievements');
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.json({
            currentStreak: user.currentStreak,
            longestStreak: user.longestStreak,
            achievements: user.achievements,
            lastActivity: user.lastActivityDate
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Internal helper to award badges
async function checkAchievements(user) {
    const allAchievements = await Achievement.find({});
    const newEarned = [];

    for (const ach of allAchievements) {
        if (user.achievements.includes(ach._id)) continue;

        let earned = false;
        if (ach.requirement.type === 'streak_days' && user.currentStreak >= ach.requirement.value) {
            earned = true;
        }
        // Add more requirement checks here (e.g., total course completion)

        if (earned) {
            user.achievements.push(ach._id);
            newEarned.push(ach);
        }
    }

    if (newEarned.length > 0) {
        await user.save();
    }
    return newEarned;
}

module.exports = router;
