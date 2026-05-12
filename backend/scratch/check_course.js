const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function checkCourse() {
    const courseId = process.argv[2];
    if (!courseId) {
        console.log("Usage: node check_course.js <courseId>");
        return;
    }

    const { data: course, error } = await supabase.from('courses').select('*').eq('id', courseId).maybeSingle();
    if (error) {
        console.error(error);
        return;
    }

    if (course) {
        console.log(`Course Found: ${course.title} (Status: ${course.status})`);
    } else {
        console.log("Course NOT found.");
    }
}

checkCourse();
