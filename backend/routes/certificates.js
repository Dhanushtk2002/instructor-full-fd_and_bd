const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, admin } = require('../middleware/auth');

// POST /api/certificates/issue
// Body: { userId, courseId, certificateUrl }
router.post('/issue', protect, admin, async (req, res) => {
    const { userId, courseId, certificateUrl } = req.body;

    if (!userId || !courseId || !certificateUrl) {
        return res.status(400).json({ message: 'Missing required fields' });
    }

    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Find the specific enrollment
        const enrollmentIndex = user.enrolledCourses.findIndex(
            e => e.course.toString() === courseId || (e.course._id && e.course._id.toString() === courseId)
        );

        if (enrollmentIndex === -1) {
            return res.status(404).json({ message: 'User is not enrolled in this course' });
        }

        // Update the enrollment
        user.enrolledCourses[enrollmentIndex].certificateUrl = certificateUrl;
        user.enrolledCourses[enrollmentIndex].certificateStatus = 'Approved';
        user.enrolledCourses[enrollmentIndex].certificateIssuedAt = new Date();

        // Add to activity log
        user.activityLog.push({
            action: 'Certificate Issued',
            details: `Certificate issued for course ID: ${courseId}`
        });

        await user.save();

        res.status(200).json({
            message: 'Certificate issued successfully',
            enrollment: user.enrolledCourses[enrollmentIndex]
        });

    } catch (error) {
        console.error('Error issuing certificate:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
