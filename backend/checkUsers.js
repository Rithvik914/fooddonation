const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');

dotenv.config();

async function run(){
  await connectDB();
  const users = await User.find().lean();
  users.forEach(u => console.log(`${u.email} | role=${u.role} | pwd=${u.password ? 'hashed' : 'MISSING'}`));
  process.exit(0);
}

run().catch(err=>{console.error(err); process.exit(1);});
