import http from 'node:http';

import {
  ensureInitialized,
  getServerSummary,
  handleRequest,
} from './lib/otp-core.mjs';

const PORT = Number(process.env.PORT || 4000);

await ensureInitialized();

const server = http.createServer(handleRequest);

server.listen(PORT, '0.0.0.0', () => {
  const summary = getServerSummary();
  console.log(
    `[otp-server] Berjalan di http://0.0.0.0:${PORT} (Mail: ${summary.mailProvider}, Firebase Admin: ${
      summary.firebaseAdminConfigured ? 'aktif' : 'nonaktif'
    }, Storage: ${summary.storage})`
  );
});
