const express = require('express');
const router = express.Router();
const LiveClass = require('../models/LiveClass');

// GET all live classes
router.get('/', async (req, res) => {
    try {
        const classes = await LiveClass.find().sort({ date: 1, time: 1 });
        res.json(classes);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create New Live Class (Admin)
router.post('/', async (req, res) => {
    const { title, instructor, date, time, meetingLink, description, courseId } = req.body;

    if (!title || !instructor || !date || !time || !meetingLink) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    try {
        const newClass = new LiveClass({
            title,
            instructor,
            date,
            time,
            meetingLink,
            description,
            courseId // Optional: Link to a course
        });

        await newClass.save();
        res.status(201).json(newClass);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE all live classes (Admin/Dev Utility)
router.delete('/', async (req, res) => {
    try {
        const result = await LiveClass.deleteMany({});
        res.json({ message: `Deleted ${result.deletedCount} live classes` });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
