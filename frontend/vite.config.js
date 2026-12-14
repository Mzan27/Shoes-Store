import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

function loadDotEnv(filePath) {
  const vars = {};
  if (!fs.existsSync(filePath)) return vars;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    const value = line.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    vars[key] = value;
  }
  return vars;
}

function telegramApiDevPlugin() {
  return {
    name: 'telegram-api-dev-middleware',
    configureServer(server) {
      server.middlewares.use('/api/telegram', async (req, res) => {
        res.setHeader('Content-Type', 'application/json');

        if (req.method === 'OPTIONS') {
          res.statusCode = 200;
          res.end();
          return;
        }

        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ success: false, message: 'Method not allowed' }));
          return;
        }

        try {
          let rawBody = '';
          for await (const chunk of req) {
            rawBody += chunk;
          }
          const body = rawBody ? JSON.parse(rawBody) : {};

          const rootEnv = loadDotEnv(path.resolve(__dirname, '../.env'));
          const frontendEnv = loadDotEnv(path.resolve(__dirname, '.env'));
          const mergedEnv = {
            ...rootEnv,
            ...frontendEnv,
            ...process.env
          };

          const { sendTelegramRequest } = require('../api/telegram.js');
          const result = await sendTelegramRequest(body, mergedEnv);

          res.statusCode = result.statusCode;
          res.end(JSON.stringify(result.body));
        } catch (err) {
          console.error('Local /api/telegram middleware error:', err);
          res.statusCode = 500;
          res.end(JSON.stringify({
            success: false,
            delivered: false,
            message: err?.message || 'Internal server error'
          }));
        }
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), telegramApiDevPlugin()],
  base: './',
  server: {
    port: 5173,
    host: true
  }
});
