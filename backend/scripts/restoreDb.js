// Puts a backup made by backupDb.js back into the database.
//
//   npm run restore:db -- backups/aram-2026-12-07-10-00-00            (shows what would change, changes nothing)
//   npm run restore:db -- backups/aram-2026-12-07-10-00-00 --yes      (replaces those collections with the backup)
//
// Only the collections inside the backup folder are replaced; other collections are left alone.
// A fresh backup of the current data is taken automatically before anything is replaced.
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
process.env.MONGODB_URI = require('../config/devDatabase').selectDatabase() || '';
const mongoose = require('mongoose');

const { EJSON } = mongoose.mongo.BSON;

async function run() {
  const folderArg = process.argv.slice(2).find((a) => !a.startsWith('--'));
  const confirmed = process.argv.includes('--yes');
  if (!folderArg) throw new Error('Give the backup folder, e.g. npm run restore:db -- backups/aram-2026-12-07-10-00-00');
  const dir = path.resolve(process.cwd(), folderArg);
  if (!fs.existsSync(path.join(dir, '_info.json'))) throw new Error(`Not a backup folder: ${dir}`);
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set in backend/.env');

  const info = JSON.parse(fs.readFileSync(path.join(dir, '_info.json'), 'utf8'));
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  const db = mongoose.connection.db;

  console.log(`Backup:   ${info.database} (${info.createdAt})`);
  console.log(`Database: ${db.databaseName}`);
  if (info.database !== db.databaseName) {
    console.log('Note: the backup came from a different database name.');
  }
  for (const [name, count] of Object.entries(info.collections)) {
    const current = await db.collection(name).countDocuments();
    console.log(`  ${name}: now ${current} -> backup ${count}`);
  }

  if (!confirmed) {
    console.log('\nNothing changed. Add --yes to replace these collections with the backup.');
    return;
  }

  await mongoose.disconnect();
  console.log('\nTaking a safety backup of the current data first...');
  execFileSync(process.execPath, [path.join(__dirname, 'backupDb.js')], { stdio: 'inherit', env: process.env });
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });

  for (const name of Object.keys(info.collections)) {
    const docs = EJSON.parse(fs.readFileSync(path.join(dir, `${name}.json`), 'utf8'), { relaxed: false });
    const collection = mongoose.connection.db.collection(name);
    await collection.deleteMany({});
    if (docs.length) await collection.insertMany(docs, { ordered: false });
    console.log(`  restored ${name}: ${docs.length}`);
  }
  console.log('Restore finished.');
}

run()
  .catch((error) => { console.error('Restore failed:', error.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
