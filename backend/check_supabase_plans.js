const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: './backend/.env' });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function check() {
    const { data, error } = await supabase.from('courses').select('title, status, plan_type');
    if (error) {
        console.error(error);
        return;
    }
    data.forEach(c => {
        console.log(`Title: ${c.title} | Status: ${c.status} | PlanType: ${c.plan_type}`);
    });
}

check();
