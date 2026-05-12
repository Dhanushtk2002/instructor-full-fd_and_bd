const express = require('express');
const router = express.Router();
const { createClient } = require('@supabase/supabase-js');
const UserActivity = require('../models/UserActivity');
const Achievement = require('../models/Achievement');

// Initialize Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

let supabase = null;
if (supabaseUrl && supabaseKey) {
    try {
        supabase = createClient(supabaseUrl, supabaseKey);
    } catch (err) {
        console.error('❌ Failed to initialize Supabase client in gamification routes:', err.message);
    }
} else {
    console.warn('⚠️ SUPABASE_URL or SUPABASE_KEY missing. Gamification routes will be limited.');
}

// Helper: Truncate date to day
const truncateDate = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
};

// Log activity and update streak
router.post('/log-activity', async (req, res) => {
    const { email, type, metadata } = req.body;
    
    if (!supabase) {
        return res.status(503).json({ message: 'Gamification service currently unavailable' });
    }

    try {
        const { data: user, error: fetchError } = await supabase
            .from('profiles')
            .select('*')
            .eq('email', email)
            .single();

        if (fetchError || !user) return res.status(404).json({ message: 'User not found' });

        const today = truncateDate(new Date());

        // 1. Log Activity (keeping UserActivity in MongoDB for now)
        try {
            await new UserActivity({
                user: user.id,
                date: today,
                type,
                metadata
            }).save();
        } catch (err) {
            // Duplicate activity for today
        }

        // 2. Calculate Streak
        let streakUpdated = false;
        let currentStreak = user.current_streak || 0;
        let longestStreak = user.longest_streak || 0;
        const lastActivity = user.last_activity_date ? truncateDate(user.last_activity_date) : null;
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (!lastActivity) {
            currentStreak = 1;
            streakUpdated = true;
        } else if (lastActivity.getTime() === yesterday.getTime()) {
            currentStreak += 1;
            streakUpdated = true;
        } else if (lastActivity.getTime() < yesterday.getTime()) {
            currentStreak = 1;
            streakUpdated = true;
        }

        if (streakUpdated) {
            if (currentStreak > longestStreak) {
                longestStreak = currentStreak;
            }
            await supabase
                .from('profiles')
                .update({
                    current_streak: currentStreak,
                    longest_streak: longestStreak,
                    last_activity_date: today.toISOString()
                })
                .eq('id', user.id);
        }

        res.json({
            currentStreak: currentStreak,
            longestStreak: longestStreak,
            newAchievements: [] 
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get user achievements
router.get('/stats/:email', async (req, res) => {
    try {
        const { data: user, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('email', req.params.email)
            .single();

        if (error || !user) return res.status(404).json({ message: 'User not found' });

        res.json({
            currentStreak: user.current_streak,
            longestStreak: user.longest_streak,
            achievements: user.achievements || [],
            lastActivity: user.last_activity_date
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
