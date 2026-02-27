const http = require('http');

const targetBranchName = "Riverside Power Gym";
const newImageUrl = "https://images.unsplash.com/photo-1593079831268-3381b0db4a77?auto=format&fit=crop&q=80&w=1469";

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

async function updateSpecificBranchImage() {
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

    const targetBranch = branches.find(b => b.name === targetBranchName);

    if (targetBranch) {
        console.log(`Found branch: ${targetBranch.name}. Updating image...`);
        
        const updateOptions = {
          hostname: 'localhost',
          port: 4200,
          path: `/api/admin/branches/${targetBranch._id}`,
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-password': 'Gym@1234'
          }
        };

        const updateData = {
          ...targetBranch,
          imageUrl: newImageUrl
        };
        delete updateData._id;

        await request(updateOptions, updateData);
        console.log(`Updated ${targetBranch.name} successfully.`);
    } else {
        console.log(`Branch "${targetBranchName}" not found.`);
    }

  } catch (error) {
    console.error('Error updating branch:', error);
  }
}

updateSpecificBranchImage();
