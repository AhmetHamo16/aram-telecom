const parseOrigins = (value) =>
  String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const developmentOrigins = ['localhost', '127.0.0.1'].flatMap((host) =>
  [5173, 5178].map((port) => `http://${host}:${port}`)
);

const validateEnv = () => {
  const missing = [];

  ['MONGODB_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET'].forEach((key) => {
    if (!process.env[key]) {
      missing.push(key);
    }
  });

  const configured = process.env.CORS_ORIGINS !== undefined
    ? parseOrigins(process.env.CORS_ORIGINS)
    : [...parseOrigins(process.env.CLIENT_URLS), ...parseOrigins(process.env.CLIENT_URL)];
  for (const origin of configured) {
    let url;
    try { url = new URL(origin); } catch { /* rejected below */ }
    if (!url || !['https:', 'http:'].includes(url.protocol) || origin.includes('*') || url.origin !== origin) {
      throw new Error('CORS configuration must contain exact HTTP(S) origins without paths or wildcards.');
    }
  }
  if (process.env.NODE_ENV === 'production' && !configured.length) {
    missing.push('CORS_ORIGINS');
  }

  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  const emailKeys = ['EMAIL_HOST', 'EMAIL_USER', 'EMAIL_PASS'];
  const configuredEmailKeys = emailKeys.filter((key) => Boolean(process.env[key]));
  const hasPartialEmailConfig = configuredEmailKeys.length > 0 && configuredEmailKeys.length < emailKeys.length;

  if (hasPartialEmailConfig) {
    console.warn(
      `Email configuration is incomplete. Set ${emailKeys.join(', ')} together to enable outgoing emails.`
    );
  }

  return {
    allowedOrigins: Array.from(
      new Set([
        ...configured,
        ...(!process.env.NODE_ENV || process.env.NODE_ENV === 'development' ? developmentOrigins : []),
      ])
    ),
  };
};

module.exports = validateEnv;
