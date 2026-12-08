require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Customer = require('./models/Customer');
const Hub = require('./models/Hub');

const SEED_HUBS = [
  {
    name: 'Vadodara Central Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Ahmedabad West Hub',
    city: 'Ahmedabad',
    pincode: '380015',
    isOperational: true,
  },
  {
    name: 'Surat Ring Road Hub',
    city: 'Surat',
    pincode: '395002',
    isOperational: false,
  },
];

async function runSeed() {
  try {
    await connectDB();

    for (const hubData of SEED_HUBS) {
      await Hub.findOneAndUpdate(
        { name: hubData.name, pincode: hubData.pincode },
        { $setOnInsert: hubData },
        { upsert: true, new: true, runValidators: true }
      );
    }

    const existingAgent = await Customer.findOne({ email: 'agent@swiftparcel.com' });
    if (!existingAgent) {
      const agentPasswordHash = await bcrypt.hash('Agent@123', 10);
      await Customer.create({
        name: 'Riya Shah',
        email: 'agent@swiftparcel.com',
        password: agentPasswordHash,
        phone: '9876501234',
        role: 'agent',
      });
    }

    const existingCustomer = await Customer.findOne({ email: 'customer@swiftparcel.com' });
    if (!existingCustomer) {
      const customerPasswordHash = await bcrypt.hash('Customer@123', 10);
      await Customer.create({
        name: 'Aarav Patel',
        email: 'customer@swiftparcel.com',
        password: customerPasswordHash,
        phone: '9876543210',
        role: 'customer',
      });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    console.log(`Seed complete. Total hubs in DB: ${hubs.length}`);
    hubs.forEach((h) => {
      console.log(` - ${h.name} (${h.city}, ${h.pincode}) | operational=${h.isOperational}`);
    });
    console.log('Seeded accounts: customer@swiftparcel.com / Customer@123, agent@swiftparcel.com / Agent@123');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
