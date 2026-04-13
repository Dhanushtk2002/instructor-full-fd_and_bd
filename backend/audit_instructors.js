const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function audit() {
    console.log("🧐 Auditing Instructors in Supabase...");
    const { data: instructors, error: instError } = await supabase.from('instructors').select('id, name');
    
    if (instError) {
        console.error("❌ Error fetching instructors:", instError.message);
        return;
    }

    console.log(`✅ Found ${instructors.length} instructors:`);
    instructors.forEach(i => console.log(`- [${i.id}] ${i.name}`));

    console.log("\n🧐 Auditing Courses for broken links...");
    const { data: courses, error: courseError } = await supabase.from('courses').select('id, title, instructor_id');
    
    if (courseError) {
        console.error("❌ Error fetching courses:", courseError.message);
        return;
    }

    const instructorIds = new Set(instructors.map(i => i.id));
    let brokenCount = 0;

    courses.forEach(c => {
        if (c.instructor_id && !instructorIds.has(c.instructor_id)) {
            console.log(`⚠️ Course "${c.title}" [ID: ${c.id}] has a BROKEN instructor_id: ${c.instructor_id}`);
            brokenCount++;
        }
    });

    console.log(`\nFound ${brokenCount} broken instructor links.`);
}

audit();
