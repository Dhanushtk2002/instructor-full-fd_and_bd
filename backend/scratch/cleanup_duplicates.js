const { createClient } = require('@supabase/supabase-js');
const mongoose = require('mongoose');
const LiveClass = require('../models/LiveClass');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/registernow';

async function cleanup() {
    await mongoose.connect(mongoURI);
    console.log('Connected to MongoDB');

    const duplicates = [
        { wrong: '6125a92a-1617-4959-9c90-b53a82e4b3c1', right: '699298bfe70115a82cdc8873', title: 'Python Full Stack' },
        { wrong: 'f7cb9cd0-1a5f-4be6-8e8c-7a349a565787', right: '6996a621808b3365401343f0', title: 'Java Full Stack' },
        { wrong: '05669938-9ace-46bc-9751-fb38874e3be6', right: '6996a68e808b3365401343f7', title: 'MERN Full Stack' }
    ];

    for (const d of duplicates) {
        console.log(`Processing ${d.title}...`);
        
        // 1. Update Live Classes in MongoDB
        const result = await LiveClass.updateMany(
            { courseId: d.wrong },
            { courseId: d.right }
        );
        console.log(`  - Updated ${result.modifiedCount} live classes in MongoDB.`);

        // 2. Delete duplicate course from Supabase
        const { error } = await supabase
            .from('courses')
            .delete()
            .eq('id', d.wrong);
        
        if (error) {
            console.error(`  - Error deleting from Supabase: ${error.message}`);
        } else {
            console.log(`  - Deleted duplicate course from Supabase.`);
        }
    }

    await mongoose.disconnect();
    console.log('Done.');
}

cleanup().catch(console.error);
