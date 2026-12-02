// Creates or updates a staff account (admin or cashier) without touching other users.
//
//   STAFF_PASSWORD='a-strong-password' node scripts/createStaff.js --role admin --email owner@example.com --name "Owner"
//   STAFF_PASSWORD='a-strong-password' node scripts/createStaff.js --role cashier --email cashier@example.com --name "Cashier"
//
// The password is read from the STAFF_PASSWORD environment variable so it never ends up in shell history files.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
// ARAM_DEV_DB=1 targets the local development database instead of MONGODB_URI.
process.env.MONGODB_URI = require('../config/devDatabase').selectDatabase() || '';
const mongoose = require('mongoose');
const User = require('../models/User');

const arg = (name) => {
  const index = process.argv.indexOf(`--${name}`);
  return index > -1 ? process.argv[index + 1] : undefined;
};

async function run() {
  const role = arg('role');
  const email = String(arg('email') || '').trim().toLowerCase();
  const name = String(arg('name') || '').trim() || (role === 'admin' ? 'Admin' : 'Cashier');
  const password = process.env.STAFF_PASSWORD || '';

  if (!['admin', 'cashier'].includes(role)) throw new Error('--role must be admin or cashier');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('--email is required');
  if (password.length < 10) throw new Error('Set STAFF_PASSWORD (at least 10 characters)');
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set in backend/.env');

  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  const existing = await User.findOne({ email });
  const user = existing || new User({ email });
  user.name = name;
  user.role = role;
  user.password = password;
  user.isActive = true;
  user.isVerified = true;
  await user.save();
  console.log(`${existing ? 'Updated' : 'Created'} ${role}: ${email}`);
}

run()
  .catch((error) => { console.error(error.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
