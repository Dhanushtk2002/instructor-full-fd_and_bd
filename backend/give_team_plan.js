const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: './backend/.env' });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function giveTeamPlan(email) {
    console.log(`Checking user ${email}...`);
    const { data: user, error } = await supabase.from('profiles').select('*').eq('email', email).single();
    if (error || !user) {
        console.error(`User ${email} not found`);
        return;
    }

    const enrolled = user.enrolled_courses || [];
    // Check if already has a team plan
    if (enrolled.some(e => e.planType === 'Team')) {
        console.log(`User ${email} already has a team plan`);
        return;
    }

    console.log(`Adding Team Plan to ${email}...`);
    enrolled.push({
        course: null, // Generic team plan
        planType: 'Team',
        enrolledAt: new Date().toISOString(),
        progress: 0
    });

    const { error: updateError } = await supabase
        .from('profiles')
        .update({ enrolled_courses: enrolled })
        .eq('id', user.id);

    if (updateError) console.error(updateError);
    else console.log(`Successfully gave Team Plan to ${email}`);
}

async function run() {
    await giveTeamPlan('ejsdx86566@minitts.net');
    await giveTeamPlan('hjpcn72865@minitts.net');
}

run();
