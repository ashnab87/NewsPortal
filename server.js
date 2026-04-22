const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting NewsPortal - Full Stack Application');
console.log('📡 Backend API Server: http://localhost:3000');
console.log('🌐 Frontend Server: http://localhost:5500');
console.log('⚙️  Admin Panel: http://localhost:3000/admin');

// Start backend server
const backendServer = spawn('node', ['backend/server.js'], {
  stdio: 'inherit',
  cwd: __dirname
});

// Start frontend server
const frontendServer = spawn('node', ['frontend-server.js'], {
  stdio: 'inherit',
  cwd: __dirname
});

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down servers...');
  backendServer.kill();
  frontendServer.kill();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down servers...');
  backendServer.kill();
  frontendServer.kill();
  process.exit(0);
});

// Handle server crashes
backendServer.on('close', (code) => {
  if (code !== 0) {
    console.log(`❌ Backend server crashed with code ${code}`);
  }
});

frontendServer.on('close', (code) => {
  if (code !== 0) {
    console.log(`❌ Frontend server crashed with code ${code}`);
  }
});

console.log('✅ Both servers started successfully!');
console.log('📝 Use Ctrl+C to stop both servers');
