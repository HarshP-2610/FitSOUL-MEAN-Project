import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

// Parse JSON bodies
app.use(express.json());

// Enable CORS for all origins (adjust for production)
import cors from 'cors';
app.use(cors());

// Connect to MongoDB
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from './server/models/user.model';

// Development admin credentials (static)
// NOTE: For production, move these to environment variables and secure storage.
const ADMIN_EMAIL = process.env['ADMIN_EMAIL'] || 'gym@gmail.com';
const ADMIN_PASSWORD = process.env['ADMIN_PASSWORD'] || 'Gym@1234';

const MONGO_URI = process.env['MONGO_URI'] || 'mongodb://localhost:27017/gym';
mongoose
  .connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Registration endpoint
app.post('/api/register', async (req, res) => {
  try {
    const { name, mobileNo, gender, dob, address, email, password } = req.body;

    if (!name || !mobileNo || !gender || !dob || !address || !email || !password) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Basic email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Invalid email' });
    }

    // Prevent registration using admin email
    if (email.toLowerCase() === (ADMIN_EMAIL || '').toLowerCase()) {
      return res.status(403).json({ error: 'Registration with admin email is not allowed' });
    }

    // Check if user already exists
    const existing = await User.findOne({ email }).exec();
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = new User({ name, mobileNo, gender, dob, address, email, passwordHash });
    await user.save();

    return res.status(201).json({ success: true });
  } catch (err) {
    console.error('Register error', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Login endpoint
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Missing email or password' });
    }

    // Admin login - static credential check
    if (email.toLowerCase() === (ADMIN_EMAIL || '').toLowerCase()) {
      if (password === ADMIN_PASSWORD) {
        return res.json({ success: true, name: 'Administrator', email: ADMIN_EMAIL, role: 'admin' });
      }
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = await User.findOne({ email }).exec();
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const match = await bcrypt.compare(password, (user as any).passwordHash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Successful login - return minimal safe user info
    return res.json({
      success: true,
      name: user.name,
      email: user.email,
      role: 'user',
      mobileNo: user.mobileNo,
      gender: user.gender,
      dob: user.dob,
      address: user.address,
      membership: user.membership,
      createdAt: user.createdAt
    });
  } catch (err) {
    console.error('Login error', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Update Profile endpoint
app.put('/api/profile', async (req, res) => {
  try {
    const { email, name, mobileNo, gender, dob, address } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });

    const user = await User.findOne({ email }).exec();
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (name) user.name = name;
    if (mobileNo) user.mobileNo = mobileNo;
    if (gender) user.gender = gender;
    if (dob) user.dob = dob;
    if (address) user.address = address;

    await user.save();

    return res.json({
      success: true,
      name: user.name,
      email: user.email,
      role: 'user',
      mobileNo: user.mobileNo,
      gender: user.gender,
      dob: user.dob,
      address: user.address,
      membership: user.membership,
      createdAt: user.createdAt
    });
  } catch (err) {
    console.error('Profile update error', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Change Password endpoint
app.post('/api/change-password', async (req, res) => {
  try {
    const { email, oldPassword, newPassword } = req.body;
    if (!email || !oldPassword || !newPassword) {
      return res.status(400).json({ error: 'Missing fields' });
    }

    const user = await User.findOne({ email }).exec();
    if (!user) return res.status(404).json({ error: 'User not found' });

    const match = await bcrypt.compare(oldPassword, (user as any).passwordHash);
    if (!match) return res.status(401).json({ error: 'Incorrect old password' });

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();

    return res.json({ success: true });
  } catch (err) {
    console.error('Change password error', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Helper: simple admin password check using header 'x-admin-password'
function isAdminRequest(req: any) {
  const header = (req.headers['x-admin-password'] || req.headers['x-admin'] || '').toString();
  return header && header === ADMIN_PASSWORD;
}

// Health endpoint to verify DB connectivity (dev only)
app.get('/api/health', async (req, res) => {
  try {
    const state = mongoose.connection.readyState; // 1 = connected
    const usersCount = await User.countDocuments().exec();
    const plansCount = (await import('./server/models/plan.model')).Plan.countDocuments().exec();
    return res.json({ mongoState: state, usersCount, plansCount });
  } catch (err) {
    console.error('Health check failed', err);
    return res.status(500).json({ error: 'Health check error' });
  }
});

/**
 * Admin endpoints (require header `x-admin-password` equal to ADMIN_PASSWORD)
 */

// Get admin stats
app.get('/api/admin/stats', async (req, res) => {
  try {
    if (!isAdminRequest(req)) return res.status(401).json({ error: 'Unauthorized' });
    const usersCount = await User.countDocuments().exec();
    const plansCount = await (await import('./server/models/plan.model')).Plan.countDocuments().exec();
    const contactsCount = await (await import('./server/models/contact.model')).Contact.countDocuments().exec();
    const branchesCount = await (await import('./server/models/branch.model')).Branch.countDocuments().exec();
    return res.json({ usersCount, plansCount, contactsCount, branchesCount });
  } catch (err) {
    console.error('Admin stats failed', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// List recent users
app.get('/api/admin/users', async (req, res) => {
  try {
    if (!isAdminRequest(req)) return res.status(401).json({ error: 'Unauthorized' });
    const limitRaw = req.query['limit'] as string | undefined;
    const limit = Math.min(100, parseInt(limitRaw || '') || 20);
    const users = await User.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('name email mobileNo gender dob address membership createdAt')
      .lean()
      .exec();
    return res.json({ users });
  } catch (err) {
    console.error('Admin users list failed', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Update user (membership assignment etc)
app.put('/api/admin/users/:id', async (req, res) => {
  try {
    if (!isAdminRequest(req)) return res.status(401).json({ error: 'Unauthorized' });
    const update = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true }).exec();
    return res.json({ user });
  } catch (err) {
    console.error('Admin update user failed', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Delete user
app.delete('/api/admin/users/:id', async (req, res) => {
  try {
    if (!isAdminRequest(req)) return res.status(401).json({ error: 'Unauthorized' });
    console.log('Admin deleting user:', req.params.id);
    const deleted = await User.findByIdAndDelete(req.params.id).exec();
    if (deleted) {
      console.log('User deleted successfully:', deleted.email);
    } else {
      console.log('User not found during deletion (idempotent success)');
    }
    return res.json({ success: true });
  } catch (err) {
    console.error('Admin delete user failed', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Plans CRUD
app.get('/api/admin/plans', async (req, res) => {
  try {
    if (!isAdminRequest(req)) return res.status(401).json({ error: 'Unauthorized' });
    const plans = await (await import('./server/models/plan.model')).Plan.find().sort({ createdAt: -1 }).lean().exec();
    return res.json({ plans });
  } catch (err) {
    console.error('Admin plans list failed', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Public plans endpoint (consumed by public site)
app.get('/api/plans', async (req, res) => {
  try {
    // Return active plans only, ordered by displayOrder then createdAt
    const Plan = (await import('./server/models/plan.model')).Plan;
    const plans = await Plan.find({ active: true }).sort({ displayOrder: 1, createdAt: -1 }).lean().exec();
    return res.json({ plans });
  } catch (err) {
    console.error('Public plans list failed', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/admin/plans', async (req, res) => {
  try {
    if (!isAdminRequest(req)) return res.status(401).json({ error: 'Unauthorized' });
    const Plan = (await import('./server/models/plan.model')).Plan;
    const p = new Plan(req.body);
    await p.save();
    return res.status(201).json({ plan: p });
  } catch (err) {
    console.error('Admin create plan failed', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

app.put('/api/admin/plans/:id', async (req, res) => {
  try {
    if (!isAdminRequest(req)) return res.status(401).json({ error: 'Unauthorized' });
    const Plan = (await import('./server/models/plan.model')).Plan;
    const plan = await Plan.findByIdAndUpdate(req.params.id, req.body, { new: true }).exec();
    return res.json({ plan });
  } catch (err) {
    console.error('Admin update plan failed', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

app.delete('/api/admin/plans/:id', async (req, res) => {
  try {
    if (!isAdminRequest(req)) return res.status(401).json({ error: 'Unauthorized' });
    const Plan = (await import('./server/models/plan.model')).Plan;
    await Plan.findByIdAndDelete(req.params.id).exec();
    return res.json({ success: true });
  } catch (err) {
    console.error('Admin delete plan failed', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Contacts
app.get('/api/admin/contacts', async (req, res) => {
  try {
    if (!isAdminRequest(req)) return res.status(401).json({ error: 'Unauthorized' });
    const contacts = await (await import('./server/models/contact.model')).Contact.find().sort({ createdAt: -1 }).limit(50).lean().exec();
    return res.json({ contacts });
  } catch (err) {
    console.error('Admin contacts list failed', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/admin/contacts/:id', async (req, res) => {
  try {
    if (!isAdminRequest(req)) return res.status(401).json({ error: 'Unauthorized' });
    const contact = await (await import('./server/models/contact.model')).Contact.findById(req.params.id).lean().exec();
    return res.json({ contact });
  } catch (err) {
    console.error('Admin contact view failed', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Endpoint to submit contact (used by frontend contact forms if needed)
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) return res.status(400).json({ error: 'Missing fields' });
    const Contact = (await import('./server/models/contact.model')).Contact;
    const c = new Contact({ name, email, subject, message });
    await c.save();
    return res.status(201).json({ success: true });
  } catch (err) {
    console.error('Contact submit failed', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Membership purchase endpoint
app.post('/api/purchase', async (req, res) => {
  try {
    const { email, planName, price, paymentMethod, planId } = req.body;

    if (!email || !planName) return res.status(400).json({ error: 'Missing fields' });

    const user = await User.findOne({ email }).exec();
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Calculate dates
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + 30); // Default 30 days fallback

    // Attempt to fetch real plan duration if planId is present
    let finalPlanId = undefined;
    if (planId && mongoose.isValidObjectId(planId)) {
      finalPlanId = new mongoose.Types.ObjectId(planId);
      try {
        const Plan = (await import('./server/models/plan.model')).Plan;
        const plan = await Plan.findById(planId).exec();
        if (plan && plan.durationMonths) {
          // Reset endDate to startDate first to be clean
          const d = new Date(startDate);
          d.setMonth(d.getMonth() + plan.durationMonths);
          endDate.setTime(d.getTime());
        }
      } catch (e) {
        console.error('Error fetching plan duration', e);
      }
    }

    user.membership = {
      planId: finalPlanId,
      planName,
      startDate,
      endDate,
      status: 'active',
      price: price ? String(price) : undefined,
      transactionId: 'TXN' + Date.now().toString().slice(-8),
      paymentMethod: paymentMethod ? String(paymentMethod) : undefined,
      purchaseDate: startDate
    };

    await user.save();

    return res.json({
      success: true,
      name: user.name,
      email: user.email,
      role: 'user',
      mobileNo: user.mobileNo,
      gender: user.gender,
      dob: user.dob,
      address: user.address,
      membership: user.membership,
      createdAt: user.createdAt
    });

  } catch (err) {
    console.error('Purchase failed', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Branch CRUD
app.get('/api/admin/branches', async (req, res) => {
  try {
    if (!isAdminRequest(req)) return res.status(401).json({ error: 'Unauthorized' });
    const branches = await (await import('./server/models/branch.model')).Branch.find().sort({ createdAt: -1 }).lean().exec();
    return res.json({ branches });
  } catch (err) {
    console.error('Admin branches list failed', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Public branches endpoint
app.get('/api/branches', async (req, res) => {
  try {
    const branches = await (await import('./server/models/branch.model')).Branch.find({ active: true }).sort({ createdAt: -1 }).lean().exec();
    return res.json({ branches });
  } catch (err) {
    console.error('Public branches list failed', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/admin/branches', async (req, res) => {
  try {
    if (!isAdminRequest(req)) return res.status(401).json({ error: 'Unauthorized' });
    const Branch = (await import('./server/models/branch.model')).Branch;
    const b = new Branch(req.body);
    await b.save();
    return res.status(201).json({ branch: b });
  } catch (err) {
    console.error('Admin create branch failed', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

app.put('/api/admin/branches/:id', async (req, res) => {
  try {
    if (!isAdminRequest(req)) return res.status(401).json({ error: 'Unauthorized' });
    const Branch = (await import('./server/models/branch.model')).Branch;
    const branch = await Branch.findByIdAndUpdate(req.params.id, req.body, { new: true }).exec();
    return res.json({ branch });
  } catch (err) {
    console.error('Admin update branch failed', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

app.delete('/api/admin/branches/:id', async (req, res) => {
  try {
    if (!isAdminRequest(req)) return res.status(401).json({ error: 'Unauthorized' });
    const Branch = (await import('./server/models/branch.model')).Branch;
    await Branch.findByIdAndDelete(req.params.id).exec();
    return res.json({ success: true });
  } catch (err) {
    console.error('Admin delete branch failed', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

/**
 * Example Express Rest API endpoints can be defined here.
 * Uncomment and define endpoints as necessary.
 *
 * Example:
 * ```ts
 * app.get('/api/{*splat}', (req, res) => {
 *   // Handle API request
 * });
 * ```
 */

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
