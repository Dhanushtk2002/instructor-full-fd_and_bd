const axios = require('axios');
const jwt = require('jsonwebtoken');

const API_URL = 'http://localhost:5000/api';
const ADMIN_ID = '699d2dd0e86549a2595c2c4e';
const JWT_SECRET = 'supersecret123';

async function testUpdate() {
    try {
        // 1. Get a course to update
        const coursesRes = await axios.get(`${API_URL}/courses`);
        if (coursesRes.data.length === 0) {
            console.log("No courses found.");
            return;
        }
        const course = coursesRes.data[0];
        console.log(`Testing update for: ${course.title} (${course._id})`);

        // 2. Mock a token
        const token = jwt.sign({ id: ADMIN_ID }, JWT_SECRET, { expiresIn: '30d' });

        // Actually, let's get a real token by "logging in" if possible, or just use the secret if we know the ID.
        // I know from list_users that admin role users exist.

        // 3. Perform update
        const payload = { ...course };
        // Simulate the AddCourseModal logic
        delete payload.curriculumJson;

        // POTENTIAL BUG: Empty instructorId failing ObjectId validation
        payload.instructorId = "";
        payload.validity = "";

        try {
            const updateRes = await axios.put(`${API_URL}/courses/${course._id}`, payload, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            console.log("Update Response Status:", updateRes.status);
            console.log("Update Response Data:", updateRes.data);
        } catch (err) {
            console.error("Update Failed!");
            if (err.response) {
                console.error("Status:", err.response.status);
                console.error("Message:", err.response.data.message);
            } else {
                console.error("Error:", err.message);
            }
        }

    } catch (error) {
        console.error("Test setup failed:", error.message);
    }
}

testUpdate();
