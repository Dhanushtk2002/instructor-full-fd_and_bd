const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkUser() {
    const email = 'ejsdx86566@minitts.net';
    console.log(`Checking Supabase for email: ${email}`);

    const { data: user, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', email)
        .single();

    if (error) {
        console.error('Error fetching user:', error.message);
        return;
    }

    if (!user) {
        console.log('User not found in Supabase.');
        return;
    }

    console.log(`User Found: ${user.full_name} (${user.id})`);
    console.log('Enrolled Courses (Raw):', JSON.stringify(user.enrolled_courses, null, 2));

    if (user.enrolled_courses && user.enrolled_courses.length > 0) {
        const courseIds = user.enrolled_courses.map(e => e.course).filter(id => !!id);
        if (courseIds.length > 0) {
            const { data: courses, error: coursesError } = await supabase
                .from('courses')
                .select('id, title')
                .in('id', courseIds);
            
            if (coursesError) {
                console.error('Error fetching course details:', coursesError.message);
            } else {
                console.log('Enrolled Course Details:');
                courses.forEach(c => {
                    console.log(`  - ${c.id} (${c.title})`);
                });
            }
        }
    }

    console.log('\nAll Live Classes (MongoDB):');
    // I'll just check live classes via the API or another script if needed, 
    // but I already saw them in the previous script output.
}

checkUser();
