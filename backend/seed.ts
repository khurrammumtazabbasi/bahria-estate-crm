import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from './src/models/User';
import Lead from './src/models/Lead';
import CsvBatch from './src/models/CsvBatch';
import { hashPassword } from './src/utils/password';

// Seed database with only the default Director / CEO account
const seedData = async (): Promise<void> => {
  try {
    const uri = process.env.MONGODB_URI || '';
    await mongoose.connect(uri);
    console.log('[Seed] Connected to MongoDB Atlas.');

    // Clear existing collections
    await User.deleteMany();
    await Lead.deleteMany();
    await CsvBatch.deleteMany();
    console.log('[Seed] Cleaned existing collections.');

    // Hash default password using shared helper
    const hashedPassword = await hashPassword('Admin@1234');

    // Create default CEO (Admin)
    const ceo = await User.create({
      name: 'Director / CEO',
      email: 'ceo@bahriaestate.pk',
      password: hashedPassword,
      role: 'admin',
      branch: 'Head Office, Sector C Commercial, Bahria Town Lahore',
      phone: '0300-8451928'
    });
    console.log(`[Seed] Created Default CEO: ${ceo.name} (${ceo.email})`);

    process.exit(0);
  } catch (error) {
    console.error('[Seed] Error:', error);
    process.exit(1);
  }
};

seedData();
