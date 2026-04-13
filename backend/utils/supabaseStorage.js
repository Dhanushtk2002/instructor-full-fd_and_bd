
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL ? process.env.SUPABASE_URL.trim() : null;
const supabaseKey = process.env.SUPABASE_KEY ? process.env.SUPABASE_KEY.trim() : null;
const bucketName = 'course-assets';
const videoBucketName = 'course-videos';

if (!supabaseUrl) {
    console.error('❌ CRITICAL: SUPABASE_URL is missing in environment variables!');
}
if (!supabaseKey) {
    console.error('❌ CRITICAL: SUPABASE_KEY is missing in environment variables!');
}
if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Cloud storage will be disabled because of missing credentials.');
}

let supabase = null;
if (supabaseUrl && supabaseKey) {
    try {
        supabase = createClient(supabaseUrl, supabaseKey);
    } catch (err) {
        console.error('❌ Failed to initialize Supabase client:', err.message);
    }
}

const uploadFile = async (fileBuffer, fileName, mimeType) => {
    try {
        if (!supabase) {
            console.error('❌ CLOUD STORAGE FAILED: Supabase client is not initialized. Please add SUPABASE_URL and SUPABASE_KEY to your Render Environment variables.');
            return null;
        }

        console.log(`📡 Attempting to upload ${fileName} to Supabase bucket: ${bucketName}...`);
        const filePath = `${Date.now()}-${fileName}`;

        const { data, error } = await supabase.storage
            .from(bucketName)
            .upload(filePath, fileBuffer, {
                contentType: mimeType,
                upsert: true
            });

        if (error) {
            console.error('❌ SUPABASE CLOUD ERROR:', error.message);
            if (error.message.includes('Bucket not found')) {
                console.error(`💡 SUGGESTION: The bucket "${bucketName}" does not exist. Please create it in Supabase Dashboard -> Storage.`);
            } else if (error.message.includes('new row violates row-level security policy')) {
                console.error('💡 SUGGESTION: Row-Level Security (RLS) is blocking the upload. Set the bucket to PUBLIC and add an INSERT policy.');
            }
            throw error;
        }

        console.log('✅ Supabase Upload Successful:', data.path);

        // Get public URL
        const { data: publicData } = supabase.storage
            .from(bucketName)
            .getPublicUrl(filePath);

        return publicData.publicUrl;

    } catch (err) {
        console.error('❌ SUPABASE_STORAGE_SYSTEM_ERROR:', err.message);
        if (err.stack) console.error(err.stack);
        return { error: err.message };
    }
};

const uploadVideo = async (filePath, fileName, mimeType) => {
    const fs = require('fs');
    try {
        if (!supabase) {
            console.error('❌ CLOUD STORAGE FAILED: Supabase client is not initialized.');
            return null;
        }

        console.log(`📡 Attempting to upload video ${fileName} to Supabase bucket: ${videoBucketName}...`);
        const remotePath = `${Date.now()}-${fileName}`;
        const fileStream = fs.createReadStream(filePath);

        const { data, error } = await supabase.storage
            .from(videoBucketName)
            .upload(remotePath, fileStream, {
                contentType: mimeType,
                duplex: 'half',
                upsert: true
            });

        if (error) {
            console.error('❌ SUPABASE VIDEO ERROR:', error.message);
            if (error.message.includes('Bucket not found')) {
                console.error(`💡 SUGGESTION: The bucket "${videoBucketName}" does not exist. Please create it in Supabase Dashboard.`);
            }
            throw error;
        }

        console.log('✅ Supabase Video Upload Successful:', data.path);

        const { data: publicData } = supabase.storage
            .from(videoBucketName)
            .getPublicUrl(remotePath);

        return publicData.publicUrl;

    } catch (err) {
        console.error('❌ SUPABASE_VIDEO_SYSTEM_ERROR:', err.message);
        return { error: err.message };
    }
};

module.exports = { uploadFile, uploadVideo };
