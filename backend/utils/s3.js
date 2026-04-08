const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');


let s3Client;

if (!process.env.AWS_REGION || !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY || !process.env.AWS_BUCKET_NAME) {
    console.error('AWS Credentials or Bucket Name missing in .env. S3 functionality will be disabled.');
} else {
    try {
        s3Client = new S3Client({
            region: process.env.AWS_REGION,
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
            }
        });
    } catch (err) {
        console.error('Failed to initialize S3 Client:', err);
    }
}

const generateUploadUrl = async (key, contentType) => {
    if (!s3Client) {
        console.error('S3 Client not initialized');
        return null;
    }
    const command = new PutObjectCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: key,
        ContentType: contentType
    });
    // URL expires in 5 minutes for upload
    return await getSignedUrl(s3Client, command, { expiresIn: 300 });
};

const generateViewUrl = async (key) => {
    // If it's a full URL (legacy or external), return as is
    if (key && (key.startsWith('http://') || key.startsWith('https://'))) {
        return key;
    }

    if (!s3Client) {
        console.error('S3 Client not initialized');
        return key; // Return the key as is if S3 disabled? Or null?
    }

    const command = new GetObjectCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: key
    });
    // URL expires in 1 hour for viewing
    return await getSignedUrl(s3Client, command, { expiresIn: 3600 });
};

module.exports = { s3Client, generateUploadUrl, generateViewUrl };
