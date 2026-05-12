const express = require('express');
const router = express.Router();
const LiveClass = require('../models/LiveClass');

// Helper for lazy status updates
const updateClassStatus = async (liveClass) => {
    const now = new Date();
    const scheduledTime = new Date(liveClass.scheduledAt);
    const endTime = new Date(scheduledTime.getTime() + (liveClass.duration || 60) * 60000);

    let newStatus = liveClass.status;

    if (liveClass.status === 'Scheduled' && now >= scheduledTime && now < endTime) {
        newStatus = 'Live';
    } else if ((liveClass.status === 'Scheduled' || liveClass.status === 'Live') && now >= endTime) {
        newStatus = 'Completed';
    }

    if (newStatus !== liveClass.status) {
        liveClass.status = newStatus;
        await liveClass.save();
    }
    return liveClass;
};

// GET all live classes
router.get('/', async (req, res) => {
    try {
        const classes = await LiveClass.find().sort({ scheduledAt: 1 });
        
        // Dynamic status updates
        const updatedClasses = await Promise.all(classes.map(c => updateClassStatus(c)));
        
        res.json(updatedClasses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create New Live Class (Admin)
router.post('/', async (req, res) => {
    const { title, instructor, scheduledAt, duration, meetingLink, meetingType, roomName, description, courseId, thumbnail } = req.body;

    if (!title || !instructor || !scheduledAt) {
        return res.status(400).json({ message: 'Title, Instructor, and Time are required' });
    }

    if (meetingType !== 'internal' && !meetingLink) {
        return res.status(400).json({ message: 'Meeting link is required for external sessions' });
    }

    try {
        const newClass = new LiveClass({
            title,
            instructor,
            scheduledAt,
            duration: Number(duration) || 60,
            meetingLink,
            meetingType: meetingType || 'external',
            roomName: roomName || (meetingType === 'internal' ? `NimAcademy_${Math.random().toString(36).substring(2, 10)}` : null),
            description,
            courseId,
            thumbnail,
            status: 'Scheduled'
        });

        await newClass.save();
        res.status(201).json(newClass);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update Live Class (Admin)
router.put('/:id', async (req, res) => {
    try {
        const updatedClass = await LiveClass.findByIdAndUpdate(
            req.params.id,
            { ...req.body },
            { new: true }
        );
        if (!updatedClass) return res.status(404).json({ message: 'Class not found' });
        res.json(updatedClass);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Join Class (Student Attendance)
router.post('/:id/join', async (req, res) => {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: 'User ID is required' });

    try {
        const liveClass = await LiveClass.findById(req.params.id);
        if (!liveClass) return res.status(404).json({ message: 'Class not found' });

        if (!liveClass.attendance.includes(userId)) {
            liveClass.attendance.push(userId);
            await liveClass.save();
        }
        res.json({ message: 'Joined successfully', attendanceCount: liveClass.attendance.length });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE single live class (Admin)
router.delete('/:id', async (req, res) => {
    try {
        const deletedClass = await LiveClass.findByIdAndDelete(req.params.id);
        if (!deletedClass) return res.status(404).json({ message: 'Class not found' });
        res.json({ message: 'Deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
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
