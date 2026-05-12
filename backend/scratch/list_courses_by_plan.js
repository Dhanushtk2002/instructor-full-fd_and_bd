const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function listTeamCourses() {
    const { data: courses, error } = await supabase.from('courses').select('id, title, plan_type, status');
    if (error) {
        console.error(error);
        return;
    }

    console.log("Team Courses (plan_type === 'Team'):");
    courses.filter(c => c.plan_type === 'Team').forEach(c => {
        console.log(` - ${c.title} (${c.id}) [${c.status}]`);
    });

    console.log("\nIndividual Courses:");
    courses.filter(c => c.plan_type !== 'Team').forEach(c => {
        console.log(` - ${c.title} (${c.id}) [${c.status}]`);
    });
}

listTeamCourses();
