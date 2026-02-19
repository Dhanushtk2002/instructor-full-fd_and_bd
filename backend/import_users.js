const mongoose = require('mongoose');
const User = require('./models/User');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/registernow';

// Path to legacy users.json
// Adjust path relative to where this script is run (backend dir)
const legacyUsersPath = path.join(__dirname, '../../registerpage-studport/backend/users.json');

mongoose.connect(mongoURI)
    .then(async () => {
        console.log('Connected to DB');

        if (!fs.existsSync(legacyUsersPath)) {
            console.error('Legacy users file not found at:', legacyUsersPath);
            mongoose.connection.close();
            return;
        }

        const rawData = fs.readFileSync(legacyUsersPath);
        const legacyUsers = JSON.parse(rawData);

        console.log(`Found ${legacyUsers.length} users in legacy file.`);

        let addedCount = 0;
        let skippedCount = 0;

        for (const u of legacyUsers) {
            // Check if user exists
            const existing = await User.findOne({ email: u.email });
            if (existing) {
                console.log(`Skipping existing user: ${u.email}`);
                skippedCount++;
            } else {
                try {
                    const newUser = new User({
                        fullName: u.fullName,
                        email: u.email,
                        mobile: u.mobile,
                        registeredAt: u.registeredAt // Keep original registration date
                    });
                    await newUser.save();
                    console.log(`Imported user: ${u.email}`);
                    addedCount++;
                } catch (err) {
                    console.error(`Failed to import ${u.email}:`, err.message);
                }
            }
        }

        console.log(`\nImport Summary:`);
        console.log(`Total processed: ${legacyUsers.length}`);
        console.log(`Added: ${addedCount}`);
        console.log(`Skipped (Duplicate): ${skippedCount}`);

        mongoose.connection.close();
    })
    .catch(err => {
        console.error(err);
        mongoose.connection.close();
    });
