const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = process.env.PORT || 3000;

// Test functions
const tests = {
  nodeVersion: () => ({
    name: 'Node.js Version',
    status: 'pass',
    data: {
      version: process.version,
      platform: process.platform,
      arch: process.arch,
      pid: process.pid
    }
  }),

  environment: () => ({
    name: 'Environment Variables',
    status: 'pass',
    data: {
      NODE_ENV: process.env.NODE_ENV || 'not set',
      PORT: process.env.PORT || 'not set',
      HOME: process.env.HOME,
      PATH: process.env.PATH ? 'exists' : 'missing',
      totalVars: Object.keys(process.env).length
    }
  }),

  filesystem: () => {
    try {
      const testFile = path.join(__dirname, 'test-write.txt');
      fs.writeFileSync(testFile, 'test');
      const content = fs.readFileSync(testFile, 'utf8');
      fs.unlinkSync(testFile);
      return {
        name: 'Filesystem',
        status: 'pass',
        data: {
          writable: true,
          readable: true,
          cwd: process.cwd(),
          __dirname: __dirname
        }
      };
    } catch (e) {
      return {
        name: 'Filesystem',
        status: 'fail',
        error: e.message
      };
    }
  },

  httpRequests: async () => {
    try {
      const response = await fetch('https://httpbin.org/get');
      const data = await response.json();
      return {
        name: 'HTTP Requests (fetch)',
        status: 'pass',
        data: {
          httpsWorking: true,
          externalIP: data.origin,
          userAgent: data.headers['User-Agent']
        }
      };
    } catch (e) {
      return {
        name: 'HTTP Requests (fetch)',
        status: 'fail',
        error: e.message
      };
    }
  },

  dns: async () => {
    try {
      const dns = require('dns').promises;
      const result = await dns.resolve('google.com');
      return {
        name: 'DNS Resolution',
        status: 'pass',
        data: {
          resolved: true,
          ips: result.slice(0, 3)
        }
      };
    } catch (e) {
      return {
        name: 'DNS Resolution',
        status: 'fail',
        error: e.message
      };
    }
  },

  processInfo: () => ({
    name: 'Process Info',
    status: 'pass',
    data: {
      uptime: `${Math.floor(process.uptime())}s`,
      memoryUsage: process.memoryUsage(),
      cpuUsage: process.cpuUsage(),
      uid: process.getuid ? process.getuid() : 'N/A (Windows)',
      gid: process.getgid ? process.getgid() : 'N/A (Windows)'
    }
  }),

  childProcess: () => {
    try {
      const { execSync } = require('child_process');
      const uname = execSync('uname -a').toString().trim();
      const whoami = execSync('whoami').toString().trim();
      return {
        name: 'Child Processes',
        status: 'pass',
        data: {
          execWorks: true,
          uname,
          whoami
        }
      };
    } catch (e) {
      return {
        name: 'Child Processes',
        status: 'fail',
        error: e.message
      };
    }
  },

  sslTls: async () => {
    try {
      const https = require('https');
      return new Promise((resolve) => {
        const req = https.get('https://www.google.com', (res) => {
          resolve({
            name: 'SSL/TLS',
            status: 'pass',
            data: {
              httpsWorking: true,
              statusCode: res.statusCode,
              protocol: res.socket.getProtocol()
            }
          });
        });
        req.on('error', (e) => {
          resolve({
            name: 'SSL/TLS',
            status: 'fail',
            error: e.message
          });
        });
        req.setTimeout(5000, () => {
          req.destroy();
          resolve({
            name: 'SSL/TLS',
            status: 'fail',
            error: 'Timeout after 5s'
          });
        });
      });
    } catch (e) {
      return {
        name: 'SSL/TLS',
        status: 'fail',
        error: e.message
      };
    }
  },

  osInfo: () => ({
    name: 'OS Information',
    status: 'pass',
    data: {
      hostname: os.hostname(),
      type: os.type(),
      platform: os.platform(),
      release: os.release(),
      arch: os.arch(),
      cpus: os.cpus().length,
      totalMemory: `${Math.round(os.totalmem() / 1024 / 1024)}MB`,
      freeMemory: `${Math.round(os.freemem() / 1024 / 1024)}MB`,
      loadAverage: os.loadavg(),
      uptime: `${Math.floor(os.uptime() / 3600)}h ${Math.floor((os.uptime() % 3600) / 60)}m`
    }
  }),

  crypto: () => {
    try {
      const crypto = require('crypto');
      const hash = crypto.createHash('sha256').update('test').digest('hex');
      const random = crypto.randomBytes(16).toString('hex');
      return {
        name: 'Crypto Module',
        status: 'pass',
        data: {
          sha256: hash,
          randomBytes: random,
          ciphers: crypto.getCiphers().length,
          hashes: crypto.getHashes().length
        }
      };
    } catch (e) {
      return {
        name: 'Crypto Module',
        status: 'fail',
        error: e.message
      };
    }
  }
};

// Run all tests
async function runTests() {
  const results = [];
  for (const [key, testFn] of Object.entries(tests)) {
    try {
      const result = await testFn();
      results.push(result);
    } catch (e) {
      results.push({
        name: key,
        status: 'fail',
        error: e.message
      });
    }
  }
  return results;
}

// HTML template
function generateHTML(results) {
  const passCount = results.filter(r => r.status === 'pass').length;
  const failCount = results.filter(r => r.status === 'fail').length;
  const warnCount = results.filter(r => r.status === 'warn').length;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Node.js Hostinger Test</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', sans-serif; background: #0f172a; color: #e2e8f0; padding: 20px; }
    .container { max-width: 900px; margin: 0 auto; }
    h1 { text-align: center; margin-bottom: 10px; color: #38bdf8; }
    .subtitle { text-align: center; color: #64748b; margin-bottom: 30px; }
    .summary { display: flex; gap: 15px; justify-content: center; margin-bottom: 30px; }
    .summary-item { padding: 10px 20px; border-radius: 8px; text-align: center; }
    .pass { background: #065f46; color: #6ee7b7; }
    .fail { background: #7f1d1d; color: #fca5a5; }
    .warn { background: #78350f; color: #fcd34d; }
    .test { background: #1e293b; border-radius: 10px; padding: 20px; margin-bottom: 15px; border-left: 4px solid; }
    .test.pass { border-color: #10b981; }
    .test.fail { border-color: #ef4444; }
    .test.warn { border-color: #f59e0b; }
    .test-name { font-size: 1.1em; font-weight: bold; margin-bottom: 10px; }
    .test-status { float: right; padding: 2px 10px; border-radius: 4px; font-size: 0.8em; }
    pre { background: #0f172a; padding: 15px; border-radius: 6px; overflow-x: auto; font-size: 0.9em; }
    .btn { display: inline-block; background: #3b82f6; color: white; padding: 10px 25px; border-radius: 6px; text-decoration: none; margin: 20px 0; cursor: pointer; border: none; font-size: 1em; }
    .btn:hover { background: #2563eb; }
    .center { text-align: center; }
    .timestamp { text-align: center; color: #475569; margin-top: 20px; font-size: 0.9em; }
  </style>
</head>
<body>
  <div class="container">
    <h1>🛠️ Node.js Capability Test</h1>
    <p class="subtitle">Hostinger Hosting Diagnostics</p>

    <div class="summary">
      <div class="summary-item pass">✅ \${passCount} Passed</div>
      \${failCount > 0 ? \`<div class="summary-item fail">❌ \${failCount} Failed</div>\` : ''}
      \${warnCount > 0 ? \`<div class="summary-item warn">⚠️ \${warnCount} Warnings</div>\` : ''}
    </div>

    \${results.map(r => \`
    <div class="test \${r.status}">
      <span class="test-status \${r.status}">\${r.status.toUpperCase()}</span>
      <div class="test-name">\${r.name}</div>
      \${r.error ? \`<pre style="color: #fca5a5;">Error: \${r.error}</pre>\` : ''}
      \${r.note ? \`<p style="color: #fcd34d; margin-bottom: 10px;">\${r.note}</p>\` : ''}
      \${r.data ? \`<pre>\${JSON.stringify(r.data, null, 2)}</pre>\` : ''}
    </div>
    \`).join('')}

    <div class="center">
      <button class="btn" onclick="location.reload()">🔄 Run Tests Again</button>
    </div>

    <p class="timestamp">Generated: \${new Date().toISOString()}</p>
  </div>
</body>
</html>`;
}

// Create server
const server = http.createServer(async (req, res) => {
  if (req.url === '/api/tests') {
    const results = await runTests();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(results, null, 2));
  } else if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', uptime: process.uptime() }));
  } else {
    const results = await runTests();
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(generateHTML(results));
  }
});

server.listen(PORT, () => {
  console.log(\`🚀 Node.js Test Server running on port \${PORT}\`);
  console.log(\`   http://localhost:\${PORT}\`);
  console.log(\`   API: http://localhost:\${PORT}/api/tests\`);
  console.log(\`   Health: http://localhost:\${PORT}/health\`);
});
