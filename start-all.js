const { spawn } = require('child_process');
const path = require('path');

const services = [
  { name: 'Backend API', port: 3000, cmd: 'node', args: ['server.js'], cwd: __dirname, color: '\x1b[36m' },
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

services.forEach((service) => {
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
});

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
