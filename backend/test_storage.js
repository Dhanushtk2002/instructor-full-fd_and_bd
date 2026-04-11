
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const supabaseUrl = 'https://qglyfzvynngbdfipspjj.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFnbHlmenZ5bm5nYmRmaXBzcGpqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU4MDIxMTQsImV4cCI6MjA5MTM3ODExNH0.OM-uumuWNiTxkilUuQn96-NQ06bUWpuQr3Z5ptEsex0';
const bucketName = 'course-assets';

async function testUpload() {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const testBuffer = Buffer.from('test contents');
    const fileName = `test-${Date.now()}.txt`;

    try {
        console.log('--- Supabase Storage Diagnostic ---');
        console.log(`1. Testing upload to bucket: ${bucketName}...`);
        
        const { data, error } = await supabase.storage
            .from(bucketName)
            .upload(fileName, testBuffer, {
                contentType: 'text/plain',
                upsert: true
            });

        if (error) {
            console.log('❌ UPLOAD FAILED');
            console.log('Error Message:', error.message);
            console.log('Error Status:', error.status);
            console.log('Full Error Object:', JSON.stringify(error, null, 2));

            if (error.message.includes('Bucket not found')) {
                console.log('\n💡 SUGGESTION: The bucket "course-assets" does not exist. Please create it in the Supabase Dashboard -> Storage.');
            } else if (error.message.includes('new row violates row-level security policy')) {
                console.log('\n💡 SUGGESTION: Row-Level Security (RLS) is blocking the upload. You need to add an INSERT policy to the "objects" table in the "storage" schema.');
            }
        } else {
            console.log('✅ UPLOAD SUCCESSFUL!');
            console.log('File Path:', data.path);
            
            const { data: publicData } = supabase.storage.from(bucketName).getPublicUrl(fileName);
            console.log('Public URL:', publicData.publicUrl);
            
            console.log('\n2. Cleaning up...');
            await supabase.storage.from(bucketName).remove([fileName]);
            console.log('✅ Cleanup Successful!');
        }
    } catch (err) {
        console.error('❌ SYSTEM ERROR:', err);
    }
}

testUpload();
