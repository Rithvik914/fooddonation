const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Donation = require('./models/Donation');

dotenv.config();

async function run() {
  await connectDB();
  const result = await Donation.updateMany(
    { remainingQuantity: { $exists: false } },
    [{ $set: { remainingQuantity: '$quantity' } }]
  );
  console.log(`Matched ${result.matchedCount || 0} donations, updated ${result.modifiedCount || 0}`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});