import mongoose from 'mongoose';

const assetSchema = new mongoose.Schema({
  id: Number,
  name: String,
  type: String,
  location: String,
  status: { type: String, default: 'operational' },
  installDate: String,
  lastMaintenance: String,
  totalHours: Number,
  manufacturer: String
});

const userSchema = new mongoose.Schema({
  id: Number,
  name: String,
  role: String,
  email: String,
  avatar: String
});

const scheduleSchema = new mongoose.Schema({
  id: Number,
  assetId: Number,
  type: String,
  nextDue: String,
  status: String,
  assignedTo: Number,
  description: String
});

const workOrderSchema = new mongoose.Schema({
  id: Number,
  assetId: Number,
  technicianId: Number,
  type: String,
  priority: String,
  status: String,
  createdAt: String,
  completedAt: String,
  notes: String,
  partsUsed: Array
});

const sparePartSchema = new mongoose.Schema({
  id: Number,
  name: String,
  category: String,
  quantity: Number,
  minStock: Number,
  unitPrice: Number,
  supplier: String,
  linkedAssets: Array
});

const historySchema = new mongoose.Schema({
  id: Number,
  assetId: Number,
  workOrderId: Number,
  date: String,
  type: String,
  technicianId: Number,
  description: String,
  partsUsed: Array,
  duration: Number,
  failureType: String
});

const failureSchema = new mongoose.Schema({
  id: Number,
  assetId: Number,
  date: String,
  description: String,
  downtime: Number,
  resolved: Boolean
});

const systemSettingsSchema = new mongoose.Schema({
  profile: {
    fullName: { type: String, default: 'Rajesh Kumar' },
    email: { type: String, default: 'rajesh.kumar@enterprise.com' }
  },
  security: {
    twoFactor: { type: Boolean, default: false },
    twoFactorMethod: { type: String, default: 'authenticator' },
    sessionTimeout: { type: String, default: '30m' },
    loginAlerts: { type: Boolean, default: true },
    whitelistedIps: { type: Array, default: [] },
    passwordExpiry: { type: String, default: '90d' },
    requireComplexPasswords: { type: Boolean, default: true },
    failedLoginLockout: { type: Number, default: 5 }
  },
  appearance: {
    darkMode: { type: Boolean, default: true },
    layout: { type: String, default: 'Comfortable' },
    accentColor: { type: String, default: '#8b5cf6' },
    reducedMotion: { type: Boolean, default: false }
  },
  notifications: {
    emailNotifications: { type: Boolean, default: true },
    auditReminders: { type: Boolean, default: true },
    taskAlerts: { type: Boolean, default: true },
    slackWebhook: { type: String, default: '' },
    dailyDigest: { type: Boolean, default: false },
    smsAlerts: { type: Boolean, default: false }
  },
  organization: {
    companyName: { type: String, default: 'TechCorp Industries' },
    timeZone: { type: String, default: 'UTC+05:30 (India Standard Time)' },
    locations: { type: Array, default: ['New York HQ', 'London Branch'] },
    departments: { type: Array, default: ['Maintenance', 'Operations'] },
    currency: { type: String, default: 'USD' },
    dataRetention: { type: String, default: '1 year' },
    ssoEnabled: { type: Boolean, default: false },
    ssoProvider: { type: String, default: 'Azure AD' }
  },
  developer: {
    apiKey: { type: String, default: 'pmms_live_9a8b7c6d5e4f3g2h1' },
    webhookUrl: { type: String, default: '' },
    apiUsageLimit: { type: Number, default: 10000 }
  }
});

export const Asset = mongoose.model('Asset', assetSchema);
export const User = mongoose.model('User', userSchema);
export const Schedule = mongoose.model('Schedule', scheduleSchema);
export const WorkOrder = mongoose.model('WorkOrder', workOrderSchema);
export const SparePart = mongoose.model('SparePart', sparePartSchema);
export const History = mongoose.model('History', historySchema);
export const Failure = mongoose.model('Failure', failureSchema);
export const SystemSettings = mongoose.model('SystemSettings', systemSettingsSchema);
