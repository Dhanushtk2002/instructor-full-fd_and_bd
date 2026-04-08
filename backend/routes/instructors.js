const express = require('express');
const router = express.Router();
const Instructor = require('../models/Instructor');
const { protect, admin } = require('../middleware/auth');

// GET all instructors
router.get('/', async (req, res) => {
    try {
        const instructors = await Instructor.find().sort({ joinedAt: -1 });
        res.json(instructors);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET single instructor
router.get('/:id', async (req, res) => {
    try {
        const instructor = await Instructor.findById(req.params.id);
        if (!instructor) return res.status(404).json({ message: 'Instructor not found' });
        res.json(instructor);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST create instructor
router.post('/', protect, admin, async (req, res) => {
    const instructor = new Instructor({
        name: req.body.name,
        email: req.body.email,
        bio: req.body.bio,
        expertise: req.body.expertise,
        image: req.body.image
    });

    try {
        const newInstructor = await instructor.save();
        res.status(201).json(newInstructor);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// PUT update instructor
router.put('/:id', protect, admin, async (req, res) => {
    try {
        const instructor = await Instructor.findById(req.params.id);
        if (!instructor) return res.status(404).json({ message: 'Instructor not found' });

        if (req.body.name) instructor.name = req.body.name;
        if (req.body.email) instructor.email = req.body.email;
        if (req.body.bio) instructor.bio = req.body.bio;
        if (req.body.expertise) instructor.expertise = req.body.expertise;
        if (req.body.image) instructor.image = req.body.image;

        const updatedInstructor = await instructor.save();
        res.json(updatedInstructor);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE instructor
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const instructor = await Instructor.findById(req.params.id);
        if (!instructor) return res.status(404).json({ message: 'Instructor not found' });

        await instructor.deleteOne();
        res.json({ message: 'Instructor deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
