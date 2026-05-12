const express = require('express');
const router = express.Router();
const { createClient } = require('@supabase/supabase-js');
const { protect, admin } = require('../middleware/auth');

// Initialize Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

let supabase = null;
if (supabaseUrl && supabaseKey) {
    try {
        supabase = createClient(supabaseUrl, supabaseKey);
    } catch (err) {
        console.error('❌ Failed to initialize Supabase client in certificates routes:', err.message);
    }
} else {
    console.warn('⚠️ SUPABASE_URL or SUPABASE_KEY missing. Certificates routes will be disabled.');
}

// POST /api/certificates/issue
// Body: { userId, courseId, certificateUrl }
router.post('/issue', protect, admin, async (req, res) => {
    if (!supabase) {
        return res.status(503).json({ message: 'Certificates service currently unavailable' });
    }
    const { userId, courseId, certificateUrl } = req.body;

    if (!userId || !courseId || !certificateUrl) {
        return res.status(400).json({ message: 'Missing required fields' });
    }

    try {
        const { data: user, error: fetchError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();

        if (fetchError || !user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const enrolledCourses = user.enrolled_courses || [];

        // Find the specific enrollment
        const enrollmentIndex = enrolledCourses.findIndex(
            e => e.course && e.course.toString() === courseId
        );

        if (enrollmentIndex === -1) {
            return res.status(404).json({ message: 'User is not enrolled in this course' });
        }

        // Update the enrollment
        enrolledCourses[enrollmentIndex].certificateUrl = certificateUrl;
        enrolledCourses[enrollmentIndex].certificateStatus = 'Approved';
        enrolledCourses[enrollmentIndex].certificateIssuedAt = new Date().toISOString();

        // Update activity log
        const activityLog = user.activity_log || [];
        activityLog.push({
            action: 'Certificate Issued',
            details: `Certificate issued for course ID: ${courseId}`,
            date: new Date().toISOString()
        });

        // Save back to Supabase
        const { error: updateError } = await supabase
            .from('profiles')
            .update({
                enrolled_courses: enrolledCourses,
                activity_log: activityLog
            })
            .eq('id', userId);

        if (updateError) throw updateError;

        res.status(200).json({
            message: 'Certificate issued successfully',
            enrollment: enrolledCourses[enrollmentIndex]
        });

    } catch (error) {
        console.error('Error issuing certificate:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
