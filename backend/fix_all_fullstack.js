const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: './backend/.env' });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function fixAll() {
    console.log("Updating all Full Stack courses to Team plan...");
    const { data, error } = await supabase
        .from('courses')
        .select('id, title')
        .ilike('title', '%Full Stack%');
    
    if (error) {
        console.error(error);
        return;
    }

    for (const c of data) {
        console.log(`Updating ${c.title}...`);
        await supabase.from('courses').update({ plan_type: 'Team', status: 'Published' }).eq('id', c.id);
    }
    console.log("Done.");
}

fixAll();
