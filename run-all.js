const fs = require('fs');
const net = require('net');
const path = require('path');
const { spawn } = require('child_process');

function loadRootEnv(filePath) {
  const vars = {};
  if (!fs.existsSync(filePath)) return vars;
  for (const raw of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf('=');
    if (idx === -1) continue;
    const k = line.slice(0, idx).trim();
    const v = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
    vars[k] = v;
  }
  return vars;
}

function isPortAvailable(port) {
  return new Promise((resolve) => {
    const tester = net
      .createServer()
      .once('error', () => resolve(false))
      .once('listening', () => tester.close(() => resolve(true)))
      .listen(port, '127.0.0.1');
  });
}

async function findFreePort(startPort) {
  let port = Number(startPort);
  while (!(await isPortAvailable(port))) {
    port += 1;
  }
  return port;
}

async function main() {
  const rootEnv = loadRootEnv(path.join(__dirname, '.env'));
  const desiredBackendPort = Number(process.env.BACKEND_PORT || rootEnv.BACKEND_PORT || 8000);
  const desiredFrontendPort = Number(process.env.FRONTEND_PORT || rootEnv.FRONTEND_PORT || 5173);
  const dbPort = process.env.DB_PORT || rootEnv.DB_PORT || '3306';

  const backendPort = await findFreePort(desiredBackendPort);
  const frontendPort = await findFreePort(desiredFrontendPort);
  const isWin = /^win/.test(process.platform);

  console.log('==========================================================');
  console.log('👟 Starting StepUp Shoes Store (3-Tier Local Development)');
  if (backendPort !== desiredBackendPort) {
    console.log(`⚠️  Port ${desiredBackendPort} is busy -> using Backend port ${backendPort}`);
  }
  if (frontendPort !== desiredFrontendPort) {
    console.log(`⚠️  Port ${desiredFrontendPort} is busy -> using Frontend port ${frontendPort}`);
  }
  console.log(`🔧 Backend (Node.js API): http://127.0.0.1:${backendPort}/api/v1`);
  console.log(`🌐 Frontend (React Vite): http://localhost:${frontendPort}`);
  console.log(`🔥 Database (Firestore):  ${process.env.FIREBASE_PROJECT_ID || rootEnv.FIREBASE_PROJECT_ID || 'stepup-shoes-store-2bd6b'}`);
  console.log('==========================================================');

  const children = [];

  // 1. Start Node.js Express Backend API
  const backend = spawn(isWin ? 'npm.cmd' : 'npm', ['run', 'dev'], {
    cwd: path.join(__dirname, 'backend'),
    stdio: 'inherit',
    shell: true,
    env: {
      ...process.env,
      PORT: String(backendPort),
      CORS_ALLOWED_ORIGINS: `http://localhost:${frontendPort},http://127.0.0.1:${frontendPort},http://localhost:5173,http://127.0.0.1:5173`,
    },
  });
  children.push(backend);

  // 2. Start React + Vite Frontend (proxies /api -> Node.js Backend)
  const frontend = spawn(
    isWin ? 'npm.cmd' : 'npm',
    ['run', 'dev', '--', '--port', String(frontendPort)],
    {
      cwd: path.join(__dirname, 'frontend'),
      stdio: 'inherit',
      shell: true,
      env: {
        ...process.env,
        VITE_API_PROXY_TARGET: `http://127.0.0.1:${backendPort}`,
        VITE_APP_PORT: String(frontendPort),
      },
    }
  );
  children.push(frontend);

  function shutdown() {
    for (const child of children) {
      if (!child.killed) child.kill();
    }
    process.exit(0);
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('❌ Failed to start Shoes-Store:', err);
  process.exit(1);
});
