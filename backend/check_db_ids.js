const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function checkIds() {
    console.log("🧐 Checking Courses in Supabase...");
    const { data: courses, error } = await supabase.from('courses').select('id, title, status');
    
    if (error) {
        console.error("❌ Error fetching courses:", error.message);
        return;
    }

    if (courses.length === 0) {
        console.log("⚠️ No courses found in the 'courses' table.");
    } else {
        console.log(`✅ Found ${courses.length} courses:`);
        courses.forEach(c => {
            console.log(`- ID: ${c.id} | Title: ${c.title} | Status: ${c.status}`);
        });
    }
}

checkIds();
