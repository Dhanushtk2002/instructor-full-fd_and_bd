const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function findTeamUsers() {
    const { data: users, error } = await supabase.from('profiles').select('id, email, full_name, enrolled_courses');
    if (error) {
        console.error(error);
        return;
    }

    const teamUsers = users.filter(u => u.enrolled_courses?.some(e => e.planType === 'Team'));
    console.log(`Found ${teamUsers.length} team users:`);
    teamUsers.forEach(u => {
        console.log(`User: ${u.full_name} (${u.email})`);
        const teamEnrollments = u.enrolled_courses.filter(e => e.planType === 'Team');
        teamEnrollments.forEach(e => {
            console.log(`  - Plan: ${e.planType}, Course: ${e.course || 'NULL'}, Seats: ${e.seatCount}`);
        });
    });
}

findTeamUsers();
