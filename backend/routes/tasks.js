const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { protect, admin } = require('../middleware/auth');

// @route   GET /api/tasks/admin
// @desc    Get all tasks for admin
// @access  Private/Admin
router.get('/admin', protect, admin, async (req, res) => {
    try {
        const tasks = await Task.find().sort({ createdAt: -1 });
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   GET /api/tasks/student/:userId
// @desc    Get tasks assigned to a specific student
// @access  Private
router.get('/student/:userId', protect, async (req, res) => {
    try {
        const tasks = await Task.find({ assignedTo: req.params.userId }).sort({ createdAt: -1 });
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   POST /api/tasks
// @desc    Create a new task (Admin)
// @access  Private/Admin
router.post('/', protect, admin, async (req, res) => {
    const { title, description, assignedTo, courseId, dueDate } = req.body;
    try {
        const task = new Task({
            title,
            description,
            assignedTo,
            courseId,
            dueDate
        });
        const newTask = await task.save();
        res.status(201).json(newTask);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// @route   PUT /api/tasks/:id
// @desc    Update task details (Admin)
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
    try {
        const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedTask);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// @route   POST /api/tasks/:id/submit
// @desc    Submit task (Student)
// @access  Private
router.post('/:id/submit', protect, async (req, res) => {
    const { submissionUrl, githubLink } = req.body;
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        if (submissionUrl !== undefined) task.submissionUrl = submissionUrl;
        if (githubLink !== undefined) task.githubLink = githubLink;
        
        task.status = 'Submitted';
        task.submittedAt = Date.now();
        
        const updatedTask = await task.save();
        res.json(updatedTask);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// @route   PUT /api/tasks/:id/grade
// @desc    Grade/Feedback on task (Admin)
// @access  Private/Admin
router.put('/:id/grade', protect, admin, async (req, res) => {
    const { status, feedback } = req.body;
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        task.status = status;
        task.feedback = feedback;
        
        const updatedTask = await task.save();
        res.json(updatedTask);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete task (Admin)
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        await Task.findByIdAndDelete(req.params.id);
        res.json({ message: 'Task deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
