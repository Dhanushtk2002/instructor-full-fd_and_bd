const { Client } = require('pg');
require('dotenv').config();

async function verifySchema() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log("✅ Connected to Database");

        // 1. Check Course IDs and Column Types
        console.log("\n📊 Table Structure (Courses):");
        const schemaRes = await client.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'courses' AND column_name = 'id';
        `);
        console.log(JSON.stringify(schemaRes.rows, null, 2));

        // 2. Check Sample Data
        console.log("\n📄 Sample Course Data (IDs):");
        const dataRes = await client.query(`SELECT id, title FROM courses LIMIT 5;`);
        console.log(JSON.stringify(dataRes.rows, null, 2));

        // 3. Check for specific MongoDB-style IDs
        console.log("\n🧪 Checking for MongoDB style IDs (24 chars):");
        const mongoIdRes = await client.query(`SELECT count(*) FROM courses WHERE length(id::text) = 24;`);
        console.log(`Count: ${mongoIdRes.rows[0].count}`);

    } catch (err) {
        console.error("❌ Schema Verification Failed:", err.message);
    } finally {
        await client.end();
    }
}

verifySchema();
