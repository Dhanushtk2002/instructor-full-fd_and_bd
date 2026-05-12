const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const Course = require('./models/Course');
const User = require('./models/User');
const axios = require('axios');
const nodemailer = require('nodemailer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { protect, admin } = require('./middleware/auth');
const { uploadFile, uploadVideo } = require('./utils/supabaseStorage');
const { createClient } = require('@supabase/supabase-js');
const Lead = require('./models/Lead');

// Supabase Initialization
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

let supabase = null;
if (supabaseUrl && supabaseKey) {
    try {
        supabase = createClient(supabaseUrl, supabaseKey);
        console.log('✅ Supabase client initialized successfully.');
    } catch (err) {
        console.error('❌ Failed to initialize Supabase client:', err.message);
    }
} else {
    console.warn('⚠️ SUPABASE_URL or SUPABASE_KEY missing. Supabase integration will be disabled.');
}

// Helper to populate course details for enrolled courses
const populateEnrolledCourses = async (enrolledCourses) => {
    if (!enrolledCourses || !Array.isArray(enrolledCourses) || enrolledCourses.length === 0) return [];
    
    if (!supabase) {
        console.error('❌ Population failed: Supabase client not initialized.');
        return enrolledCourses;
    }

    try {
        // Extract unique course IDs
        const courseIds = [...new Set(enrolledCourses.map(e => e.course).filter(id => !!id))];
        if (courseIds.length === 0) return enrolledCourses;

        // Fetch course details from Supabase
        const { data: courses, error } = await supabase
            .from('courses')
            .select('*')
            .in('id', courseIds);

        if (error) {
            console.error('Error fetching course details for population:', error);
            return enrolledCourses;
        }

        // Create a lookup map
        const courseMap = {};
        courses.forEach(c => {
            courseMap[c.id] = {
                ...c,
                _id: c.id, 
                originalPrice: c.original_price || c.price,
                livePrice: c.live_price || c.price,
                videoLink: c.video_link,
                planType: c.plan_type || 'Individual',
                whatYouWillLearn: c.what_you_will_learn || [],
                lastUpdated: c.last_updated
            };
        });

        // Merge course data back into enrollments
        return enrolledCourses.map(e => ({
            ...e,
            course: courseMap[e.course] || e.course // Fallback to ID if not found
        }));
    } catch (err) {
        console.error('Population error:', err);
        return enrolledCourses;
    }
};

const FAST2SMS_API_KEY = process.env.FAST2SMS_API_KEY || "";

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.get('/', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">

        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Student Portal API</title>
        <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Segoe UI', sans-serif; background: #0f172a; color: #e2e8f0; min-height: 100vh; padding: 40px 20px; }
            .container { max-width: 900px; margin: 0 auto; }
            .header { text-align: center; margin-bottom: 40px; }
            .logo { font-size: 48px; margin-bottom: 10px; }
            h1 { font-size: 2rem; color: #7c3aed; margin-bottom: 8px; }
            .subtitle { color: #94a3b8; font-size: 0.95rem; }
            .status-badge { display: inline-flex; align-items: center; gap: 8px; background: #052e16; color: #4ade80; border: 1px solid #16a34a; border-radius: 999px; padding: 6px 16px; font-size: 0.85rem; font-weight: 600; margin-top: 12px; }
            .dot { width: 8px; height: 8px; background: #4ade80; border-radius: 50%; animation: pulse 2s infinite; }
            @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
            .card { background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 20px; }
            .card h2 { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin-bottom: 16px; }
            .endpoint { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; font-size: 0.85rem; }
            .method { padding: 2px 8px; border-radius: 4px; font-size: 0.7rem; font-weight: 700; min-width: 45px; text-align: center; }
            .get { background: #1e3a5f; color: #60a5fa; }
            .post { background: #14532d; color: #4ade80; }
            .put { background: #451a03; color: #fb923c; }
            .delete { background: #450a0a; color: #f87171; }
            .path { color: #cbd5e1; font-family: monospace; }
            .info-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
            .info-item { background: #1e293b; border: 1px solid #334155; border-radius: 10px; padding: 16px; text-align: center; }
            .info-item .value { font-size: 1.4rem; font-weight: 700; color: #7c3aed; }
            .info-item .label { font-size: 0.75rem; color: #64748b; margin-top: 4px; }
            .footer { text-align: center; color: #475569; font-size: 0.8rem; margin-top: 30px; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="logo">🎓</div>
                <h1>Student Portal — Backend API</h1>
                <p class="subtitle">Nim Academy | Admin Dashboard API Server</p>
                <div class="status-badge"><div class="dot"></div> All Systems Operational</div>
            </div>

            <div class="info-grid" style="margin-bottom:30px;">
                <div class="info-item"><div class="value">v1.0</div><div class="label">API Version</div></div>
                <div class="info-item"><div class="value">5000</div><div class="label">Port</div></div>
                <div class="info-item"><div class="value">Atlas</div><div class="label">Database</div></div>
            </div>

            <div class="grid">
                <div class="card">
                    <h2>🔐 Auth Routes</h2>
                    <div class="endpoint"><span class="method post">POST</span><span class="path">/api/register</span></div>
                    <div class="endpoint"><span class="method post">POST</span><span class="path">/api/login</span></div>
                    <div class="endpoint"><span class="method post">POST</span><span class="path">/api/forgot-password</span></div>
                    <div class="endpoint"><span class="method post">POST</span><span class="path">/api/send-phone-otp</span></div>
                    <div class="endpoint"><span class="method post">POST</span><span class="path">/api/contact</span></div>
                    <div class="endpoint"><span class="method post">POST</span><span class="path">/api/leads</span></div>
                </div>
                <div class="card">
                    <h2>📚 Course Routes</h2>
                    <div class="endpoint"><span class="method get">GET</span><span class="path">/api/courses</span></div>
                    <div class="endpoint"><span class="method post">POST</span><span class="path">/api/courses</span></div>
                    <div class="endpoint"><span class="method put">PUT</span><span class="path">/api/courses/:id</span></div>
                    <div class="endpoint"><span class="method get">GET</span><span class="path">/api/courses/:id</span></div>
                </div>
                <div class="card">
                    <h2>👥 User Routes</h2>
                    <div class="endpoint"><span class="method get">GET</span><span class="path">/api/users</span></div>
                    <div class="endpoint"><span class="method get">GET</span><span class="path">/api/users/:id</span></div>
                    <div class="endpoint"><span class="method put">PUT</span><span class="path">/api/users/:id</span></div>
                    <div class="endpoint"><span class="method delete">DEL</span><span class="path">/api/users/:id</span></div>
                </div>
                <div class="card">
                    <h2>🎓 Enrollment & Progress</h2>
                    <div class="endpoint"><span class="method post">POST</span><span class="path">/api/enroll</span></div>
                    <div class="endpoint"><span class="method post">POST</span><span class="path">/api/unenroll</span></div>
                    <div class="endpoint"><span class="method post">POST</span><span class="path">/api/progress</span></div>
                    <div class="endpoint"><span class="method post">POST</span><span class="path">/api/certificate/request</span></div>
                </div>
                <div class="card">
                    <h2>⚙️ Admin Routes</h2>
                    <div class="endpoint"><span class="method get">GET</span><span class="path">/api/settings</span></div>
                    <div class="endpoint"><span class="method get">GET</span><span class="path">/api/instructors</span></div>
                    <div class="endpoint"><span class="method get">GET</span><span class="path">/api/coupons</span></div>
                    <div class="endpoint"><span class="method post">POST</span><span class="path">/api/admin/generate-password</span></div>
                </div>
                <div class="card">
                    <h2>🎮 Other Routes</h2>
                    <div class="endpoint"><span class="method get">GET</span><span class="path">/api/gamification</span></div>
                    <div class="endpoint"><span class="method get">GET</span><span class="path">/api/live-classes</span></div>
                    <div class="endpoint"><span class="method get">GET</span><span class="path">/api/certificates</span></div>
                    <div class="endpoint"><span class="method get">GET</span><span class="path">/api/s3/upload-url</span></div>
                </div>
            </div>
            <div class="footer">© ${new Date().getFullYear()} Nim Academy — Student Portal Backend | Powered by Node.js + Express + MongoDB Atlas</div>
        </div>
    </body>
    </html>
    `);
});

// MongoDB Connection
const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/registernow';
mongoose.connect(mongoURI)
    .then(() => console.log('MongoDB Connected to DB:', mongoose.connection.name))
    .catch(err => console.error(err));

const settingsRoutes = require('./routes/settings');
const instructorRoutes = require('./routes/instructors');
const gamificationRoutes = require('./routes/gamification');

// Routes
app.use('/api/settings', settingsRoutes);
app.use('/api/instructors', instructorRoutes);
app.use('/api/gamification', gamificationRoutes);
const couponRoutes = require('./routes/coupons');
const liveClassRoutes = require('./routes/liveClasses');
app.use('/api/coupons', couponRoutes);
app.use('/api/live-classes', liveClassRoutes);

const certificateRoutes = require('./routes/certificates');
app.use('/api/certificates', certificateRoutes);

const taskRoutes = require('./routes/tasks');
app.use('/api/tasks', taskRoutes);

// Static for uploads
app.use('/uploads', express.static('uploads'));

// Multer Configuration
const multer = require('multer');
const path = require('path');

// Ensure uploads directory exists
const fs = require('fs');
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname)); // Unique filename
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Memory storage for cloud uploads
const memoryStorage = multer.memoryStorage();
const memoryUpload = multer({ 
    storage: memoryStorage,
    limits: { fileSize: 5 * 1024 * 1024 } 
});

// Large file storage for videos
const videoUpload = multer({ 
    storage: storage,
    limits: { fileSize: 500 * 1024 * 1024 } // 500MB limit
});

// Upload Endpoint
app.post('/api/upload', protect, memoryUpload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }

    try {
        const result = await uploadFile(req.file.buffer, req.file.originalname, req.file.mimetype);
        
        if (!result) {
            return res.status(500).json({ message: 'Failed to upload: Storage client not initialized. Check server logs.' });
        }

        if (typeof result === 'object' && result.error) {
            return res.status(500).json({ message: `Cloud upload failed: ${result.error}` });
        }

        res.json({ url: result });
    } catch (err) {
        console.error('Upload route error:', err);
        res.status(500).json({ message: 'Server error during upload' });
    }
});

// Video Upload Endpoint
app.post('/api/upload-video', protect, admin, videoUpload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }

    const filePath = req.file.path;

    try {
        const result = await uploadVideo(filePath, req.file.originalname, req.file.mimetype);
        
        // Clean up local file after upload
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        if (!result) {
            return res.status(500).json({ message: 'Failed to upload video: Storage client not initialized.' });
        }

        if (typeof result === 'object' && result.error) {
            return res.status(500).json({ message: `Cloud video upload failed: ${result.error}` });
        }

        res.json({ url: result });
    } catch (err) {
        console.error('Video upload route error:', err);
        
        // Ensure cleanup on error
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        res.status(500).json({ message: 'Server error during video upload' });
    }
});

// S3 Routes
const { generateUploadUrl, generateViewUrl } = require('./utils/s3');

// Get Presigned Upload URL
app.get('/api/s3/upload-url', async (req, res) => {
    const { fileName, fileType } = req.query;
    if (!fileName || !fileType) {
        return res.status(400).json({ message: 'File name and type are required' });
    }

    try {
        const key = `courses/${Date.now()}-${fileName}`;
        const url = await generateUploadUrl(key, fileType);
        res.json({ url, key });
    } catch (err) {
        console.error('S3 Upload Error:', err);
        res.status(500).json({ message: 'Failed to generate upload URL' });
    }
});

// Get Presigned View URL
app.get('/api/s3/view-url', async (req, res) => {
    const { key } = req.query;
    if (!key) {
        return res.status(400).json({ message: 'Key is required' });
    }

    try {
        const url = await generateViewUrl(key);
        res.json({ url });
    } catch (err) {
        console.error('S3 View Error:', err);
        res.status(500).json({ message: 'Failed to generate view URL' });
    }
});
// Get All Courses (Unified Supabase + MongoDB)
app.get('/api/courses', async (req, res) => {
    try {
        // 1. Fetch from Supabase
        const { data: supabaseCourses, error: supabaseError } = await supabase
            .from('courses')
            .select(`
                *,
                instructors (id, name, email, image)
            `)
            .order('last_updated', { ascending: false });

        if (supabaseError) throw supabaseError;

        // 2. Fetch from MongoDB
        const mongoCourses = await Course.find().lean();

        // Map Supabase courses
        const formattedSupabase = supabaseCourses.map(mapCourseToFrontend);

        // Map MongoDB courses
        const formattedMongo = mongoCourses.map(c => ({
            ...c,
            _id: c._id.toString(), // Ensure string ID
            id: c._id.toString(),
            title: c.title,
            instructor: c.instructor,
            isMongo: true // Flag for identification if needed
        }));

        // Combine
        res.json([...formattedSupabase, ...formattedMongo]);
    } catch (err) {
        console.error('Error fetching unified courses:', err);
        res.status(500).json({ message: err.message });
    }
});

// Get Single Course by ID
app.get('/api/courses/:id', async (req, res) => {
    try {
        const { data: course, error } = await supabase
            .from('courses')
            .select(`
                *,
                instructors (id, name, email, image)
            `)
            .eq('id', req.params.id)
            .single();

        if (error || !course) return res.status(404).json({ message: 'Course not found' });

        // Map to frontend format
        const formattedCourse = mapCourseToFrontend(course);

        res.json(formattedCourse);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get Default Course
app.get('/api/courses/default', async (req, res) => {
    try {
        const { data: course, error } = await supabase
            .from('courses')
            .select('*')
            .limit(1)
            .single();

        if (error || !course) return res.status(404).json({ message: 'No courses found' });
        res.json(course);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Helper to sanitize course data (prevent casting errors for empty strings)
const sanitizeCourseData = (data) => {
    const sanitized = { ...data };

    // Handle ObjectId fields - if empty string, set to null
    if (sanitized.instructorId === "") sanitized.instructorId = null;

    // Handle Number fields - if empty string, use default or null
    if (sanitized.validity === "" || sanitized.validity === undefined) sanitized.validity = 365;
    if (sanitized.rating === "" || sanitized.rating === undefined) sanitized.rating = 4.5;
    if (sanitized.students === "" || sanitized.students === undefined) sanitized.students = 0;

    // Convert string numeric fields to actual Numbers if they are strings
    if (typeof sanitized.validity === 'string' && sanitized.validity.trim() !== "") sanitized.validity = Number(sanitized.validity);
    if (typeof sanitized.rating === 'string' && sanitized.rating.trim() !== "") sanitized.rating = Number(sanitized.rating);
    if (typeof sanitized.students === 'string' && sanitized.students.trim() !== "") sanitized.students = Number(sanitized.students);

    // Remove metadata fields that shouldn't be updated directly via payload
    delete sanitized._id;
    delete sanitized.__v;
    delete sanitized.createdAt;
    delete sanitized.updatedAt;

    return sanitized;
};

// Helper to map DB course to Frontend course
const mapCourseToFrontend = (course) => {
    if (!course) return null;
    return {
        ...course,
        _id: course.id,
        instructorId: course.instructors || course.instructor_id,
        instructor: course.instructor_name_cache,
        instructorImage: course.instructor_image_cache,
        originalPrice: course.original_price || course.price,
        livePrice: course.live_price || course.price,
        videoLink: course.video_link,
        planType: course.plan_type || 'Individual',
        whatYouWillLearn: course.what_you_will_learn || [],
        curriculum: course.curriculum || [],
        lastUpdated: course.last_updated
    };
};

// Create New Course (Admin)
app.post('/api/courses', protect, admin, async (req, res) => {
    const sanitizedBody = sanitizeCourseData(req.body);
    const { title, subtitle, price, livePrice, originalPrice, level, rating, students, instructor, instructorId, instructorImage, description, language, duration, videoLink, curriculum, status, validity, category, thumbnail, whatYouWillLearn, planType } = sanitizedBody;

    if (!title || !price) {
        return res.status(400).json({ message: 'Title and Price are required.' });
    }

    try {
        // Resolve Instructor ID (handle object vs string vs empty)
        let resolvedInstructorId = instructorId;
        if (resolvedInstructorId && typeof resolvedInstructorId === 'object') {
            resolvedInstructorId = resolvedInstructorId.id || resolvedInstructorId._id;
        }

        // Final Safety: Verify if the instructor exists in Supabase
        if (resolvedInstructorId && resolvedInstructorId !== "" && resolvedInstructorId !== "undefined") {
            const { data: instCheck } = await supabase
                .from('instructors')
                .select('id')
                .eq('id', resolvedInstructorId)
                .single();
            
            if (!instCheck) {
                console.warn(`[ADMIN] Selected Instructor ${resolvedInstructorId} not found. Setting to null.`);
                resolvedInstructorId = null;
            }
        } else {
            resolvedInstructorId = null;
        }

        const { data: newCourse, error } = await supabase
            .from('courses')
            .insert([{
                title,
                subtitle,
                price,
                live_price: livePrice,
                original_price: originalPrice,
                level,
                rating: Number(rating) || 4.5,
                students: Number(students) || 0,
                instructor_id: resolvedInstructorId,
                instructor_name_cache: instructor || 'Unknown Instructor',
                instructor_image_cache: instructorImage || '',
                description,
                language: language || 'English',
                duration: duration || '0h 0m',
                video_link: videoLink || '',
                curriculum: curriculum || [],
                status: status || 'Draft',
                validity: Number(validity) || 365,
                category: category || 'Other',
                plan_type: planType || 'Individual',
                what_you_will_learn: whatYouWillLearn || [],
                thumbnail
            }])
            .select()
            .single();

        if (error) throw error;
        res.status(201).json(mapCourseToFrontend(newCourse));
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update Course (Admin)
app.put('/api/courses/:id', protect, admin, async (req, res) => {
    try {
        const { id } = req.params;
        const sanitizedBody = sanitizeCourseData(req.body);
        
        console.log(`[ADMIN] Update requested for Course: ${id} (${sanitizedBody.title})`);

        // 1. Resolve Instructor ID (handle object vs string vs empty)
        let instructorId = sanitizedBody.instructorId;
        if (instructorId && typeof instructorId === 'object') {
            instructorId = instructorId.id || instructorId._id;
        }
        
        // Final Safety: Verify if the instructor exists in Supabase
        if (instructorId && instructorId !== "" && instructorId !== "undefined") {
            const { data: instCheck } = await supabase
                .from('instructors')
                .select('id')
                .eq('id', instructorId)
                .single();
            
            if (!instCheck) {
                console.warn(`[ADMIN] Selected Instructor ${instructorId} not found. Setting to null.`);
                instructorId = null;
            }
        } else {
            instructorId = null;
        }

        // 2. Prepare Update Payload
        const dbUpdate = {
            title: sanitizedBody.title,
            subtitle: sanitizedBody.subtitle,
            price: sanitizedBody.price,
            live_price: sanitizedBody.livePrice,
            original_price: sanitizedBody.originalPrice,
            level: sanitizedBody.level,
            rating: sanitizedBody.rating,
            students: sanitizedBody.students,
            instructor_id: instructorId || null,
            instructor_name_cache: sanitizedBody.instructor,
            instructor_image_cache: sanitizedBody.instructorImage,
            description: sanitizedBody.description,
            language: sanitizedBody.language,
            duration: sanitizedBody.duration,
            video_link: sanitizedBody.videoLink,
            curriculum: sanitizedBody.curriculum,
            status: sanitizedBody.status,
            validity: sanitizedBody.validity,
            category: sanitizedBody.category,
            plan_type: sanitizedBody.planType || 'Individual',
            what_you_will_learn: sanitizedBody.whatYouWillLearn,
            thumbnail: sanitizedBody.thumbnail,
            last_updated: new Date().toISOString()
        };

        // 3. Try Updating by ID
        let { data: updatedCourse, error } = await supabase
            .from('courses')
            .update(dbUpdate)
            .eq('id', id)
            .select()
            .single();

        // 4. Fallback: If not found by ID, try matching by Title (safety for ID migrations)
        if (!updatedCourse || error) {
            console.warn(`[ADMIN] ID match failed for ${id}, trying Title fallback...`);
            const { data: titleMatch, error: titleError } = await supabase
                .from('courses')
                .update(dbUpdate)
                .eq('title', sanitizedBody.title)
                .select()
                .single();
            
            if (titleMatch) {
                updatedCourse = titleMatch;
                error = null;
            }
        }

        if (error) {
            console.error('[ADMIN] Supabase Update Error:', error.message);
            return res.status(400).json({ message: error.message });
        }

        if (!updatedCourse) {
            return res.status(404).json({ message: 'Course record not found in database.' });
        }

        console.log(`[ADMIN] Successfully updated: ${updatedCourse.title}`);
        res.json(mapCourseToFrontend(updatedCourse));
    } catch (err) {
        console.error('[ADMIN] Update Crash:', err);
        res.status(500).json({ message: err.message });
    }
});

// Get All Users (Admin)
app.get('/api/users', protect, admin, async (req, res) => {
    try {
        const { data: users, error } = await supabase
            .from('profiles')
            .select('*')
            .order('registered_at', { ascending: false });

        if (error) throw error;

        // 1. Collect all unique course IDs across all registered users
        const allCourseIds = [...new Set(users.flatMap(u => 
            (u.enrolled_courses || []).map(e => e.course).filter(id => !!id)
        ))];

        // 2. Fetch all required courses in a single batch query
        let courseMap = {};
        if (allCourseIds.length > 0) {
            const { data: courses, error: coursesError } = await supabase
                .from('courses')
                .select('*')
                .in('id', allCourseIds);
            
            if (!coursesError && courses) {
                courses.forEach(c => {
                    courseMap[c.id] = {
                        ...c,
                        _id: c.id,
                        originalPrice: c.original_price || c.price,
                        livePrice: c.live_price || c.price,
                        whatYouWillLearn: c.what_you_will_learn || [],
                        curriculum: c.curriculum || [],
                        lastUpdated: c.last_updated
                    };
                });
            }
        }

        // 3. Map course data back into each user's enrolledCourses array
        const formattedUsers = users.map(u => ({
            id: u.id,
            _id: u.id,
            fullName: u.full_name,
            email: u.email,
            mobile: u.mobile,
            role: u.role,
            registeredAt: u.registered_at,
            enrolledCourses: (u.enrolled_courses || []).map(e => ({
                ...e,
                course: courseMap[e.course] || e.course // Fallback to ID if not found
            }))
        }));

        res.json(formattedUsers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get User by Email (Helper for Frontend)
app.get('/api/user', protect, async (req, res) => {
    const { email } = req.query;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    try {
        const { data: user, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('email', email)
            .single();

        if (error || !user) return res.status(404).json({ message: 'User not found' });
        
        // Populate enrolled courses manually
        const populatedCourses = await populateEnrolledCourses(user.enrolled_courses);

        res.json({
            id: user.id,
            _id: user.id,
            fullName: user.full_name,
            email: user.email,
            mobile: user.mobile,
            role: user.role,
            registeredAt: user.registered_at,
            enrolledCourses: populatedCourses
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update User (Admin)
app.put('/api/users/:id', protect, admin, async (req, res) => {
    try {
        const { id } = req.params;
        const { fullName, email, mobile, password } = req.body;

        let updateData = { 
            full_name: fullName, 
            email: email, 
            mobile: mobile 
        };

        if (password && password.trim() !== '') {
            updateData.password = password;
        }

        const { data: updatedUser, error } = await supabase
            .from('profiles')
            .update(updateData)
            .eq('id', id)
            .select()
            .single();

        if (error || !updatedUser) {
            return res.status(404).json({ message: 'User not found or update failed' });
        }

        res.json({
            id: updatedUser.id,
            fullName: updatedUser.full_name,
            email: updatedUser.email,
            mobile: updatedUser.mobile,
            role: updatedUser.role
        });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete User (Admin)
app.delete('/api/users/:id', protect, admin, async (req, res) => {
    try {
        const { id } = req.params;
        const { error } = await supabase
            .from('profiles')
            .delete()
            .eq('id', id);

        if (error) {
            return res.status(404).json({ message: 'User not found or delete failed' });
        }

        res.json({ message: 'User deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Registration Routes
app.post('/api/send-phone-otp', async (req, res) => {
    const { mobile, otp } = req.body;

    if (!mobile || !otp) {
        return res.status(400).json({ message: 'Mobile and OTP are required.' });
    }

    try {
        const response = await axios.post('https://www.fast2sms.com/dev/bulkV2', {
            route: 'q',
            message: `Your Student Portal Verification Code is: ${otp}`,
            language: 'english',
            flash: 0,
            numbers: mobile,
        }, {
            headers: {
                "authorization": FAST2SMS_API_KEY,
                "Content-Type": "application/json"
            }
        });

        console.log('Fast2SMS Response:', response.data);
        res.status(200).json({ message: 'OTP sent successfully', data: response.data });
    } catch (error) {
        console.error('Error sending SMS:', error.response?.data || error.message);
        res.status(500).json({ message: 'Failed to send OTP', error: error.message });
    }
});

app.post('/api/register', async (req, res) => {
    const { fullName, email, mobile, password } = req.body;

    if (!fullName || !email || !mobile) {
        return res.status(400).json({ message: 'All fields are required.' });
    }

    try {
        const { data: userExists, error: checkError } = await supabase
            .from('profiles')
            .select('email')
            .ilike('email', email.trim())
            .single();

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Generate random password if not provided
        const finalPassword = password || Math.random().toString(36).slice(-8);

        // Insert into Supabase 'profiles' table
        const { data: newUser, error: insertError } = await supabase
            .from('profiles')
            .insert([{
                full_name: fullName.trim(),
                email: email.trim().toLowerCase(),
                mobile: mobile.trim(),
                password: finalPassword,
                role: 'student'
            }])
            .select()
            .single();

        if (insertError) {
            throw insertError;
        }

        // Generate Token (Using the new Supabase ID)
        const token = jwt.sign({ id: newUser.id }, process.env.JWT_SECRET || 'supersecret123', {
            expiresIn: '30d',
        });

        res.status(201).json({
            user: {
                id: newUser.id,
                fullName: newUser.full_name,
                email: newUser.email,
                mobile: newUser.mobile,
                role: newUser.role,
                enrolledCourses: newUser.enrolled_courses || []
            },
            token
        });
    } catch (error) {
        console.error('Error saving user to Supabase:', error);
        res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
});




// Email Transporter (Configure with real credentials for production)
const transporter = nodemailer.createTransport({
    service: 'gmail', // or your preferred service
    auth: {
        user: process.env.EMAIL_USER, // Corrected: remove quotes
        pass: process.env.EMAIL_PASS  // Corrected: remove quotes
    }
});

// Admin Route: Generate Password
app.post('/api/admin/generate-password', async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: 'Email is required' });
    }

    try {
        const { data: user, error: fetchError } = await supabase
            .from('profiles')
            .select('*')
            .eq('email', email)
            .single();

        if (fetchError || !user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Generate Random Password (8 characters)
        const password = Math.random().toString(36).slice(-8);

        // Update in Supabase
        const { error: updateError } = await supabase
            .from('profiles')
            .update({ password: password })
            .eq('id', user.id);

        if (updateError) throw updateError;

        // Send Email (Mocking if no credentials, but structure is here)
        const mailOptions = {
            from: process.env.EMAIL_USER || 'admin@courseportal.com',
            to: email,
            subject: 'Your New Password for Course Portal',
            text: `Hello ${user.fullName},\n\nYour new password is: ${password}\n\nPlease login and change it if necessary.\n\nRegards,\nAdmin`
        };

        // For demonstration without real SMTP credentials, we log the password
        console.log(`[SIMULATED EMAIL] To: ${email}, Password: ${password}`);

        try {
            await transporter.sendMail(mailOptions);
            console.log(`[EMAIL SENT] Password sent to ${email}`);
        } catch (emailError) {
            console.error('Error sending email:', emailError);
            // Proceed anyway, we logged it
        }

        res.json({ message: 'Password generated and sent to email', simulatedPassword: password });

    } catch (error) {
        console.error('Error generating password:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

// Forgot Password Route (Same logic as Admin Generate, but public)
app.post('/api/forgot-password', async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: 'Email is required' });
    }

    try {
        const { data: user, error: fetchError } = await supabase
            .from('profiles')
            .select('*')
            .ilike('email', email.trim())
            .single();

        if (fetchError || !user) {
            return res.status(404).json({ message: 'User not found. Please register.' });
        }

        // Generate Random Password (8 characters)
        const password = Math.random().toString(36).slice(-8);

        // Update in Supabase
        const { error: updateError } = await supabase
            .from('profiles')
            .update({ password: password })
            .eq('id', user.id);

        if (updateError) throw updateError;

        // Send Email
        const mailOptions = {
            from: process.env.EMAIL_USER || 'admin@courseportal.com',
            to: email,
            subject: 'Password Reset Request',
            text: `Hello ${user.full_name || 'User'},\n\nYour password has been reset. Your new password is: ${password}\n\nPlease login and change it if necessary.\n\nRegards,\nTeam`
        };

        console.log(`[SIMULATED EMAIL] To: ${email}, New Password: ${password}`);

        try {
            await transporter.sendMail(mailOptions);
            console.log(`[EMAIL SENT] Password reset sent to ${email}`);
        } catch (emailError) {
            console.error('Error sending email:', emailError);
        }

        res.json({ message: 'New password sent to your email.', simulatedPassword: password });

    } catch (error) {
        console.error('Error resetting password:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

// Login Route
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        const trimmedEmail = (email || '').trim();
        const { data: user, error } = await supabase
            .from('profiles')
            .select('*')
            .ilike('email', trimmedEmail)
            .single();

        if (error || !user) {
            console.error('Login match failed for:', trimmedEmail);
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // COMPARE PLAIN TEXT PASSWORD (User Request)
        if (user.password !== password) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Generate Token
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'supersecret123', {
            expiresIn: '30d',
        });

        // Track Login Activity log (Optional but matching Mongo logic)
        const newLog = { action: "Logged In", date: new Date().toISOString(), details: "User logged in via Supabase" };
        const updatedLogs = [...(user.activity_log || []), newLog];
        
        // Populate enrolled courses manually
        const populatedCourses = await populateEnrolledCourses(user.enrolled_courses);

        res.json({
            message: 'Login successful',
            user: {
                id: user.id,
                _id: user.id,
                fullName: user.full_name,
                email: user.email,
                mobile: user.mobile,
                role: user.role,
                enrolledCourses: populatedCourses
            },
            token
        });

    } catch (error) {
        console.error('CRITICAL LOGIN ERROR:', error);
        res.status(500).json({ 
            message: 'Internal Server Error', 
            details: process.env.NODE_ENV === 'development' ? error.message : undefined 
        });
    }
});

// Contact Us / General Inquiry
app.post('/api/contact', async (req, res) => {
    const { name, email, message, organization } = req.body;

    if (!name || !email || !message) {
        return res.status(400).json({ message: 'Name, Email, and Message are required.' });
    }

    try {
        // 1. Save to MongoDB for Admin Portal persistence
        try {
            const newLead = new Lead({
                name,
                email,
                message,
                company: organization || 'General Inquiry',
                source: 'Contact Page',
                size: 'N/A', // Default for contact page
                goal: 'General Support'
            });
            await newLead.save();
        } catch (mongoErr) {
            console.error('MongoDB Save Error (Contact):', mongoErr);
            // We continue to Supabase even if MongoDB fails
        }

        // 2. Mirror to Supabase leads table
        if (supabase) {
            const { error: supaErr } = await supabase
                .from('leads')
                .insert([{
                    full_name: name,
                    email: email,
                    message: message,
                    company: organization || 'General Inquiry', // Use company instead of organization for Supabase consistency
                    status: 'New',
                    source: 'Contact Page',
                    created_at: new Date().toISOString()
                }]);

            if (supaErr) {
                console.error('Supabase Mirror Error (Contact):', supaErr);
            }
        } else {
            console.warn('⚠️ Skipping Supabase mirror for contact: Client not initialized.');
        }

        res.status(201).json({ message: 'Thank you for contacting us! We will get back to you soon.' });
    } catch (err) {
        console.error('Contact Submission Error:', err);
        res.status(500).json({ message: 'Failed to send message. Please try again later.' });
    }
});

// Enterprise Leads / Proposals
app.post('/api/leads', async (req, res) => {
    // Support both `email` and `workEmail` for backwards compatibility
    const name = req.body.name;
    const email = req.body.email || req.body.workEmail;
    const company = req.body.company;
    const { size, goal, message, mobile } = req.body;

    if (!name || !email || !company) {
        return res.status(400).json({ message: 'Name, Email, and Company are required.' });
    }

    // First, try inserting with mobile_number; if that fails, retry without it
    const insertPayload = {
        full_name: name,
        email: email,
        company: company,
        size: size,
        goal: goal,
        message: message,
        status: 'New',
        source: 'Enterprise Page'
    };

    try {
        // Attempt insert with mobile_number
        const { data, error } = await supabase
            .from('leads')
            .insert([{ ...insertPayload, mobile_number: mobile }])
            .select();

        if (error && error.code === 'PGRST204') {
            // mobile_number column not yet in schema — retry without it
            console.warn('[LEADS] mobile_number column missing in Supabase. Run: ALTER TABLE leads ADD COLUMN mobile_number TEXT');
            const { data: data2, error: error2 } = await supabase
                .from('leads')
                .insert([insertPayload])
                .select();
            if (error2) throw error2;
        } else if (error) {
            throw error;
        }

        res.status(201).json({ message: 'Proposal request received! Our team will contact you shortly.' });
    } catch (err) {
        console.error('Lead Submission Error:', err);
        res.status(500).json({ message: 'Failed to submit inquiry. Please try again.' });
    }
});

// Admin: Get all leads
app.get('/api/leads', protect, admin, async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('leads')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(data);
    } catch (err) {
        console.error('Error fetching leads:', err);
        res.status(500).json({ message: 'Failed to fetch leads' });
    }
});

// Admin: Update lead status
app.put('/api/leads/:id', protect, admin, async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    try {
        const { data, error } = await supabase
            .from('leads')
            .update({ status })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        res.json(data);
    } catch (err) {
        console.error('Error updating lead status:', err);
        res.status(500).json({ message: 'Failed to update lead status' });
    }
});

// Admin: Full update of a lead (all fields)
app.put('/api/leads/:id/edit', protect, admin, async (req, res) => {
    const { id } = req.params;
    const { full_name, email, company, size, goal, message, mobile_number, status } = req.body;

    try {
        const updatePayload = {};
        if (full_name !== undefined) updatePayload.full_name = full_name;
        if (email !== undefined) updatePayload.email = email;
        if (company !== undefined) updatePayload.company = company;
        if (size !== undefined) updatePayload.size = size;
        if (goal !== undefined) updatePayload.goal = goal;
        if (message !== undefined) updatePayload.message = message;
        if (mobile_number !== undefined) updatePayload.mobile_number = mobile_number;
        if (status !== undefined) updatePayload.status = status;

        const { data, error } = await supabase
            .from('leads')
            .update(updatePayload)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        res.json(data);
    } catch (err) {
        console.error('Error editing lead:', err);
        res.status(500).json({ message: 'Failed to edit lead' });
    }
});

// Admin: Delete a lead
app.delete('/api/leads/:id', protect, admin, async (req, res) => {
    const { id } = req.params;
    try {
        const { error } = await supabase
            .from('leads')
            .delete()
            .eq('id', id);

        if (error) throw error;
        res.json({ message: 'Lead deleted successfully' });
    } catch (err) {
        console.error('Error deleting lead:', err);
        res.status(500).json({ message: 'Failed to delete lead' });
    }
});

// Admin: Edit a team subscription by userId + enrollment index
app.put('/api/admin/team-subscriptions/:userId/:enrollmentIdx', protect, admin, async (req, res) => {
    const { userId, enrollmentIdx } = req.params;
    const idx = parseInt(enrollmentIdx, 10);
    const { name, email, phone, seatCount, amountPaid } = req.body;

    try {
        const { data: user, error: fetchError } = await supabase
            .from('profiles')
            .select('enrolled_courses')
            .eq('id', userId)
            .single();

        if (fetchError || !user) return res.status(404).json({ message: 'User not found' });

        const enrolledCourses = user.enrolled_courses || [];
        const teamEnrollments = enrolledCourses.filter(e => e.planType === 'Team');

        if (idx < 0 || idx >= teamEnrollments.length) {
            return res.status(400).json({ message: 'Invalid enrollment index' });
        }

        // Find the actual index in the full array
        let teamCount = 0;
        let actualIdx = -1;
        for (let i = 0; i < enrolledCourses.length; i++) {
            if (enrolledCourses[i].planType === 'Team') {
                if (teamCount === idx) { actualIdx = i; break; }
                teamCount++;
            }
        }

        if (actualIdx === -1) return res.status(404).json({ message: 'Subscription not found' });

        // Apply updates
        const enrollment = enrolledCourses[actualIdx];

        if (name !== undefined || email !== undefined || phone !== undefined) {
            enrollment.contactDetails = {
                ...(enrollment.contactDetails || {}),
                ...(name !== undefined ? { name } : {}),
                ...(email !== undefined ? { email } : {}),
                ...(phone !== undefined ? { phone } : {})
            };
        }
        if (seatCount !== undefined) enrollment.seatCount = Number(seatCount);
        if (amountPaid !== undefined) enrollment.amountPaid = Number(amountPaid);

        enrolledCourses[actualIdx] = enrollment;

        const { error: updateError } = await supabase
            .from('profiles')
            .update({ enrolled_courses: enrolledCourses })
            .eq('id', userId);

        if (updateError) throw updateError;
        res.json({ message: 'Team subscription updated successfully', enrollment });
    } catch (err) {
        console.error('Error updating team subscription:', err);
        res.status(500).json({ message: 'Failed to update team subscription' });
    }
});

// Admin: Delete a team subscription by userId + enrollment index
app.delete('/api/admin/team-subscriptions/:userId/:enrollmentIdx', protect, admin, async (req, res) => {
    const { userId, enrollmentIdx } = req.params;
    const idx = parseInt(enrollmentIdx, 10);

    try {
        const { data: user, error: fetchError } = await supabase
            .from('profiles')
            .select('enrolled_courses')
            .eq('id', userId)
            .single();

        if (fetchError || !user) return res.status(404).json({ message: 'User not found' });

        const enrolledCourses = user.enrolled_courses || [];
        // Find team enrollments for this user
        const teamEnrollments = enrolledCourses.filter(e => e.planType === 'Team');

        if (idx < 0 || idx >= teamEnrollments.length) {
            return res.status(400).json({ message: 'Invalid enrollment index' });
        }

        // Find the actual index in the full array
        let teamCount = 0;
        let actualIdx = -1;
        for (let i = 0; i < enrolledCourses.length; i++) {
            if (enrolledCourses[i].planType === 'Team') {
                if (teamCount === idx) { actualIdx = i; break; }
                teamCount++;
            }
        }

        if (actualIdx === -1) return res.status(404).json({ message: 'Subscription not found' });

        enrolledCourses.splice(actualIdx, 1);

        const { error: updateError } = await supabase
            .from('profiles')
            .update({ enrolled_courses: enrolledCourses })
            .eq('id', userId);

        if (updateError) throw updateError;
        res.json({ message: 'Team subscription removed successfully' });
    } catch (err) {
        console.error('Error deleting team subscription:', err);
        res.status(500).json({ message: 'Failed to delete team subscription' });
    }
});


app.post('/api/enroll', protect, async (req, res) => {
    const { userId, courseId, planType } = req.body;

    if (!userId || (!courseId && planType !== 'Team')) {
        return res.status(400).json({ message: 'User ID and Course ID are required (or valid Business Plan Type).' });
    }

    // Authorization check: Admin can enroll anyone, Students can only enroll themselves
    if (req.user.role !== 'admin' && req.user.id !== userId) {
        return res.status(403).json({ message: 'Not authorized to enroll this user.' });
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

        const isEnrolled = enrolledCourses.some(enrollment => {
            if (planType === 'Team' && enrollment.planType === 'Team') return true;
            return (enrollment.course && enrollment.course === courseId);
        });

        if (isEnrolled) {
            return res.status(400).json({ message: 'User already enrolled in this course type.' });
        }

        let course = null;
        if (courseId) {
            const { data: fetchCourse, error: courseError } = await supabase
                .from('courses')
                .select('*')
                .eq('id', courseId)
                .single();

            if (courseError || !fetchCourse) {
                return res.status(404).json({ message: 'Course not found' });
            }
            course = fetchCourse;
        }

        let finalAmountPaid = 0;
        if (req.body.amountPaid !== undefined) {
            finalAmountPaid = req.body.amountPaid;
        } else if (course) {
            const priceString = req.body.enrollmentType === 'live' ? (course.live_price || course.price) : course.price;
            finalAmountPaid = parseFloat(priceString?.replace(/[^0-9.]/g, '') || '0') || 0;
        }

        let expiryDate = null;
        if (course && course.validity) {
            const validityDays = Number(course.validity);
            if (!isNaN(validityDays) && validityDays > 0) {
                const date = new Date();
                date.setDate(date.getDate() + validityDays);
                expiryDate = date;
            }
        } else if (planType === 'Team') {
            // Default 1 year for team subscriptions
            const date = new Date();
            date.setFullYear(date.getFullYear() + 1);
            expiryDate = date;
        }

        const newEnrollment = {
            course: courseId,
            progress: 0,
            completedLectures: [],
            certificateStatus: 'Not Started',
            amountPaid: finalAmountPaid,
            enrollmentType: req.body.enrollmentType || 'recorded',
            planType: req.body.planType || 'Individual',
            seatCount: req.body.seatCount || 1,
            isSubscription: req.body.isSubscription || false,
            contactDetails: req.body.contactDetails || null,
            enrolledAt: new Date(),
            expiryDate: expiryDate
        };

        const updatedEnrolledCourses = [...enrolledCourses, newEnrollment];

        const { error: updateError } = await supabase
            .from('profiles')
            .update({
                enrolled_courses: updatedEnrolledCourses
            })
            .eq('id', userId);

        if (updateError) throw updateError;

        // NEW: Mirror Team Subscription to dedicated table for visibility in Supabase Table Editor
        if (req.body.planType === 'Team') {
            try {
                const contact = req.body.contactDetails || {};
                const { error: teamLogErr } = await supabase
                    .from('team_subscriptions')
                    .insert([{
                        user_id: userId,
                        full_name: contact.name || 'Unknown',
                        email: contact.email || 'Unknown',
                        phone: contact.phone || '',
                        amount_paid: finalAmountPaid,
                        seat_count: req.body.seatCount || 1,
                        plan_type: 'Team',
                        course_id: courseId
                    }]);
                
                if (teamLogErr) console.error('[ENROLL] Supabase Team Log Error:', teamLogErr.message);
                else console.log(`[ENROLL] Team Subscription logged for ${userId}`);
            } catch (supaErr) {
                console.error('[ENROLL] Critical Team Log Error:', supaErr);
            }
        }

        // Populate updated list for response
        const populatedList = await populateEnrolledCourses(updatedEnrolledCourses);

        res.status(200).json({ 
            message: 'Enrollment successful', 
            enrolledCourses: populatedList 
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Unenroll User (Admin Action)
app.post('/api/unenroll', protect, admin, async (req, res) => {
    const { userId, courseId } = req.body;

    if (!userId || !courseId) {
        return res.status(400).json({ message: 'User ID and Course ID are required.' });
    }

    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (!user.enrolledCourses) {
            return res.status(400).json({ message: 'User has no enrollments.' });
        }

        // Filter out the course to remove
        user.enrolledCourses = user.enrolledCourses.filter(e => {
            const eCourseId = e.course && e.course._id ? e.course._id.toString() : e.course.toString();
            return eCourseId !== courseId;
        });

        await user.save();

        const populatedUser = await User.findById(userId).populate('enrolledCourses.course');
        res.status(200).json({ message: 'Unenrollment successful', enrolledCourses: populatedUser.enrolledCourses });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update Certificate Status (Admin)
app.put('/api/certificate/status', protect, admin, async (req, res) => {
    const { userId, courseId, status } = req.body;

    try {
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const enrollment = user.enrolledCourses.find(e => e.course && e.course.toString() === courseId);
        if (!enrollment) return res.status(404).json({ message: 'Enrollment not found' });

        enrollment.certificateStatus = status;
        await user.save();

        res.json({ message: 'Certificate status updated', certificateStatus: status });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Request Certificate (Student)
app.post('/api/certificate/request', protect, async (req, res) => {
    const { userId, courseId } = req.body;

    try {
        const { data: user, error: fetchError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();

        if (fetchError || !user) return res.status(404).json({ message: 'User not found' });

        const enrolledCourses = user.enrolled_courses || [];
        const enrollmentIndex = enrolledCourses.findIndex(e => (e.course && e.course === courseId));

        if (enrollmentIndex === -1) return res.status(404).json({ message: 'Enrollment not found' });

        const enrollment = enrolledCourses[enrollmentIndex];
        if (enrollment.progress < 100) {
            return res.status(400).json({ message: 'Cannot request certificate until course is 100% complete.' });
        }

        // Update status in JSONB array
        enrolledCourses[enrollmentIndex].certificateStatus = 'Pending';

        const { error: updateError } = await supabase
            .from('profiles')
            .update({ enrolled_courses: enrolledCourses })
            .eq('id', userId);

        if (updateError) throw updateError;

        res.json({ message: 'Certificate requested successfully', certificateStatus: 'Pending' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update Course Progress (Mark Lecture Complete)
app.post('/api/progress', protect, async (req, res) => {
    const { userId, courseId, lectureId } = req.body;

    try {
        const { data: user, error: fetchError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();

        if (fetchError || !user) return res.status(404).json({ message: 'User not found' });

        const enrolledCourses = user.enrolled_courses || [];
        const enrollmentIndex = enrolledCourses.findIndex(e => (e.course && e.course === courseId));

        if (enrollmentIndex === -1) return res.status(404).json({ message: 'Course enrollment not found' });

        const enrollment = enrolledCourses[enrollmentIndex];

        // Ensure arrays exist
        if (!enrollment.completedLectures) enrollment.completedLectures = [];

        // Add lecture if not already there
        if (!enrollment.completedLectures.includes(lectureId)) {
            enrollment.completedLectures.push(lectureId);

            // Fetch course curriculum to calculate percentage
            const { data: course, error: courseError } = await supabase
                .from('courses')
                .select('curriculum')
                .eq('id', courseId)
                .single();

            if (!courseError && course && course.curriculum) {
                let totalLectures = 0;
                course.curriculum.forEach(mod => {
                    totalLectures += mod.lectures ? mod.lectures.length : 0;
                });

                if (totalLectures > 0) {
                    enrollment.progress = Math.round((enrollment.completedLectures.length / totalLectures) * 100);
                }
            }
        }

        // Update JSONB in Supabase
        const { error: updateError } = await supabase
            .from('profiles')
            .update({ enrolled_courses: enrolledCourses })
            .eq('id', userId);

        if (updateError) throw updateError;

        res.json({ 
            message: 'Progress updated', 
            progress: enrollment.progress, 
            completedLectures: enrollment.completedLectures 
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get User Profile (with enrolled courses populated)
app.get('/api/users/:id', protect, async (req, res) => {
    try {
        const { data: user, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', req.params.id)
            .single();

        if (error || !user) return res.status(404).json({ message: 'User not found' });

        // Populate enrolled courses manually
        const populatedCourses = await populateEnrolledCourses(user.enrolled_courses);

        res.json({
            id: user.id,
            _id: user.id,
            fullName: user.full_name,
            email: user.email,
            mobile: user.mobile,
            role: user.role,
            registeredAt: user.registered_at,
            enrolledCourses: populatedCourses
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Lead Routes for Enterprise
app.post('/api/leads', async (req, res) => {
    try {
        const lead = new Lead(req.body);
        await lead.save();

        // Mirror to Supabase leads table
        try {
            const { error: supaErr } = await supabase.from('leads').insert([{
                ...req.body,
                mobile_number: req.body.mobile, // Explicit mapping for Supabase
                created_at: new Date()
            }]);
            if (supaErr) console.error('Supabase mirror error:', supaErr);
        } catch (supaErr) {
            console.error('Supabase mirror error (exception):', supaErr);
            // Don't fail the primary request
        }

        res.status(201).json({ message: 'Inquiry received successfully', lead });
    } catch (error) {
        console.error('Lead error:', error);
        res.status(500).json({ message: 'Error processing inquiry' });
    }
});

app.get('/api/leads', protect, admin, async (req, res) => {
    try {
        const leads = await Lead.find().sort({ createdAt: -1 });
        res.json(leads);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching leads' });
    }
});

// Update lead status
app.put('/api/leads/:id', protect, admin, async (req, res) => {
    try {
        const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(lead);
    } catch (error) {
        res.status(500).json({ message: 'Error updating lead' });
    }
});

// Helper route to get all business enrollments
app.get('/api/admin/business-enrollments', protect, admin, async (req, res) => {
    try {
        const { data: users, error } = await supabase
            .from('profiles')
            .select('*');

        if (error) throw error;

        const businessEnrollments = users.flatMap(user => 
            (user.enrolled_courses || [])
                .filter(e => e.planType === 'Team' || e.isSubscription)
                .map(e => ({
                    ...e,
                    userId: user.id,
                    userName: user.full_name,
                    userEmail: user.email
                }))
        ).sort((a, b) => new Date(b.enrolledAt) - new Date(a.enrolledAt));

        res.json(businessEnrollments);
    } catch (error) {
        console.error('Error fetching business enrollments:', error);
        res.status(500).json({ message: 'Error fetching enrollments' });
    }
});

// Migration Route: Sync existing Team Enrollments to team_subscriptions table
app.get('/api/admin/migrate-team-subs', protect, admin, async (req, res) => {
    try {
        const { data: users, error } = await supabase.from('profiles').select('*');
        if (error) throw error;

        let migratedCount = 0;
        for (const user of users) {
            const teamSubs = (user.enrolled_courses || []).filter(e => e.planType === 'Team');
            
            for (const sub of teamSubs) {
                // Check if already exists to avoid duplicates
                const { data: existing } = await supabase
                    .from('team_subscriptions')
                    .select('id')
                    .eq('user_id', user.id)
                    .eq('enrolled_at', sub.enrolledAt)
                    .maybeSingle();

                if (!existing) {
                    const contact = sub.contactDetails || {};
                    await supabase.from('team_subscriptions').insert([{
                        user_id: user.id,
                        full_name: contact.name || user.full_name || 'System Migrated',
                        email: contact.email || user.email || 'unknown@system.com',
                        phone: contact.phone || user.mobile || '',
                        amount_paid: sub.amountPaid || 0,
                        seat_count: sub.seatCount || 1,
                        plan_type: 'Team',
                        enrolled_at: sub.enrolledAt || new Date()
                    }]);
                    migratedCount++;
                }
            }
        }

        res.json({ message: `Migration complete. ${migratedCount} records sync'd.` });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Global Error Handler
app.use((err, req, res, next) => {
    if (err && err.name === 'MulterError') {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ message: 'File is too large. Maximum size is 5MB.' });
        }
        return res.status(400).json({ message: err.message });
    }
    console.error('Unhandled Error:', err);
    res.status(500).json({ message: 'Internal Server Error' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
