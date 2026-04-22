const http = require('http');

console.log('🔍 NewsPortal Server Health Check');
console.log('=====================================');

async function checkServer(port, name) {
  return new Promise((resolve) => {
    const req = http.get(`http://localhost:${port}/api/health`, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          console.log(`✅ ${name}: Running (Status: ${parsed.status})`);
          resolve(true);
        } catch (e) {
          console.log(`❌ ${name}: Invalid response`);
          resolve(false);
        }
      });
    });

    req.on('error', () => {
      console.log(`❌ ${name}: Not responding`);
      resolve(false);
    });

    req.setTimeout(5000, () => {
      console.log(`❌ ${name}: Timeout`);
      req.destroy();
      resolve(false);
    });
  });
}

async function checkFrontend() {
  return new Promise((resolve) => {
    const req = http.get('http://localhost:5500', (res) => {
      console.log(`✅ Frontend: Running (Status: ${res.statusCode})`);
      resolve(true);
    });

    req.on('error', () => {
      console.log('❌ Frontend: Not responding');
      resolve(false);
    });

    req.setTimeout(5000, () => {
      console.log('❌ Frontend: Timeout');
      req.destroy();
      resolve(false);
    });
  });
}

async function main() {
  console.log('Checking servers...\n');

  const backendOk = await checkServer(3000, 'Backend API');
  const frontendOk = await checkFrontend();

  console.log('\n=====================================');
  
  if (backendOk && frontendOk) {
    console.log('🎉 All servers are running correctly!');
    console.log('📱 Your NewsPortal should be working at:');
    console.log('   http://localhost:5500');
  } else {
    console.log('⚠️  Some servers are not running:');
    if (!backendOk) {
      console.log('   - Backend API (port 3000) is down');
      console.log('   - Run: node backend/server.js');
    }
    if (!frontendOk) {
      console.log('   - Frontend (port 5500) is down');
      console.log('   - Run: node frontend-server.js');
    }
    console.log('\n💡 Quick fix: Run start-stable.bat for auto-restart');
  }
  
  console.log('=====================================');
}

main().catch(console.error);
