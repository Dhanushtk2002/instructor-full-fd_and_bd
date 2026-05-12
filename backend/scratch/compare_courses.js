const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function compare() {
    const { data: courses, error } = await supabase
        .from('courses')
        .select('id, title, curriculum')
        .in('id', ['699298bfe70115a82cdc8873', '6125a92a-1617-4959-9c90-b53a82e4b3c1']);

    if (error) {
        console.error(error);
        return;
    }

    courses.forEach(c => {
        console.log(`Course: ${c.title} (${c.id})`);
        console.log(`Modules: ${c.curriculum ? c.curriculum.length : 0}`);
        console.log('---');
    });
}

compare();
