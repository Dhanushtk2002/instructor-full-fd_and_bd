const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function migrateTeamSubs() {
    console.log("🚀 Starting Team Subscription Migration...");

    try {
        const { data: users, error } = await supabase.from('profiles').select('*');
        if (error) {
            console.error("❌ Error fetching profiles:", error.message);
            return;
        }

        console.log(`📊 Found ${users.length} users. Checking for team enrollments...`);

        let migratedCount = 0;
        let skippedCount = 0;

        for (const user of users) {
            const teamSubs = (user.enrolled_courses || []).filter(e => e.planType === 'Team');
            
            for (const sub of teamSubs) {
                // Check if already exists to avoid duplicates
                const { data: existing } = await supabase
                    .from('team_subscriptions')
                    .select('id')
                    .eq('user_id', user.id)
                    .eq('enrolled_at', sub.enrolledAt)
                    .maybeSingle();

                if (!existing) {
                    const contact = sub.contactDetails || {};
                    const { error: insertErr } = await supabase.from('team_subscriptions').insert([{
                        user_id: user.id,
                        full_name: contact.name || user.full_name || 'System Migrated',
                        email: contact.email || user.email || 'unknown@system.com',
                        phone: contact.phone || user.mobile || '',
                        amount_paid: sub.amountPaid || 0,
                        seat_count: sub.seatCount || 1,
                        plan_type: 'Team',
                        enrolled_at: sub.enrolledAt || new Date()
                    }]);

                    if (insertErr) {
                        console.error(`  ❌ Failed to migrate for ${user.email}:`, insertErr.message);
                    } else {
                        console.log(`  ✅ Migrated: ${user.email} (${sub.enrolledAt})`);
                        migratedCount++;
                    }
                } else {
                    skippedCount++;
                }
            }
        }

        console.log("\n✨ Migration Finished!");
        console.log(`✅ Total Migrated: ${migratedCount}`);
        console.log(`⏩ Already Exist: ${skippedCount}`);

    } catch (err) {
        console.error("❌ Critical Migration Error:", err.message);
    }
}

migrateTeamSubs();
