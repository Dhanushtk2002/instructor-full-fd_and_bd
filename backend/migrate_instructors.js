const { createClient } = require('@supabase/supabase-js');
const mongoose = require('mongoose');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// Define Instructor Schema for Mongo
const InstructorSchema = new mongoose.Schema({
    name: String,
    email: String,
    bio: String,
    expertise: String,
    image: String,
    joinedAt: { type: Date, default: Date.now }
});

const Instructor = mongoose.models.Instructor || mongoose.model('Instructor', InstructorSchema);

async function migrate() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ Connected to MongoDB");

        const instructors = await Instructor.find({});
        console.log(`🚀 Found ${instructors.length} instructors in MongoDB.`);

        for (const inst of instructors) {
            console.log(`📦 Migrating: ${inst.name}...`);
            const { error } = await supabase
                .from('instructors')
                .upsert({
                    id: inst._id.toString(),
                    name: inst.name,
                    email: inst.email,
                    bio: inst.bio,
                    expertise: inst.expertise,
                    image: inst.image,
                    joined_at: inst.joinedAt || new Date().toISOString()
                });

            if (error) {
                console.error(`❌ Error migrating ${inst.name}:`, error.message);
            }
        }

        console.log("✅ Instructor migration complete!");
    } catch (err) {
        console.error("❌ Migration failed:", err.message);
    } finally {
        await mongoose.disconnect();
    }
}

migrate();
