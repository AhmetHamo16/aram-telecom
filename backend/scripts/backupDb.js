// Saves every collection of the store database to JSON files on this computer.
//
//   npm run backup:db                  -> backups/<database>-<date-time>/
//   ARAM_DEV_DB=1 npm run backup:db    -> backs up the local development database
//
// The files keep ObjectIds and dates (Extended JSON), so restoreDb.js can put them back exactly.
// Backups contain customer data: keep them private and out of git (backups/ is ignored).
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
process.env.MONGODB_URI = require('../config/devDatabase').selectDatabase() || '';
const mongoose = require('mongoose');

const { EJSON } = mongoose.mongo.BSON;
const stamp = () => new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);

async function run() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set in backend/.env');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  const db = mongoose.connection.db;
  const dir = path.join(__dirname, '..', '..', 'backups', `${db.databaseName}-${stamp()}`);
  fs.mkdirSync(dir, { recursive: true });

  const collections = (await db.listCollections({}, { nameOnly: true }).toArray())
    .map((c) => c.name)
    .filter((name) => !name.startsWith('system.'))
    .sort();

  const summary = {};
  for (const name of collections) {
    const docs = await db.collection(name).find({}).toArray();
    fs.writeFileSync(path.join(dir, `${name}.json`), EJSON.stringify(docs, null, 0, { relaxed: false }));
    summary[name] = docs.length;
  }
  fs.writeFileSync(path.join(dir, '_info.json'), JSON.stringify({
    database: db.databaseName, createdAt: new Date().toISOString(), collections: summary,
  }, null, 2));

  console.log(`Backup saved: ${dir}`);
  for (const [name, count] of Object.entries(summary)) console.log(`  ${name}: ${count}`);
}

run()
  .catch((error) => { console.error('Backup failed:', error.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
