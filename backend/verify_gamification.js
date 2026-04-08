const mongoose = require('mongoose');
const User = require('./models/User');
const Achievement = require('./models/Achievement');
const axios = require('axios');

const email = "test@example.com"; // User created in previous sessions

async function verifyGamification() {
    try {
        console.log("--- Starting Gamification Verification ---");

        // 1. Initial Check
        let res = await axios.get(`http://localhost:5000/api/gamification/stats/${email}`);
        console.log("Initial Stats:", res.data);

        // 2. Log Activity (Today)
        console.log("\nLogging Login Activity for Today...");
        res = await axios.post('http://localhost:5000/api/gamification/log-activity', {
            email,
            type: 'login'
        });
        console.log("Updated Stats:", res.data);

        if (res.data.currentStreak >= 1) {
            console.log("✅ Streak incremented/maintained correctly.");
        } else {
            console.log("❌ Streak logic failed.");
        }

        // 3. Verify Achievements
        if (res.data.newAchievements && res.data.newAchievements.length > 0) {
            console.log("✅ New Achievements awarded:", res.data.newAchievements.map(a => a.title).join(", "));
        } else {
            // Re-check stats to see if they already have it
            const stats = await axios.get(`http://localhost:5000/api/gamification/stats/${email}`);
            if (stats.data.achievements.length > 0) {
                console.log("✅ User already has achievements:", stats.data.achievements.map(a => a.title).join(", "));
            } else {
                console.log("ℹ️ No achievements awarded yet (needs more streak days).");
            }
        }

    } catch (err) {
        console.error("Verification failed:", err.message);
    }
}

verifyGamification();
