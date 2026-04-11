/**
 * MongoDB Data Migration Script
 * Transfers all data from local MongoDB to MongoDB Atlas
 *
 * Run with: node migrate.js
 */
const mongoose = require('mongoose');

const LOCAL_URI = process.env.LOCAL_URI || 'mongodb://localhost:27017/registernow';
const ATLAS_URI = process.env.ATLAS_URI || 'mongodb+srv://nimtech:nimtech123@nimtech.c5xnbox.mongodb.net/registernow';

// Collections to migrate
const COLLECTIONS = [
    'users',
    'courses',
    'instructors',
    'achievements',
    'coupons',
    'liveclasses',
    'settings',
    'useractivities',
    'certificates',
];

async function migrate() {
    console.log('🚀 Starting MongoDB migration...\n');

    // Connect to both databases
    const localConn = await mongoose.createConnection(LOCAL_URI).asPromise();
    const atlasConn = await mongoose.createConnection(ATLAS_URI).asPromise();

    console.log('✅ Connected to LOCAL MongoDB');
    console.log('✅ Connected to ATLAS MongoDB\n');

    let totalMigrated = 0;

    for (const collectionName of COLLECTIONS) {
        try {
            // Get all documents from local collection
            const localCollection = localConn.collection(collectionName);
            const atlasCollection = atlasConn.collection(collectionName);

            const docs = await localCollection.find({}).toArray();

            if (docs.length === 0) {
                console.log(`⚠️  [${collectionName}] — No documents found, skipping.`);
                continue;
            }

            // Delete existing data in Atlas to avoid duplicates
            await atlasCollection.deleteMany({});

            // Insert all documents into Atlas
            const result = await atlasCollection.insertMany(docs);
            totalMigrated += result.insertedCount;
            console.log(`✅ [${collectionName}] — Migrated ${result.insertedCount} documents`);
        } catch (err) {
            console.error(`❌ [${collectionName}] — Error: ${err.message}`);
        }
    }

    console.log(`\n🎉 Migration Complete! Total documents migrated: ${totalMigrated}`);
    await localConn.close();
    await atlasConn.close();
    console.log('🔒 Connections closed.');
    process.exit(0);
}

migrate().catch((err) => {
    console.error('❌ Migration failed:', err);
    process.exit(1);
});
