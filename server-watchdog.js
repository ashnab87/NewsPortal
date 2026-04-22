const { spawn } = require('child_process');
const path = require('path');

console.log('🐕 NewsPortal Server Watchdog Starting...');
console.log('📡 This will automatically restart servers if they crash');

let backendProcess = null;
let frontendProcess = null;
let restartCount = 0;
const maxRestarts = 5;

function startBackend() {
  console.log('🚀 Starting Backend Server...');
  
  backendProcess = spawn('node', ['backend/server.js'], {
    cwd: __dirname,
    stdio: ['inherit', 'inherit', 'inherit']
  });

  backendProcess.on('exit', (code, signal) => {
    console.log(`❌ Backend server exited with code ${code} and signal ${signal}`);
    
    if (restartCount < maxRestarts && code !== 0) {
      restartCount++;
      console.log(`🔄 Restarting backend server (attempt ${restartCount}/${maxRestarts})...`);
      setTimeout(startBackend, 3000); // Wait 3 seconds before restart
    } else if (restartCount >= maxRestarts) {
      console.error('❌ Max restart attempts reached. Please check for issues.');
    }
  });

  backendProcess.on('error', (err) => {
    console.error('❌ Backend server error:', err);
  });
}

function startFrontend() {
  console.log('🌐 Starting Frontend Server...');
  
  frontendProcess = spawn('node', ['frontend-server.js'], {
    cwd: __dirname,
    stdio: ['inherit', 'inherit', 'inherit']
  });

  frontendProcess.on('exit', (code, signal) => {
    console.log(`❌ Frontend server exited with code ${code} and signal ${signal}`);
    
    if (code !== 0) {
      console.log('🔄 Restarting frontend server...');
      setTimeout(startFrontend, 2000); // Wait 2 seconds before restart
    }
  });

  frontendProcess.on('error', (err) => {
    console.error('❌ Frontend server error:', err);
  });
}

// Start both servers
startBackend();
setTimeout(startFrontend, 3000); // Start frontend 3 seconds after backend

// Handle process termination
function gracefulShutdown() {
  console.log('\n🛑 Shutting down watchdog and all servers...');
  
  if (backendProcess) {
    backendProcess.kill('SIGTERM');
  }
  
  if (frontendProcess) {
    frontendProcess.kill('SIGTERM');
  }
  
  setTimeout(() => {
    process.exit(0);
  }, 2000);
}

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

console.log('✅ Watchdog started successfully!');
console.log('📱 Your NewsPortal will be available at:');
console.log('   Frontend: http://localhost:5500');
console.log('   Backend: http://localhost:3000');
console.log('   Admin: http://localhost:3000/admin');
console.log('🔄 Servers will auto-restart if they crash');
console.log('🛑 Press Ctrl+C to stop all servers');
