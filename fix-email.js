import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from './src/models/user.model.js';

const fixEmail = async () => {
  try {

    const dbUri = process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DATABASE_URL || process.env.MONGOOSE_URI;

    if (!dbUri) {
      console.error('❌ ERROR: Database URL not found in .env file!');
      console.error('Please check your .env file for the correct variable name.');
      process.exit(1);
    }

    await mongoose.connect(dbUri);
    console.log('✅ Connected to database');


    const user = await User.findOne({ email: 'emai.' });

    if (user) {
      // Update it to the email WITH dots
      user.email = 'email';
      await user.save();
      console.log('🎉 SUCCESS! Email updated to: email');
    } else {
      console.log('❌ User with email "jomefarit14@gmail.com" not found.');
      console.log('Please check your database to see what the exact email string is.');
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

fixEmail();
