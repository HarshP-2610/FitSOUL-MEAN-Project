const http = require('http');

function request(options) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, res => {
      let body = '';
      res.on('data', d => body += d);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            resolve(JSON.parse(body));
          } catch (e) {
            resolve(body);
          }
        } else {
          reject(new Error(`Request failed. Status: ${res.statusCode}, Body: ${body}`));
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
}

async function verifyImages() {
  try {
    const listOptions = {
      hostname: 'localhost',
      port: 4200,
      path: '/api/admin/branches',
      method: 'GET',
      headers: {
        'x-admin-password': 'Gym@1234'
      }
    };

    const response = await request(listOptions);
    const branches = response.branches || [];
    console.log('--- Branches ---');
    branches.forEach(b => {
      console.log(`- ${b.name}: ${b.imageUrl ? 'HAS IMAGE' : 'NO IMAGE'} (${b.imageUrl || ''})`);
    });

  } catch (error) {
    console.error('Error verifying branches:', error);
  }
}

verifyImages();
