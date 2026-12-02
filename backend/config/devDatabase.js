const localUri = 'mongodb://127.0.0.1:27019/aram_dev';

// ARAM_DEV_DB=1 switches the API to a local development database.
// PHONEPRO_DEV_DB is still accepted for older local setups.
const isDevDatabase = (env = process.env) => env.ARAM_DEV_DB === '1' || env.PHONEPRO_DEV_DB === '1';

function selectDatabase(env = process.env) {
  if (!isDevDatabase(env)) return env.MONGODB_URI;
  if (env.NODE_ENV === 'production') throw new Error('Development database disabled in production');
  return localUri;
}

module.exports = { localUri, isDevDatabase, selectDatabase };
