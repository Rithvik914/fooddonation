const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Donation = require('./models/Donation');

dotenv.config();

async function run() {
  await connectDB();

  const result = await Donation.updateMany(
    {
      $or: [
        { unit: { $exists: false } },
        { unit: null },
        { unit: '' },
      ],
    },
    { $set: { unit: 'Pieces' } }
  );

  console.log(`Matched ${result.matchedCount || result.n} donations, updated ${result.modifiedCount || result.nModified}`);
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});