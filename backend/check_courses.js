const axios = require('axios');

async function checkCourses() {
    try {
        const res = await axios.get('http://localhost:5001/api/courses');
        res.data.forEach(c => {
            console.log(`Title: ${c.title} | PlanType: ${c.planType}`);
        });
    } catch (err) {
        console.error(err.message);
    }
}

checkCourses();
