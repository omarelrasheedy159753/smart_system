import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const portalDirectory = fileURLToPath(new URL('../', import.meta.url));
const backendDirectory = fileURLToPath(new URL('../../backend/', import.meta.url));
const requireBackend = createRequire(new URL('../../backend/package.json', import.meta.url));
const { parse } = requireBackend('dotenv');
let backendEnv = {};
try {
  backendEnv = parse(await readFile(new URL('../../backend/.env', import.meta.url)));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const port = process.env.PORT || backendEnv.PORT || 5000;
const backendTarget = `http://127.0.0.1:${port}`;
const children = new Set();
let stopping = false;

async function stop(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  await Promise.all([...children].map((child) => new Promise((resolve) => {
    if (process.platform === 'win32') {
      const killer = spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], {
        stdio: 'ignore', windowsHide: true,
      });
      killer.once('error', () => { child.kill(); resolve(); });
      killer.once('close', resolve);
    } else {
      try { process.kill(-child.pid, 'SIGTERM'); } catch { /* Child already exited. */ }
      resolve();
    }
  })));
  process.exit(exitCode);
}

function start(args, cwd, env = process.env) {
  const child = spawn(process.execPath, args, {
    cwd, env, stdio: 'inherit', windowsHide: true,
    detached: process.platform !== 'win32',
  });
  children.add(child);
  child.once('error', (error) => {
    children.delete(child);
    console.error(error.message);
    void stop(1);
  });
  child.once('exit', (code) => {
    children.delete(child);
    void stop(code ?? 1);
  });
}

async function backendReady() {
  try {
    const response = await fetch(`${backendTarget}/api/health`, { signal: AbortSignal.timeout(500) });
    const data = await response.json();
    return response.ok && data.success && data.message === 'Citizen Portal API is running.';
  } catch {
    return false;
  }
}

process.once('SIGINT', () => { void stop(); });
process.once('SIGTERM', () => { void stop(); });

try {
  if (!await backendReady()) {
    start(['--watch', 'src/server.js'], backendDirectory);
    const deadline = Date.now() + 15000;
    while (!await backendReady()) {
      if (Date.now() >= deadline) throw new Error('Citizen backend did not start. Check its database configuration and startup output.');
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  console.log(`Citizen API ready at ${backendTarget}`);
  start(['node_modules/vite/bin/vite.js', ...process.argv.slice(2)], portalDirectory, {
    ...process.env, API_PROXY_TARGET: backendTarget,
  });
} catch (error) {
  console.error(error.message);
  await stop(1);
}
