const http = require('http');

const branches = [
  {
    name: "Downtown Elite Gym",
    address: "123 Main St, City Center",
    phone: "+1 555-0123",
    email: "downtown@fitso.ul",
    managerName: "John Smith",
    facilities: ["24/7 Access", "Sauna", "Personal Training", "Parking"],
    openingHours: "Open 24 Hours",
    active: true,
    imageUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=1470" 
  },
  {
    name: "Westside Fitness Hub",
    address: "456 West Ave, Suburbs",
    phone: "+1 555-0199",
    email: "westside@fitso.ul",
    managerName: "Sarah Connor",
    facilities: ["Group Classes", "Cardio Zone", "Showers", "Juice Bar"],
    openingHours: "5:00 AM - 11:00 PM",
    active: true,
    imageUrl: "https://images.unsplash.com/photo-1593079831268-3381b0db4a77?auto=format&fit=crop&q=80&w=1469"
  },
  {
    name: "North Point Performance",
    address: "789 North Blvd, Business District",
    phone: "+1 555-0200",
    email: "northpoint@fitso.ul",
    managerName: "Mike Ross",
    facilities: ["CrossFit Area", "Olympic Lifting", "Physiotherapy"],
    openingHours: "6:00 AM - 10:00 PM",
    active: true,
    imageUrl: "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&q=80&w=1475"
  }
];

function createBranch(branch) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(branch);
    const options = {
      hostname: 'localhost',
      port: 4200,
      path: '/api/admin/branches',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length,
        'x-admin-password': 'Gym@1234'
      }
    };

    const req = http.request(options, res => {
      let body = '';
      res.on('data', d => body += d);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          console.log(`Created: ${branch.name}`);
          resolve();
        } else {
          console.error(`Failed to create ${branch.name}: ${res.statusCode} ${body}`);
          resolve(); // Resolve anyway to continue
        }
      });
    });

    req.on('error', error => {
      console.error(error);
      reject(error);
    });

    req.write(data);
    req.end();
  });
}

async function run() {
  console.log('Seeding branches...');
  for (const branch of branches) {
    await createBranch(branch);
  }
  console.log('Done.');
}

run();
