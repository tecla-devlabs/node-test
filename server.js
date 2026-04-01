const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = process.env.PORT || 3000;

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
      totalVars: Object.keys(process.env).length
    }
  }),

  filesystem: () => {
    try {
      const testFile = path.join(__dirname, 'test-write.txt');
      fs.writeFileSync(testFile, 'test');
      fs.readFileSync(testFile, 'utf8');
      fs.unlinkSync(testFile);
      return {
        name: 'Filesystem',
        status: 'pass',
        data: { writable: true, readable: true, cwd: process.cwd() }
      };
    } catch (e) {
      return { name: 'Filesystem', status: 'fail', error: e.message };
    }
  },

  httpRequests: async () => {
    try {
      const res = await fetch('https://httpbin.org/get');
      const data = await res.json();
      return {
        name: 'HTTP Requests (fetch)',
        status: 'pass',
        data: { httpsWorking: true, externalIP: data.origin }
      };
    } catch (e) {
      return { name: 'HTTP Requests (fetch)', status: 'fail', error: e.message };
    }
  },

  dns: async () => {
    try {
      const dns = require('dns').promises;
      const result = await dns.resolve('google.com');
      return {
        name: 'DNS Resolution',
        status: 'pass',
        data: { resolved: true, ips: result.slice(0, 3) }
      };
    } catch (e) {
      return { name: 'DNS Resolution', status: 'fail', error: e.message };
    }
  },

  processInfo: () => ({
    name: 'Process Info',
    status: 'pass',
    data: {
      uptime: Math.floor(process.uptime()) + 's',
      memoryMB: Math.round(process.memoryUsage().rss / 1024 / 1024) + 'MB'
    }
  }),

  childProcess: () => {
    try {
      const { execSync } = require('child_process');
      return {
        name: 'Child Processes',
        status: 'pass',
        data: {
          uname: execSync('uname -a').toString().trim(),
          whoami: execSync('whoami').toString().trim()
        }
      };
    } catch (e) {
      return { name: 'Child Processes', status: 'fail', error: e.message };
    }
  },

  sslTls: async () => {
    try {
      const res = await fetch('https://www.google.com');
      return {
        name: 'SSL/TLS',
        status: 'pass',
        data: { httpsWorking: true, statusCode: res.status }
      };
    } catch (e) {
      return { name: 'SSL/TLS', status: 'fail', error: e.message };
    }
  },

  osInfo: () => ({
    name: 'OS Information',
    status: 'pass',
    data: {
      hostname: os.hostname(),
      type: os.type(),
      release: os.release(),
      cpus: os.cpus().length,
      totalMemory: Math.round(os.totalmem() / 1024 / 1024) + 'MB',
      freeMemory: Math.round(os.freemem() / 1024 / 1024) + 'MB'
    }
  }),

  crypto: () => {
    try {
      const crypto = require('crypto');
      return {
        name: 'Crypto Module',
        status: 'pass',
        data: {
          sha256: crypto.createHash('sha256').update('test').digest('hex'),
          ciphers: crypto.getCiphers().length,
          hashes: crypto.getHashes().length
        }
      };
    } catch (e) {
      return { name: 'Crypto Module', status: 'fail', error: e.message };
    }
  }
};

async function runTests() {
  const results = [];
  for (const [key, fn] of Object.entries(tests)) {
    try { results.push(await fn()); }
    catch (e) { results.push({ name: key, status: 'fail', error: e.message }); }
  }
  return results;
}

function generateHTML(results) {
  const pass = results.filter(r => r.status === 'pass').length;
  const fail = results.filter(r => r.status === 'fail').length;

  return '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>Node.js Hostinger Test</title>'
    + '<style>'
    + '*{margin:0;padding:0;box-sizing:border-box}'
    + 'body{font-family:Segoe UI,sans-serif;background:#0f172a;color:#e2e8f0;padding:20px}'
    + '.c{max-width:900px;margin:0 auto}'
    + 'h1{text-align:center;margin-bottom:10px;color:#38bdf8}'
    + '.sub{text-align:center;color:#64748b;margin-bottom:30px}'
    + '.sum{display:flex;gap:15px;justify-content:center;margin-bottom:30px}'
    + '.si{padding:10px 20px;border-radius:8px;text-align:center}'
    + '.pass{background:#065f46;color:#6ee7b7}'
    + '.fail{background:#7f1d1d;color:#fca5a5}'
    + '.t{background:#1e293b;border-radius:10px;padding:20px;margin-bottom:15px;border-left:4px solid}'
    + '.t.pass{border-color:#10b981}.t.fail{border-color:#ef4444}'
    + '.tn{font-size:1.1em;font-weight:bold;margin-bottom:10px}'
    + '.ts{float:right;padding:2px 10px;border-radius:4px;font-size:.8em}'
    + 'pre{background:#0f172a;padding:15px;border-radius:6px;overflow-x:auto;font-size:.9em}'
    + '.btn{display:inline-block;background:#3b82f6;color:#fff;padding:10px 25px;border-radius:6px;border:none;cursor:pointer;font-size:1em;margin:20px 0}'
    + '.btn:hover{background:#2563eb}'
    + '.ctr{text-align:center}'
    + '.ts2{text-align:center;color:#475569;margin-top:20px;font-size:.9em}'
    + '</style></head><body><div class="c">'
    + '<h1>🛠️ Node.js Capability Test</h1>'
    + '<p class="sub">Hostinger Hosting Diagnostics</p>'
    + '<div class="sum">'
    + '<div class="si pass">✅ ' + pass + ' Passed</div>'
    + (fail > 0 ? '<div class="si fail">❌ ' + fail + ' Failed</div>' : '')
    + '</div>'
    + results.map(function(r) {
      return '<div class="t ' + r.status + '">'
        + '<span class="ts ' + r.status + '">' + r.status.toUpperCase() + '</span>'
        + '<div class="tn">' + r.name + '</div>'
        + (r.error ? '<pre style="color:#fca5a5">Error: ' + r.error + '</pre>' : '')
        + (r.data ? '<pre>' + JSON.stringify(r.data, null, 2) + '</pre>' : '')
        + '</div>';
    }).join('')
    + '<div class="ctr"><button class="btn" onclick="location.reload()">🔄 Run Again</button></div>'
    + '<p class="ts2">Generated: ' + new Date().toISOString() + '</p>'
    + '</div></body></html>';
}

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

server.listen(PORT, '0.0.0.0', function() {
  console.log('Node.js Test Server running on port ' + PORT);
  console.log('  http://localhost:' + PORT);
  console.log('  API: http://localhost:' + PORT + '/api/tests');
  console.log('  Health: http://localhost:' + PORT + '/health');
});
