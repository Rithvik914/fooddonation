// Run this file manually (node sampleData.js) to seed sample users and donations
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Donation = require('./models/Donation');
const bcrypt = require('bcryptjs');

dotenv.config();

async function seed() {
  await connectDB();
  await User.deleteMany();
  await Donation.deleteMany();

  const salt = await bcrypt.genSalt(10);
  const adminPass = await bcrypt.hash('adminpass', salt);
  const donorPass = await bcrypt.hash('donorpass', salt);
  const volPass = await bcrypt.hash('volpass', salt);

  const admin = await User.create({ name: 'Admin', email: 'admin@example.com', password: adminPass, role: 'admin', location: 'CityA' });
  const donor = await User.create({ name: 'Donor One', email: 'donor@example.com', password: donorPass, role: 'donor', location: 'CityA' });
  const vol = await User.create({ name: 'Volunteer One', email: 'volunteer@example.com', password: volPass, role: 'volunteer', location: 'CityA', 'Accepted Requests': 5 });

  await Donation.create({ donor: donor._id, donorName: donor.name, foodType: 'Vegetables', quantity: 50, unit: 'Pieces', location: 'CityA', pickupTime: new Date(), expiryTime: new Date(Date.now()+1000*60*60*24), priority: 'Normal' });
  await Donation.create({ donor: donor._id, donorName: donor.name, foodType: 'Canned Goods', quantity: 200, unit: 'Litres', location: 'CityB', pickupTime: new Date(), expiryTime: new Date(Date.now()+1000*60*60*2), priority: 'High Urgency' });

  console.log('Seeded sample data');
  process.exit();
}

seed().catch(err => console.error(err));
