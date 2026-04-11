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
const { uploadFile } = require('./utils/supabaseStorage');

const FAST2SMS_API_KEY = process.env.FAST2SMS_API_KEY || "";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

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

// Upload Endpoint
app.post('/api/upload', protect, admin, memoryUpload.single('file'), async (req, res) => {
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
// Get All Courses
app.get('/api/courses', async (req, res) => {
    try {
        const courses = await Course.find().populate('instructorId');
        res.json(courses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get Single Course by ID
app.get('/api/courses/:id', async (req, res) => {
    try {
        const course = await Course.findById(req.params.id).populate('instructorId');
        if (!course) return res.status(404).json({ message: 'Course not found' });
        res.json(course);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get Default Course (Legacy support)
app.get('/api/courses/default', async (req, res) => {
    try {
        const course = await Course.findOne(); // Just get the first document
        if (!course) return res.status(404).json({ message: 'No courses found' });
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

// Create New Course (Admin)
app.post('/api/courses', protect, admin, async (req, res) => {
    const sanitizedBody = sanitizeCourseData(req.body);
    const { title, subtitle, price, livePrice, originalPrice, level, rating, students, instructor, instructorId, instructorImage, description, language, duration, videoLink, curriculum, status, validity, category, thumbnail } = sanitizedBody;

    if (!title || !price) {
        return res.status(400).json({ message: 'Title and Price are required.' });
    }

    try {
        const newCourse = new Course({
            title,
            subtitle,
            price,
            livePrice, // Save livePrice
            originalPrice,
            level,
            rating: Number(rating) || 4.5,
            students: Number(students) || 0,
            instructor: instructor || 'Unknown Instructor',
            instructorId: instructorId || null,
            instructorImage: instructorImage || '',
            description,
            language: language || 'English',
            duration: duration || '0h 0m',
            videoLink: videoLink || '', // Save video link (User Request)
            curriculum: curriculum || [], // Save curriculum with videoUrls (User Request)
            status: status || 'Draft',
            validity: Number(validity) || 365, // Default 365 days if not provided
            category: category || 'Other',
            reviews: 0,
            lecturesCount: 0,
            lastUpdated: new Date().toISOString()
        });

        await newCourse.save();
        res.status(201).json(newCourse);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update Course (Admin)
app.put('/api/courses/:id', protect, admin, async (req, res) => {
    try {
        const { id } = req.params;
        const sanitizedBody = sanitizeCourseData(req.body);
        const updatedCourse = await Course.findByIdAndUpdate(id, sanitizedBody, { new: true });

        if (!updatedCourse) {
            return res.status(404).json({ message: 'Course not found' });
        }

        res.json(updatedCourse);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Get All Users (Admin)
app.get('/api/users', protect, admin, async (req, res) => {
    try {
        const users = await User.find().sort({ registeredAt: -1 }).populate('enrolledCourses.course');
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get User by Email (Helper for Frontend)
app.get('/api/user', protect, async (req, res) => {
    const { email } = req.query;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    try {
        const user = await User.findOne({ email }).populate('enrolledCourses.course');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update User (Admin)
app.put('/api/users/:id', protect, admin, async (req, res) => {
    try {
        const { id } = req.params;
        const { fullName, email, mobile, password } = req.body;

        let updateData = { fullName, email, mobile };

        if (password && password.trim() !== '') {
            // STORE PASSWORD AS PLAIN TEXT (User Request)
            updateData.password = password;
        }

        const updatedUser = await User.findByIdAndUpdate(
            id,
            updateData,
            { new: true }
        );

        if (!updatedUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(updatedUser);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete User (Admin)
app.delete('/api/users/:id', protect, admin, async (req, res) => {
    try {
        const { id } = req.params;
        const deletedUser = await User.findByIdAndDelete(id);

        if (!deletedUser) {
            return res.status(404).json({ message: 'User not found' });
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
        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Generate random password if not provided
        const finalPassword = password || Math.random().toString(36).slice(-8);

        // STORE PASSWORD AS PLAIN TEXT (User Request)
        const user = await User.create({
            fullName,
            email,
            mobile,
            password: finalPassword
        });

        // Send Email with Password (Optional but good UX)
        // For now, just log it so we know what it is
        console.log(`[REGISTER] User registered: ${email}, Password: ${finalPassword}`);

        if (user) {
            // Generate Token
            const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'supersecret123', {
                expiresIn: '30d',
            });

            res.status(201).json({
                user: {
                    id: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    mobile: user.mobile,
                    role: user.role
                },
                token
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        console.error('Error saving user:', error);
        res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
});

app.get('/api/courses/:id', async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json({ message: 'Course not found' });
        res.json(course);
    } catch (err) {
        res.status(500).json({ message: err.message });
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
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Generate Random Password (8 characters)
        const password = Math.random().toString(36).slice(-8);

        // STORE AS PLAIN TEXT (User Request)
        user.password = password;
        await user.save();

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
        // Case-insensitive search and trim
        const user = await User.findOne({ email: { $regex: new RegExp(`^${email.trim()}$`, 'i') } });
        if (!user) {
            return res.status(404).json({ message: 'User not found. Please register.' });
        }

        // Generate Random Password (8 characters)
        const password = Math.random().toString(36).slice(-8);

        // STORE AS PLAIN TEXT (User Request)
        user.password = password;
        await user.save();

        // Send Email
        const mailOptions = {
            from: process.env.EMAIL_USER || 'admin@courseportal.com',
            to: email,
            subject: 'Password Reset Request',
            text: `Hello ${user.fullName},\n\nYour password has been reset. Your new password is: ${password}\n\nPlease login and change it if necessary.\n\nRegards,\nTeam`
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
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        if (!user.password) {
            return res.status(400).json({ message: 'Account not activated or no password set. Contact Admin.' });
        }

        // COMPARE PLAIN TEXT PASSWORD (User Request)
        if (user.password !== password) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Generate Token
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'supersecret123', {
            expiresIn: '30d',
        });

        res.json({
            message: 'Login successful',
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role
            },
            token
        });

    } catch (error) {
        console.error('CRITICAL LOGIN ERROR:', {
            message: error.message,
            stack: error.stack,
            dbState: mongoose.connection.readyState
        });
        res.status(500).json({ 
            message: 'Internal Server Error', 
            details: process.env.NODE_ENV === 'development' ? error.message : undefined 
        });
    }
});

// Enroll in Course (Simulate Payment)
app.post('/api/enroll', protect, async (req, res) => {
    const { userId, courseId } = req.body;

    if (!userId || !courseId) {
        return res.status(400).json({ message: 'User ID and Course ID are required.' });
    }

    // Authorization check: Admin can enroll anyone, Students can only enroll themselves
    if (req.user.role !== 'admin' && req.user._id.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to enroll this user.' });
    }

    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if already enrolled
        // Initialize enrolledCourses if undefined (for legacy users)
        if (!user.enrolledCourses) {
            user.enrolledCourses = [];
        }

        // Check if already enrolled (Updated for new schema)
        // Initialize enrolledCourses if undefined
        if (!user.enrolledCourses) {
            user.enrolledCourses = [];
        }

        const isEnrolled = user.enrolledCourses.some(enrollment =>
            (enrollment.course && enrollment.course.toString() === courseId) &&
            (enrollment.enrollmentType === req.body.enrollmentType || enrollment.enrollmentType === 'live') // If already has live, they have everything. If match, already enrolled.
        );

        if (isEnrolled) {
            return res.status(400).json({ message: 'User already enrolled in this course type.' });
        }

        // Push new enrollment object
        const course = await Course.findById(courseId);
        let finalAmountPaid = 0;

        if (req.body.amountPaid !== undefined) {
            finalAmountPaid = req.body.amountPaid;
        } else if (course) {
            // Determine price based on type
            const priceString = req.body.enrollmentType === 'live' ? (course.livePrice || course.price) : course.price;
            // Remove non-numeric chars (like $) and parse
            finalAmountPaid = parseFloat(priceString.replace(/[^0-9.]/g, '')) || 0;
        }

        // Calculate Expiry Date based on Course Validity
        let expiryDate = null;
        if (course && course.validity) {
            const validityDays = Number(course.validity);
            if (!isNaN(validityDays) && validityDays > 0) {
                const date = new Date();
                date.setDate(date.getDate() + validityDays);
                expiryDate = date;
            }
        }

        user.enrolledCourses.push({
            course: courseId,
            progress: 0,
            completedLectures: [],
            amountPaid: finalAmountPaid,
            enrollmentType: req.body.enrollmentType || 'recorded', // Default to recorded
            enrolledAt: new Date(),
            expiryDate: expiryDate
        });

        await user.save();

        // ---------------------------------------------------------
        // SEND PAYMENT CONFIRMATION EMAIL
        // ---------------------------------------------------------
        try {
            const course = await Course.findById(courseId);
            if (course) {
                const mailOptions = {
                    from: process.env.EMAIL_USER || 'admin@courseportal.com',
                    to: user.email,
                    subject: 'Payment Successful - Enrollment Confirmation',
                    text: `Hello ${user.fullName},\n\nPayment successfully received for the course: "${course.title}".\n\nYou have been enrolled successfully. Happy Learning!\n\nRegards,\nNim Academy Team`
                };

                // Log for debugging/simulation
                console.log(`[EMAIL SENDING] To: ${user.email}, Course: ${course.title}`);

                // Attempt to send email
                await transporter.sendMail(mailOptions);
                console.log(`[EMAIL SENT] Enrollment confirmation sent to ${user.email}`);
            }
        } catch (emailErr) {
            console.error('Error sending enrollment email:', emailErr);
            // Don't fail the request just because email failed
        }
        // ---------------------------------------------------------

        const populatedUser = await User.findById(userId).populate('enrolledCourses.course');
        res.status(200).json({ message: 'Enrollment successful', enrolledCourses: populatedUser.enrolledCourses });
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
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const enrollment = user.enrolledCourses.find(e => e.course && e.course.toString() === courseId);
        if (!enrollment) return res.status(404).json({ message: 'Enrollment not found' });

        if (enrollment.progress < 100) {
            return res.status(400).json({ message: 'Cannot request certificate until course is 100% complete.' });
        }

        enrollment.certificateStatus = 'Pending';
        await user.save();

        res.json({ message: 'Certificate requested successfully', certificateStatus: 'Pending' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update Course Progress (Mark Lecture Complete)
app.post('/api/progress', protect, async (req, res) => {
    const { userId, courseId, lectureId } = req.body; // lectureId could be title or unique ID

    try {
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const enrollment = user.enrolledCourses.find(e => e.course && e.course.toString() === courseId);
        if (!enrollment) return res.status(404).json({ message: 'Course enrollment not found' });

        // Add lecture to completed list if not already there
        if (!enrollment.completedLectures.includes(lectureId)) {
            enrollment.completedLectures.push(lectureId);

            // Calculate Progress %
            // We need to know total lectures count. 
            // Ideally validation happens here, but for now we trust frontend or fetch course
            const course = await Course.findById(courseId);
            let totalLectures = 0;
            if (course && course.curriculum) {
                course.curriculum.forEach(mod => {
                    totalLectures += mod.lectures ? mod.lectures.length : 0;
                });
            }
            // Fallback if curriculum not populated or complex: 
            // If totalLectures is 0 (missing data), prevent div by zero
            if (totalLectures > 0) {
                enrollment.progress = Math.round((enrollment.completedLectures.length / totalLectures) * 100);
            } else {
                // Fallback logic or just keep adding without precise % if metadata missing
                // For now, let's assume we want to update it.
            }
        }

        await user.save();
        res.json({ message: 'Progress updated', progress: enrollment.progress, completedLectures: enrollment.completedLectures });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get User Profile (with enrolled courses populated)
app.get('/api/users/:id', protect, async (req, res) => {
    try {
        const user = await User.findById(req.params.id).populate('enrolledCourses.course');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
