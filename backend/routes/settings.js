const express = require('express');
const router = express.Router();
const Setting = require('../models/Setting');
const { protect, admin } = require('../middleware/auth');

// Get system announcement
router.get('/announcement', async (req, res) => {
    try {
        const setting = await Setting.findOne({ key: 'systemAnnouncement' });
        res.json({ message: setting ? setting.value : '' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update system announcement
router.put('/announcement', protect, admin, async (req, res) => {
    try {
        const { message } = req.body;
        const setting = await Setting.findOneAndUpdate(
            { key: 'systemAnnouncement' },
            { value: message, updatedAt: Date.now() },
            { new: true, upsert: true }
        );
        res.json({ message: setting.value });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get Hero Image
router.get('/hero-image', async (req, res) => {
    try {
        const setting = await Setting.findOne({ key: 'heroImage' });
        res.json({ url: setting ? setting.value : '' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update Hero Image
router.put('/hero-image', protect, admin, async (req, res) => {
    try {
        const { url } = req.body;
        const setting = await Setting.findOneAndUpdate(
            { key: 'heroImage' },
            { value: url, updatedAt: Date.now() },
            { new: true, upsert: true }
        );
        res.json({ url: setting.value });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
