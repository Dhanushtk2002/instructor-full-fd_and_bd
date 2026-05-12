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
        console.error('❌ Failed to initialize Supabase client in instructors routes:', err.message);
    }
} else {
    console.warn('⚠️ SUPABASE_URL or SUPABASE_KEY missing. Instructors routes will be disabled.');
}

// GET all instructors
router.get('/', async (req, res) => {
    if (!supabase) {
        return res.status(503).json({ message: 'Instructors service unavailable' });
    }
    try {
        const { data: instructors, error } = await supabase
            .from('instructors')
            .select('*')
            .order('joined_at', { ascending: false });

        if (error) throw error;

        // Map id to _id for frontend compatibility
        const formatted = instructors.map(inst => ({
            ...inst,
            _id: inst.id
        }));

        res.json(formatted);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET single instructor
router.get('/:id', async (req, res) => {
    try {
        const { data: instructor, error } = await supabase
            .from('instructors')
            .select('*')
            .eq('id', req.params.id)
            .single();

        if (error || !instructor) return res.status(404).json({ message: 'Instructor not found' });
        res.json(instructor);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST create instructor
router.post('/', protect, admin, async (req, res) => {
    const { name, email, bio, expertise, image } = req.body;

    try {
        const { data: newInstructor, error } = await supabase
            .from('instructors')
            .insert([{
                name,
                email,
                bio,
                expertise,
                image
            }])
            .select()
            .single();

        if (error) throw error;
        res.status(201).json(newInstructor);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// PUT update instructor
router.put('/:id', protect, admin, async (req, res) => {
    const { name, email, bio, expertise, image } = req.body;
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (bio) updateData.bio = bio;
    if (expertise) updateData.expertise = expertise;
    if (image) updateData.image = image;

    try {
        const { data: updatedInstructor, error } = await supabase
            .from('instructors')
            .update(updateData)
            .eq('id', req.params.id)
            .select()
            .single();

        if (error || !updatedInstructor) return res.status(404).json({ message: 'Instructor not found' });
        res.json(updatedInstructor);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE instructor
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const { error } = await supabase
            .from('instructors')
            .delete()
            .eq('id', req.params.id);

        if (error) return res.status(404).json({ message: 'Instructor not found' });
        res.json({ message: 'Instructor deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
