import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Asset, User, Schedule, WorkOrder, SparePart, History, Failure, SystemSettings } from './models.js';
import * as initialData from './data.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ========== MONGODB CONNECTION ==========
let mongoServer;

const seedDatabase = async () => {
  try {
    await Asset.deleteMany({});
    await User.deleteMany({});
    await Schedule.deleteMany({});
    await WorkOrder.deleteMany({});
    await SparePart.deleteMany({});
    await History.deleteMany({});
    await Failure.deleteMany({});
    await SystemSettings.deleteMany({});
    console.log('🗑️ Cleared existing data');

    await User.insertMany(initialData.users);
    console.log('👥 Users created');

    await Asset.insertMany(initialData.assets);
    console.log('🏗️ Assets created');

    await Schedule.insertMany(initialData.schedules);
    console.log('📅 Schedules created');

    await WorkOrder.insertMany(initialData.workOrders);
    console.log('📋 WorkOrders created');

    await SparePart.insertMany(initialData.spareParts);
    console.log('🔩 SpareParts created');

    await History.insertMany(initialData.maintenanceHistory);
    console.log('📜 History created');

    await Failure.insertMany(initialData.failures);
    console.log('⚠️ Failures created');

    await SystemSettings.create({});
    console.log('⚙️ Settings created');

    console.log('✨ Seed complete!');
  } catch (error) {
    console.error('❌ Seed error:', error);
  }
};

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pmms', {
      serverSelectionTimeoutMS: 3000
    });
    console.log('✅ Connected to MongoDB successfully!');
  } catch (err) {
    console.log(`⚠️ Local MongoDB connection failed: ${err.message}`);
    console.log('🔄 Starting in-memory MongoDB fallback...');
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
    console.log(`✅ In-Memory MongoDB Connected: ${uri}`);
    console.log('🌱 In-memory DB detected, automatically running seed script...');
    await seedDatabase();
  }
};

// ========== SEED DATABASE ENDPOINT ==========
app.post('/api/seed', async (req, res) => {
  try {
    await seedDatabase();
    res.json({ message: 'Database seeded successfully with initial data!' });
  } catch (error) {
    res.status(500).json({ error: 'Error seeding database', details: error.message });
  }
});

// ========== USERS ==========
app.get('/api/users', async (req, res) => res.json(await User.find()));
app.get('/api/users/:id', async (req, res) => {
  const u = await User.findOne({ id: +req.params.id });
  u ? res.json(u) : res.status(404).json({ error: 'User not found' });
});
app.get('/api/technicians', async (req, res) => res.json(await User.find({ role: 'technician' })));
app.post('/api/users', async (req, res) => {
  const max = await User.findOne().sort('-id');
  const nextId = (max?.id || 0) + 1;
  const u = await User.create({ ...req.body, id: nextId });
  res.status(201).json(u);
});
app.put('/api/users/:id', async (req, res) => {
  const u = await User.findOneAndUpdate({ id: +req.params.id }, req.body, { new: true });
  u ? res.json(u) : res.status(404).json({ error: 'Not found' });
});
app.delete('/api/users/:id', async (req, res) => {
  const u = await User.findOneAndDelete({ id: +req.params.id });
  u ? res.json(u) : res.status(404).json({ error: 'Not found' });
});

// ========== ASSETS ==========
app.get('/api/assets', async (req, res) => res.json(await Asset.find()));
app.get('/api/assets/:id', async (req, res) => {
  const a = await Asset.findOne({ id: +req.params.id });
  a ? res.json(a) : res.status(404).json({ error: 'Asset not found' });
});
app.post('/api/assets', async (req, res) => {
  const max = await Asset.findOne().sort('-id');
  const nextId = (max?.id || 0) + 1;
  const a = await Asset.create({ ...req.body, id: nextId });
  res.status(201).json(a);
});
app.put('/api/assets/:id', async (req, res) => {
  const a = await Asset.findOneAndUpdate({ id: +req.params.id }, req.body, { new: true });
  a ? res.json(a) : res.status(404).json({ error: 'Not found' });
});
app.delete('/api/assets/:id', async (req, res) => {
  const a = await Asset.findOneAndDelete({ id: +req.params.id });
  a ? res.json(a) : res.status(404).json({ error: 'Not found' });
});

// ========== SCHEDULES ==========
app.get('/api/schedules', async (req, res) => res.json(await Schedule.find()));
app.get('/api/schedules/:id', async (req, res) => {
  const s = await Schedule.findOne({ id: +req.params.id });
  s ? res.json(s) : res.status(404).json({ error: 'Not found' });
});
app.post('/api/schedules', async (req, res) => {
  const max = await Schedule.findOne().sort('-id');
  const nextId = (max?.id || 0) + 1;
  const s = await Schedule.create({ ...req.body, id: nextId });
  res.status(201).json(s);
});
app.put('/api/schedules/:id', async (req, res) => {
  const s = await Schedule.findOneAndUpdate({ id: +req.params.id }, req.body, { new: true });
  s ? res.json(s) : res.status(404).json({ error: 'Not found' });
});
app.delete('/api/schedules/:id', async (req, res) => {
  const s = await Schedule.findOneAndDelete({ id: +req.params.id });
  s ? res.json(s) : res.status(404).json({ error: 'Not found' });
});

// ========== WORK ORDERS ==========
app.get('/api/work-orders', async (req, res) => res.json(await WorkOrder.find()));
app.get('/api/work-orders/:id', async (req, res) => {
  const w = await WorkOrder.findOne({ id: +req.params.id });
  w ? res.json(w) : res.status(404).json({ error: 'Not found' });
});
app.post('/api/work-orders', async (req, res) => {
  const max = await WorkOrder.findOne().sort('-id');
  const nextId = (max?.id || 0) + 1;
  const w = await WorkOrder.create({ ...req.body, id: nextId });
  res.status(201).json(w);
});
app.put('/api/work-orders/:id', async (req, res) => {
  const w = await WorkOrder.findOneAndUpdate({ id: +req.params.id }, req.body, { new: true });
  w ? res.json(w) : res.status(404).json({ error: 'Not found' });
});

// ========== SPARE PARTS ==========
app.get('/api/spare-parts', async (req, res) => res.json(await SparePart.find()));
app.get('/api/spare-parts/low-stock', async (req, res) => {
  const parts = await SparePart.find();
  res.json(parts.filter(p => p.quantity <= p.minStock));
});
app.get('/api/spare-parts/:id', async (req, res) => {
  const p = await SparePart.findOne({ id: +req.params.id });
  p ? res.json(p) : res.status(404).json({ error: 'Not found' });
});
app.post('/api/spare-parts', async (req, res) => {
  const max = await SparePart.findOne().sort('-id');
  const nextId = (max?.id || 0) + 1;
  const p = await SparePart.create({ ...req.body, id: nextId });
  res.status(201).json(p);
});
app.put('/api/spare-parts/:id', async (req, res) => {
  const p = await SparePart.findOneAndUpdate({ id: +req.params.id }, req.body, { new: true });
  p ? res.json(p) : res.status(404).json({ error: 'Not found' });
});
app.delete('/api/spare-parts/:id', async (req, res) => {
  const p = await SparePart.findOneAndDelete({ id: +req.params.id });
  p ? res.json(p) : res.status(404).json({ error: 'Not found' });
});

// ========== MAINTENANCE HISTORY ==========
app.get('/api/history', async (req, res) => {
  const { assetId } = req.query;
  const query = assetId ? { assetId: +assetId } : {};
  const history = await History.find(query);
  res.json(history.sort((a, b) => new Date(b.date) - new Date(a.date)));
});
app.post('/api/history', async (req, res) => {
  const max = await History.findOne().sort('-id');
  const nextId = (max?.id || 0) + 1;
  const h = await History.create({ ...req.body, id: nextId });
  res.status(201).json(h);
});

// ========== FAILURES ==========
app.get('/api/failures', async (req, res) => {
  const { assetId } = req.query;
  const query = assetId ? { assetId: +assetId } : {};
  res.json(await Failure.find(query));
});

// ========== SETTINGS ==========
app.get('/api/settings', async (req, res) => {
  let settings = await SystemSettings.findOne();
  if (!settings) {
    settings = await SystemSettings.create({});
  }
  res.json(settings);
});

app.put('/api/settings', async (req, res) => {
  let settings = await SystemSettings.findOne();
  if (!settings) {
    settings = await SystemSettings.create({});
  }
  const updated = await SystemSettings.findByIdAndUpdate(settings._id, req.body, { new: true });
  res.json(updated);
});

// ========== DASHBOARD / ANALYTICS ==========
app.get('/api/analytics/mtbf', async (req, res) => {
  const assets = await Asset.find();
  const failures = await Failure.find();
  const mtbfData = assets.map(a => {
    const af = failures.filter(f => f.assetId === a.id);
    const mtbf = af.length > 0 ? Math.round(a.totalHours / af.length) : a.totalHours;
    let rating = 'excellent';
    if (mtbf < 100) rating = 'critical';
    else if (mtbf < 500) rating = 'poor';
    else if (mtbf < 2000) rating = 'fair';
    else if (mtbf < 5000) rating = 'good';
    return { ...a.toObject(), mtbf, failures: af.length, rating };
  });
  res.json(mtbfData);
});

app.get('/api/dashboard', async (req, res) => {
  const assets = await Asset.find();
  const workOrders = await WorkOrder.find();
  const schedules = await Schedule.find();
  const spareParts = await SparePart.find();

  const stats = {
    totalAssets: assets.length,
    operational: assets.filter(a => a.status === 'operational').length,
    needsMaintenance: assets.filter(a => a.status === 'needs_maintenance').length,
    underRepair: assets.filter(a => a.status === 'under_repair').length,
    offline: assets.filter(a => a.status === 'offline').length,
    pendingWO: workOrders.filter(w => w.status === 'pending').length,
    activeWO: workOrders.filter(w => w.status === 'in_progress').length,
    completedWO: workOrders.filter(w => w.status === 'completed').length,
    overdueSchedules: schedules.filter(s => s.status === 'overdue').length,
    lowStock: spareParts.filter(p => p.quantity <= p.minStock).length,
    monthlyData: [
      { month: 'Nov', preventive: 8, corrective: 3 },
      { month: 'Dec', preventive: 10, corrective: 2 },
      { month: 'Jan', preventive: 7, corrective: 4 },
      { month: 'Feb', preventive: 9, corrective: 3 },
      { month: 'Mar', preventive: 12, corrective: 5 },
      { month: 'Apr', preventive: 11, corrective: 3 },
    ],
    failureTrends: [
      { month: 'Nov', failures: 1 },
      { month: 'Dec', failures: 0 },
      { month: 'Jan', failures: 2 },
      { month: 'Feb', failures: 2 },
      { month: 'Mar', failures: 2 },
      { month: 'Apr', failures: 2 },
    ],
  };
  res.json(stats);
});

const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🔧 PMMS Backend running on http://localhost:${PORT}`);
  });
});
