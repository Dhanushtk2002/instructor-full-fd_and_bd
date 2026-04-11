
const { Client } = require('pg');
const connectionString = 'postgresql://postgres.qglyfzvynngbdfipspjj:nimtech@123@aws-1-ap-northeast-1.pooler.supabase.com:5432/postgres';

async function diagnose() {
    const client = new Client({
        connectionString: connectionString,
        ssl: {
            rejectUnauthorized: false
        }
    });

    try {
        console.log('--- Supabase Diagnostic ---');
        console.log('1. Connecting to PostgreSQL...');
        await client.connect();
        console.log('✅ Connection Successful!');

        console.log('\n2. Checking Current Time...');
        const timeRes = await client.query('SELECT NOW()');
        console.log('✅ Current Time:', timeRes.rows[0].now);

        console.log('\n3. Checking Permissions (Attempting to create a temporary test table)...');
        // This is safe because we will drop it immediately
        await client.query('CREATE TABLE IF NOT EXISTS _antigravity_test_table (id serial PRIMARY KEY, test_val text)');
        console.log('✅ Table Creation Successful! (Permissions are OK)');

        console.log('\n4. Cleaning up...');
        await client.query('DROP TABLE _antigravity_test_table');
        console.log('✅ Cleanup Successful!');

        console.log('\n--- DIAGNOSIS: ALL SYSTEMS OPERATIONAL ---');
        console.log('If you are unable to create tables in the Supabase Dashboard, it might be a UI issue or a specific SQL syntax error in your query.');

    } catch (err) {
        console.log('\n❌ DIAGNOSIS FAILED');
        console.log('-------------------');
        console.log('Error Code:', err.code);
        console.log('Error Message:', err.message);
        
        if (err.code === '28P01') {
            console.log('\n💡 SUGGESTION: Invalid password. Please double-check your Supabase database password.');
        } else if (err.code === '42501') {
            console.log('\n💡 SUGGESTION: Insufficient privilege. Your database user does not have permission to create tables.');
        } else if (err.message.includes('ECONNREFUSED')) {
            console.log('\n💡 SUGGESTION: Connection refused. Ensure your database is active and the host/port is correct.');
        } else if (err.message.includes('authentication failed')) {
            console.log('\n💡 SUGGESTION: Authentication failed. This is usually due to a wrong password or username.');
        }
    } finally {
        await client.end();
    }
}

diagnose();
