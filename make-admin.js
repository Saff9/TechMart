import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from './src/models/user.model.js';

const makeAdmin = async () => {
  try {

    await mongoose.connect(process.env.MONGOOSE_URI);
    console.log('✅ Connected to database');

    const emailToPromote = 'admin@techmart.com';
    const user = await User.findOne({ email: emailToPromote });

    if (!user) {
      console.log(`❌ User with email ${emailToPromote} not found. Did you register them first?`);
      process.exit(1);
    }

    //role admin
    user.role = 'admin';
    await user.save();

    console.log(`-> SUCCESS! ${user.name} is now an ADMIN.`);
    console.log(`<- Please log in again to get a new token with the "admin" role.`);

  } catch (error) {
    console.error('>-< Error:', error.message);
  } finally {
    
    await mongoose.disconnect();
    process.exit(0);
  }
};

makeAdmin();
