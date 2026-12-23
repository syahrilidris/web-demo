// Dev server proxy. Adds the OpenMage consumer credentials on the server side.
// Values come from the environment or from .env.local, which git ignores.
try {
  process.loadEnvFile(new URL('.env.local', import.meta.url));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const { OPENMAGE_URL, OPENMAGE_CONSUMER_KEY: key, OPENMAGE_CONSUMER_SECRET: secret } = process.env;

if (!key || !secret) {
  console.warn('OpenMage consumer key/secret not set, so login will fail. See README.md.');
}

export default {
  '/oauth/login': {
    target: OPENMAGE_URL || 'http://localhost',
    changeOrigin: true,
    headers: key && secret
      ? { authorization: 'Basic ' + Buffer.from(key + ':' + secret).toString('base64') }
      : {},
  },
  '/openmage/api': {
    target: 'http://localhost',
    secure: false,
    changeOrigin: true,
  },
};
