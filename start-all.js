const { spawn } = require('child_process');
const path = require('path');

const services = [
  { name: 'Backend API', port: 5000, cmd: 'npm', args: ['run', 'dev'], cwd: path.join(__dirname, 'backend'), color: '\x1b[36m' },
  { name: 'Citizen Portal', port: 5173, cmd: 'npm', args: ['run', 'dev'], cwd: path.join(__dirname, 'citizen-portal'), color: '\x1b[32m' },
  { name: 'Provider Portal', port: 5174, cmd: 'npm', args: ['run', 'dev'], cwd: path.join(__dirname, 'provider-portal'), color: '\x1b[33m' },
  { name: 'Admin Portal', port: 5175, cmd: 'npm', args: ['run', 'dev'], cwd: path.join(__dirname, 'admin-portal'), color: '\x1b[35m' },
  { name: 'Employee Portal', port: 5177, cmd: 'npm', args: ['run', 'dev'], cwd: path.join(__dirname, 'employee-portal'), color: '\x1b[34m' },
];

const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';

console.log(`${BOLD}=====================================================${RESET}`);
console.log(`${BOLD}    Starting Smart City System - All 5 Services       ${RESET}`);
console.log(`${BOLD}=====================================================${RESET}`);
services.forEach(s => {
  console.log(` ${s.color}●${RESET} ${BOLD}${s.name.padEnd(16)}${RESET} -> http://localhost:${s.port}`);
});
console.log(`${BOLD}=====================================================${RESET}\n`);

const processes = [];

function launch(service) {
  const child = spawn(service.cmd, service.args, {
    cwd: service.cwd,
    shell: true,
    env: { ...process.env, FORCE_COLOR: '1' }
  });

  child.stdout.on('data', (data) => {
    const lines = data.toString().trim().split('\n');
    lines.forEach(line => {
      if (line.trim()) {
        console.log(`${service.color}[${service.name}]${RESET} ${line}`);
      }
    });
  });

  child.stderr.on('data', (data) => {
    const lines = data.toString().trim().split('\n');
    lines.forEach(line => {
      if (line.trim()) {
        console.error(`${service.color}[${service.name}]${RESET} \x1b[31m${line}${RESET}`);
      }
    });
  });

  child.on('close', (code) => {
    console.log(`${service.color}[${service.name}]${RESET} Process exited with code ${code}`);
  });

  processes.push(child);
}

// The backend starts first; the portals start once its health check answers
// (the citizen portal would otherwise try to start a second copy of it).
async function backendReady(port) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/health`, { signal: AbortSignal.timeout(500) });
    return response.ok;
  } catch {
    return false;
  }
}

async function startAll() {
  const [backend, ...portals] = services;
  launch(backend);
  const deadline = Date.now() + 20000;
  while (!(await backendReady(backend.port)) && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  if (!(await backendReady(backend.port))) {
    console.error(`\x1b[31mBackend API did not answer on port ${backend.port}; check its database settings. Starting the portals anyway.\x1b[0m`);
  }
  portals.forEach(launch);
}

startAll();

function cleanup() {
  console.log('\n\x1b[33mShutting down all services...\x1b[0m');
  processes.forEach((child) => {
    try {
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', child.pid, '/f', '/t']);
      } else {
        child.kill('SIGTERM');
      }
    } catch (e) {
    }
  });
  process.exit();
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
