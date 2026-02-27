const http = require('http');

const images = [
  "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=1470",
  "https://images.unsplash.com/photo-1593079831268-3381b0db4a77?auto=format&fit=crop&q=80&w=1469",
  "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&q=80&w=1475",
  "https://images.unsplash.com/photo-1574680096141-1cddd32e0340?auto=format&fit=crop&q=80&w=1469",
  "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&q=80&w=1470"
];

function request(options, data) {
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

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function updateImages() {
  try {
    console.log('Fetching branches...');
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
    console.log(`Found ${branches.length} branches.`);

    for (let i = 0; i < branches.length; i++) {
        const branch = branches[i];
        const imageUrl = images[i % images.length];
        
        console.log(`Updating ${branch.name} with image...`);
        
        const updateOptions = {
          hostname: 'localhost',
          port: 4200,
          path: `/api/admin/branches/${branch._id}`,
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-password': 'Gym@1234'
          }
        };

        const updateData = {
          ...branch, // keep existing data
          imageUrl: imageUrl
        };
        // Remove _id from body to avoid immutability issues if any
        delete updateData._id;

        await request(updateOptions, updateData);
        console.log(`Updated ${branch.name} successfully.`);
    }
    console.log('All branches updated.');

  } catch (error) {
    console.error('Error updating branches:', error);
  }
}

updateImages();
