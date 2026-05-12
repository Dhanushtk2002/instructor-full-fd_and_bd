const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: './backend/.env' });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function fix() {
    const coursesToTeam = ["Python Full Stack", "MERN Full Stack", "Java Full Stack"];
    
    for (const title of coursesToTeam) {
        console.log(`Setting ${title} to Team...`);
        const { data, error } = await supabase
            .from('courses')
            .update({ plan_type: 'Team' })
            .eq('title', title);
        
        if (error) console.error(`Error updating ${title}:`, error);
        else console.log(`Updated ${title}`);
    }

    // Also handle the lowercase one if it exists
    console.log("Setting lowercase 'python full stack' to Team...");
    await supabase.from('courses').update({ plan_type: 'Team' }).eq('title', 'python full stack');
}

fix();
