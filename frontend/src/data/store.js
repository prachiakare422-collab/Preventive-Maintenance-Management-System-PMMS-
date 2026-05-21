// ============================================================
// PMMS In-Memory Data Store — Mock Manufacturing Data
// ============================================================

let nextId = { users: 7, assets: 11, schedules: 16, workOrders: 21, spareParts: 13, history: 26, failures: 9 };

const users = [
  { id: 1, name: 'Rajesh Kumar', role: 'admin', email: 'rajesh@factory.com', avatar: 'RK' },
  { id: 2, name: 'Amit Sharma', role: 'technician', email: 'amit@factory.com', avatar: 'AS' },
  { id: 3, name: 'Priya Patel', role: 'technician', email: 'priya@factory.com', avatar: 'PP' },
  { id: 4, name: 'Vikram Singh', role: 'technician', email: 'vikram@factory.com', avatar: 'VS' },
  { id: 5, name: 'Neha Gupta', role: 'technician', email: 'neha@factory.com', avatar: 'NG' },
  { id: 6, name: 'Suresh Reddy', role: 'admin', email: 'suresh@factory.com', avatar: 'SR' },
];

const assets = [
  { id: 1, name: 'CNC Milling Machine #1', type: 'CNC Machine', location: 'Shop Floor A', status: 'operational', installDate: '2022-03-15', lastMaintenance: '2025-04-20', totalHours: 8500, manufacturer: 'Haas Automation' },
  { id: 2, name: 'Hydraulic Press HP-200', type: 'Press', location: 'Shop Floor B', status: 'operational', installDate: '2021-06-10', lastMaintenance: '2025-04-18', totalHours: 12000, manufacturer: 'Schuler Group' },
  { id: 3, name: 'Welding Robot WR-05', type: 'Robot', location: 'Assembly Line 1', status: 'needs_maintenance', installDate: '2023-01-20', lastMaintenance: '2025-03-10', totalHours: 5200, manufacturer: 'FANUC' },
  { id: 4, name: 'Lathe Machine LT-300', type: 'Lathe', location: 'Shop Floor A', status: 'operational', installDate: '2020-11-05', lastMaintenance: '2025-04-25', totalHours: 15000, manufacturer: 'DMG Mori' },
  { id: 5, name: 'Conveyor Belt CB-12', type: 'Conveyor', location: 'Assembly Line 2', status: 'under_repair', installDate: '2022-08-12', lastMaintenance: '2025-04-10', totalHours: 9800, manufacturer: 'Siemens' },
  { id: 6, name: 'Air Compressor AC-500', type: 'Compressor', location: 'Utility Room', status: 'operational', installDate: '2021-02-28', lastMaintenance: '2025-04-22', totalHours: 18000, manufacturer: 'Atlas Copco' },
  { id: 7, name: 'Injection Molder IM-80', type: 'Molder', location: 'Shop Floor C', status: 'operational', installDate: '2023-05-14', lastMaintenance: '2025-04-15', totalHours: 4200, manufacturer: 'Arburg' },
  { id: 8, name: 'Paint Booth PB-03', type: 'Paint System', location: 'Finishing Area', status: 'needs_maintenance', installDate: '2022-10-01', lastMaintenance: '2025-03-28', totalHours: 7600, manufacturer: 'Graco' },
  { id: 9, name: 'CNC Lathe CL-200', type: 'CNC Machine', location: 'Shop Floor A', status: 'offline', installDate: '2019-07-22', lastMaintenance: '2025-02-15', totalHours: 22000, manufacturer: 'Mazak' },
  { id: 10, name: 'Packaging Machine PM-01', type: 'Packaging', location: 'Packaging Area', status: 'operational', installDate: '2024-01-10', lastMaintenance: '2025-04-28', totalHours: 2800, manufacturer: 'Bosch' },
];

const maintenanceSchedules = [
  { id: 1, assetId: 1, type: 'weekly', nextDue: '2025-05-05', status: 'pending', assignedTo: 2, description: 'Lubrication and spindle check' },
  { id: 2, assetId: 2, type: 'monthly', nextDue: '2025-05-18', status: 'pending', assignedTo: 3, description: 'Hydraulic fluid level check and filter replacement' },
  { id: 3, assetId: 3, type: 'weekly', nextDue: '2025-05-02', status: 'overdue', assignedTo: 4, description: 'Weld tip replacement and calibration' },
  { id: 4, assetId: 4, type: 'daily', nextDue: '2025-05-01', status: 'completed', assignedTo: 2, description: 'Coolant level check and chip cleanup' },
  { id: 5, assetId: 5, type: 'weekly', nextDue: '2025-05-03', status: 'in_progress', assignedTo: 5, description: 'Belt tension adjustment and roller inspection' },
  { id: 6, assetId: 6, type: 'monthly', nextDue: '2025-05-28', status: 'pending', assignedTo: 3, description: 'Air filter replacement and pressure test' },
  { id: 7, assetId: 7, type: 'weekly', nextDue: '2025-05-06', status: 'pending', assignedTo: 4, description: 'Nozzle cleaning and temperature calibration' },
  { id: 8, assetId: 8, type: 'monthly', nextDue: '2025-05-15', status: 'pending', assignedTo: 5, description: 'Filter replacement and ventilation check' },
  { id: 9, assetId: 9, type: 'weekly', nextDue: '2025-04-28', status: 'overdue', assignedTo: 2, description: 'Full diagnostic and bearing inspection' },
  { id: 10, assetId: 10, type: 'daily', nextDue: '2025-05-01', status: 'pending', assignedTo: 3, description: 'Sensor calibration and conveyor alignment' },
  { id: 11, assetId: 1, type: 'monthly', nextDue: '2025-05-20', status: 'pending', assignedTo: 4, description: 'Tool holder inspection and alignment check' },
  { id: 12, assetId: 2, type: 'daily', nextDue: '2025-05-01', status: 'completed', assignedTo: 5, description: 'Pressure gauge check' },
  { id: 13, assetId: 6, type: 'daily', nextDue: '2025-05-01', status: 'pending', assignedTo: 2, description: 'Drain moisture from tank' },
  { id: 14, assetId: 4, type: 'monthly', nextDue: '2025-05-25', status: 'pending', assignedTo: 3, description: 'Gear oil replacement' },
  { id: 15, assetId: 3, type: 'monthly', nextDue: '2025-05-22', status: 'pending', assignedTo: 4, description: 'Full servo motor diagnostic' },
];

const workOrders = [
  { id: 1, assetId: 5, technicianId: 5, type: 'corrective', priority: 'critical', status: 'in_progress', createdAt: '2025-04-28', completedAt: null, notes: 'Conveyor belt snapped during operation. Immediate replacement needed.', partsUsed: [{ partId: 3, qty: 1 }] },
  { id: 2, assetId: 3, technicianId: 4, type: 'preventive', priority: 'high', status: 'pending', createdAt: '2025-04-29', completedAt: null, notes: 'Scheduled weld tip replacement - showing signs of wear.', partsUsed: [] },
  { id: 3, assetId: 9, technicianId: 2, type: 'corrective', priority: 'high', status: 'in_progress', createdAt: '2025-04-25', completedAt: null, notes: 'Spindle motor overheating, bearing noise detected.', partsUsed: [{ partId: 1, qty: 2 }] },
  { id: 4, assetId: 1, technicianId: 2, type: 'preventive', priority: 'medium', status: 'completed', createdAt: '2025-04-20', completedAt: '2025-04-20', notes: 'Regular weekly lubrication completed.', partsUsed: [{ partId: 6, qty: 1 }] },
  { id: 5, assetId: 8, technicianId: 5, type: 'preventive', priority: 'medium', status: 'pending', createdAt: '2025-04-30', completedAt: null, notes: 'Paint filter showing reduced flow rate.', partsUsed: [] },
  { id: 6, assetId: 2, technicianId: 3, type: 'preventive', priority: 'low', status: 'completed', createdAt: '2025-04-18', completedAt: '2025-04-18', notes: 'Monthly hydraulic fluid check - levels normal.', partsUsed: [{ partId: 5, qty: 2 }] },
  { id: 7, assetId: 6, technicianId: 3, type: 'preventive', priority: 'low', status: 'completed', createdAt: '2025-04-22', completedAt: '2025-04-22', notes: 'Air filter replaced, pressure test passed.', partsUsed: [{ partId: 7, qty: 1 }] },
  { id: 8, assetId: 4, technicianId: 2, type: 'preventive', priority: 'medium', status: 'completed', createdAt: '2025-04-25', completedAt: '2025-04-25', notes: 'Coolant replaced, chips cleaned. All parameters normal.', partsUsed: [{ partId: 8, qty: 3 }] },
  { id: 9, assetId: 7, technicianId: 4, type: 'corrective', priority: 'high', status: 'completed', createdAt: '2025-04-15', completedAt: '2025-04-16', notes: 'Nozzle blockage cleared. Temperature sensor recalibrated.', partsUsed: [{ partId: 9, qty: 1 }] },
  { id: 10, assetId: 10, technicianId: 3, type: 'preventive', priority: 'low', status: 'completed', createdAt: '2025-04-28', completedAt: '2025-04-28', notes: 'Routine sensor calibration completed successfully.', partsUsed: [] },
  { id: 11, assetId: 1, technicianId: 4, type: 'corrective', priority: 'medium', status: 'completed', createdAt: '2025-04-10', completedAt: '2025-04-11', notes: 'Unusual vibration - tightened tool holder bolts.', partsUsed: [{ partId: 2, qty: 4 }] },
  { id: 12, assetId: 5, technicianId: 5, type: 'corrective', priority: 'high', status: 'completed', createdAt: '2025-04-05', completedAt: '2025-04-06', notes: 'Roller bearing replaced on section C.', partsUsed: [{ partId: 1, qty: 1 }, { partId: 6, qty: 1 }] },
];

const spareParts = [
  { id: 1, name: 'Ball Bearing 6205', category: 'Bearings', quantity: 8, minStock: 10, unitPrice: 450, supplier: 'SKF India', linkedAssets: [4, 5, 9] },
  { id: 2, name: 'M10 Hex Bolt Set', category: 'Fasteners', quantity: 120, minStock: 50, unitPrice: 15, supplier: 'Tata Steel', linkedAssets: [1, 4, 9] },
  { id: 3, name: 'Conveyor Belt 12m', category: 'Belts', quantity: 2, minStock: 3, unitPrice: 12500, supplier: 'Continental', linkedAssets: [5] },
  { id: 4, name: 'Welding Tips (Pack 20)', category: 'Consumables', quantity: 5, minStock: 3, unitPrice: 2800, supplier: 'Lincoln Electric', linkedAssets: [3] },
  { id: 5, name: 'Hydraulic Oil 20L', category: 'Lubricants', quantity: 4, minStock: 5, unitPrice: 3200, supplier: 'Castrol', linkedAssets: [2] },
  { id: 6, name: 'Machine Lubricant 5L', category: 'Lubricants', quantity: 12, minStock: 6, unitPrice: 850, supplier: 'Shell', linkedAssets: [1, 4, 7, 9] },
  { id: 7, name: 'Air Filter Element', category: 'Filters', quantity: 3, minStock: 5, unitPrice: 1200, supplier: 'Atlas Copco', linkedAssets: [6] },
  { id: 8, name: 'Coolant Concentrate 10L', category: 'Coolants', quantity: 6, minStock: 4, unitPrice: 1800, supplier: 'Fuchs', linkedAssets: [1, 4, 9] },
  { id: 9, name: 'Injection Nozzle Tip', category: 'Nozzles', quantity: 7, minStock: 5, unitPrice: 5500, supplier: 'Arburg', linkedAssets: [7] },
  { id: 10, name: 'Paint Spray Filter', category: 'Filters', quantity: 2, minStock: 4, unitPrice: 950, supplier: 'Graco', linkedAssets: [8] },
  { id: 11, name: 'V-Belt A68', category: 'Belts', quantity: 4, minStock: 3, unitPrice: 680, supplier: 'Gates', linkedAssets: [2, 6] },
  { id: 12, name: 'Servo Motor Encoder', category: 'Electronics', quantity: 1, minStock: 2, unitPrice: 15000, supplier: 'FANUC', linkedAssets: [3] },
];

const maintenanceHistory = [
  { id: 1, assetId: 1, workOrderId: 4, date: '2025-04-20', type: 'preventive', technicianId: 2, description: 'Weekly lubrication completed', partsUsed: ['Machine Lubricant'], duration: 45, failureType: null },
  { id: 2, assetId: 1, workOrderId: 11, date: '2025-04-10', type: 'corrective', technicianId: 4, description: 'Tool holder bolts tightened - vibration fix', partsUsed: ['M10 Hex Bolt Set'], duration: 120, failureType: 'mechanical' },
  { id: 3, assetId: 2, workOrderId: 6, date: '2025-04-18', type: 'preventive', technicianId: 3, description: 'Hydraulic fluid check and top-up', partsUsed: ['Hydraulic Oil'], duration: 60, failureType: null },
  { id: 4, assetId: 3, date: '2025-03-10', type: 'preventive', technicianId: 4, description: 'Weld tip replacement', partsUsed: ['Welding Tips'], duration: 90, failureType: null },
  { id: 5, assetId: 4, workOrderId: 8, date: '2025-04-25', type: 'preventive', technicianId: 2, description: 'Coolant replaced and chip cleanup', partsUsed: ['Coolant Concentrate'], duration: 55, failureType: null },
  { id: 6, assetId: 5, workOrderId: 12, date: '2025-04-05', type: 'corrective', technicianId: 5, description: 'Roller bearing replaced section C', partsUsed: ['Ball Bearing', 'Lubricant'], duration: 180, failureType: 'bearing' },
  { id: 7, assetId: 5, date: '2025-03-15', type: 'corrective', technicianId: 5, description: 'Emergency belt re-tensioning', partsUsed: [], duration: 60, failureType: 'belt' },
  { id: 8, assetId: 6, workOrderId: 7, date: '2025-04-22', type: 'preventive', technicianId: 3, description: 'Air filter replacement', partsUsed: ['Air Filter Element'], duration: 40, failureType: null },
  { id: 9, assetId: 7, workOrderId: 9, date: '2025-04-15', type: 'corrective', technicianId: 4, description: 'Nozzle blockage cleared', partsUsed: ['Injection Nozzle Tip'], duration: 150, failureType: 'blockage' },
  { id: 10, assetId: 8, date: '2025-03-28', type: 'preventive', technicianId: 5, description: 'Filter replacement', partsUsed: ['Paint Spray Filter'], duration: 50, failureType: null },
  { id: 11, assetId: 9, date: '2025-02-15', type: 'corrective', technicianId: 2, description: 'Spindle bearing replacement', partsUsed: ['Ball Bearing'], duration: 300, failureType: 'bearing' },
  { id: 12, assetId: 9, date: '2025-01-10', type: 'corrective', technicianId: 2, description: 'Motor overheating fix - rewinding', partsUsed: [], duration: 480, failureType: 'electrical' },
  { id: 13, assetId: 10, workOrderId: 10, date: '2025-04-28', type: 'preventive', technicianId: 3, description: 'Sensor calibration', partsUsed: [], duration: 30, failureType: null },
  { id: 14, assetId: 1, date: '2025-03-20', type: 'preventive', technicianId: 2, description: 'Monthly alignment check', partsUsed: [], duration: 90, failureType: null },
  { id: 15, assetId: 2, date: '2025-03-18', type: 'corrective', technicianId: 3, description: 'Hydraulic seal replacement', partsUsed: ['Hydraulic Oil'], duration: 240, failureType: 'seal' },
  { id: 16, assetId: 4, date: '2025-03-25', type: 'preventive', technicianId: 2, description: 'Gear oil change', partsUsed: ['Machine Lubricant'], duration: 75, failureType: null },
  { id: 17, assetId: 6, date: '2025-03-22', type: 'preventive', technicianId: 3, description: 'Moisture drain and pressure test', partsUsed: [], duration: 25, failureType: null },
  { id: 18, assetId: 5, date: '2025-02-20', type: 'preventive', technicianId: 5, description: 'Belt tension check', partsUsed: [], duration: 35, failureType: null },
  { id: 19, assetId: 3, date: '2025-02-10', type: 'corrective', technicianId: 4, description: 'Servo motor encoder fault', partsUsed: ['Servo Motor Encoder'], duration: 360, failureType: 'electrical' },
  { id: 20, assetId: 7, date: '2025-03-15', type: 'preventive', technicianId: 4, description: 'Temperature calibration', partsUsed: [], duration: 45, failureType: null },
];

const failures = [
  { id: 1, assetId: 1, date: '2025-04-10', description: 'Tool holder vibration causing poor surface finish', downtime: 2, resolved: true },
  { id: 2, assetId: 2, date: '2025-03-18', description: 'Hydraulic seal failure - fluid leak', downtime: 4, resolved: true },
  { id: 3, assetId: 3, date: '2025-02-10', description: 'Servo motor encoder malfunction', downtime: 6, resolved: true },
  { id: 4, assetId: 5, date: '2025-04-28', description: 'Conveyor belt snapped mid-operation', downtime: 8, resolved: false },
  { id: 5, assetId: 5, date: '2025-03-15', description: 'Belt tension loss causing slippage', downtime: 1, resolved: true },
  { id: 6, assetId: 7, date: '2025-04-15', description: 'Injection nozzle blockage', downtime: 3, resolved: true },
  { id: 7, assetId: 9, date: '2025-02-15', description: 'Spindle bearing seized', downtime: 5, resolved: true },
  { id: 8, assetId: 9, date: '2025-01-10', description: 'Motor overheating - winding damage', downtime: 8, resolved: true },
];

// ============== CRUD OPERATIONS ==============
export const getUsers = () => [...users];
export const getTechnicians = () => users.filter(u => u.role === 'technician');
export const getUserById = (id) => users.find(u => u.id === id);

export const getAssets = () => [...assets];
export const getAssetById = (id) => assets.find(a => a.id === id);
export const addAsset = (asset) => { const a = { ...asset, id: nextId.assets++ }; assets.push(a); return a; };
export const updateAsset = (id, data) => { const i = assets.findIndex(a => a.id === id); if (i >= 0) { assets[i] = { ...assets[i], ...data }; return assets[i]; } return null; };
export const deleteAsset = (id) => { const i = assets.findIndex(a => a.id === id); if (i >= 0) return assets.splice(i, 1)[0]; return null; };

export const getSchedules = () => [...maintenanceSchedules];
export const getScheduleById = (id) => maintenanceSchedules.find(s => s.id === id);
export const addSchedule = (s) => { const item = { ...s, id: nextId.schedules++ }; maintenanceSchedules.push(item); return item; };
export const updateSchedule = (id, data) => { const i = maintenanceSchedules.findIndex(s => s.id === id); if (i >= 0) { maintenanceSchedules[i] = { ...maintenanceSchedules[i], ...data }; return maintenanceSchedules[i]; } return null; };
export const deleteSchedule = (id) => { const i = maintenanceSchedules.findIndex(s => s.id === id); if (i >= 0) return maintenanceSchedules.splice(i, 1)[0]; return null; };

export const getWorkOrders = () => [...workOrders];
export const getWorkOrderById = (id) => workOrders.find(w => w.id === id);
export const addWorkOrder = (w) => { const item = { ...w, id: nextId.workOrders++ }; workOrders.push(item); return item; };
export const updateWorkOrder = (id, data) => { const i = workOrders.findIndex(w => w.id === id); if (i >= 0) { workOrders[i] = { ...workOrders[i], ...data }; return workOrders[i]; } return null; };

export const getSpareParts = () => [...spareParts];
export const getSparePartById = (id) => spareParts.find(p => p.id === id);
export const addSparePart = (p) => { const item = { ...p, id: nextId.spareParts++ }; spareParts.push(item); return item; };
export const updateSparePart = (id, data) => { const i = spareParts.findIndex(p => p.id === id); if (i >= 0) { spareParts[i] = { ...spareParts[i], ...data }; return spareParts[i]; } return null; };
export const deleteSparePart = (id) => { const i = spareParts.findIndex(p => p.id === id); if (i >= 0) return spareParts.splice(i, 1)[0]; return null; };

export const getHistory = () => [...maintenanceHistory];
export const getHistoryByAsset = (assetId) => maintenanceHistory.filter(h => h.assetId === assetId).sort((a, b) => new Date(b.date) - new Date(a.date));
export const addHistory = (h) => { const item = { ...h, id: nextId.history++ }; maintenanceHistory.push(item); return item; };

export const getFailures = () => [...failures];
export const getFailuresByAsset = (assetId) => failures.filter(f => f.assetId === assetId);

// ============== COMPUTED / ANALYTICS ==============
export const getLowStockParts = () => spareParts.filter(p => p.quantity <= p.minStock);

export const getMTBF = (assetId) => {
  const asset = assets.find(a => a.id === assetId);
  const assetFailures = failures.filter(f => f.assetId === assetId);
  if (!asset || assetFailures.length === 0) return { mtbf: asset ? asset.totalHours : 0, failures: 0, totalHours: asset ? asset.totalHours : 0, rating: 'excellent' };
  const mtbf = Math.round(asset.totalHours / assetFailures.length);
  let rating = 'excellent';
  if (mtbf < 100) rating = 'critical';
  else if (mtbf < 500) rating = 'poor';
  else if (mtbf < 2000) rating = 'fair';
  else if (mtbf < 5000) rating = 'good';
  return { mtbf, failures: assetFailures.length, totalHours: asset.totalHours, rating };
};

export const getAllMTBF = () => assets.map(a => ({ ...a, ...getMTBF(a.id) }));

export const getDashboardStats = () => {
  const totalAssets = assets.length;
  const operational = assets.filter(a => a.status === 'operational').length;
  const needsMaintenance = assets.filter(a => a.status === 'needs_maintenance').length;
  const underRepair = assets.filter(a => a.status === 'under_repair').length;
  const offline = assets.filter(a => a.status === 'offline').length;
  const pendingWO = workOrders.filter(w => w.status === 'pending').length;
  const activeWO = workOrders.filter(w => w.status === 'in_progress').length;
  const completedWO = workOrders.filter(w => w.status === 'completed').length;
  const overdueSchedules = maintenanceSchedules.filter(s => s.status === 'overdue').length;
  const lowStock = spareParts.filter(p => p.quantity <= p.minStock).length;
  return { totalAssets, operational, needsMaintenance, underRepair, offline, pendingWO, activeWO, completedWO, overdueSchedules, lowStock };
};

export const getMonthlyMaintenanceData = () => [
  { month: 'Nov', preventive: 8, corrective: 3 },
  { month: 'Dec', preventive: 10, corrective: 2 },
  { month: 'Jan', preventive: 7, corrective: 4 },
  { month: 'Feb', preventive: 9, corrective: 3 },
  { month: 'Mar', preventive: 12, corrective: 5 },
  { month: 'Apr', preventive: 11, corrective: 3 },
];

export const getAssetHealthDistribution = () => {
  const s = getDashboardStats();
  return [
    { name: 'Operational', value: s.operational, fill: '#10b981' },
    { name: 'Needs Maint.', value: s.needsMaintenance, fill: '#f59e0b' },
    { name: 'Under Repair', value: s.underRepair, fill: '#ef4444' },
    { name: 'Offline', value: s.offline, fill: '#6e7681' },
  ];
};

export const getFailureTrends = () => [
  { month: 'Nov', failures: 1 },
  { month: 'Dec', failures: 0 },
  { month: 'Jan', failures: 2 },
  { month: 'Feb', failures: 2 },
  { month: 'Mar', failures: 2 },
  { month: 'Apr', failures: 2 },
];

// Health score 0-100 for an asset based on failures and status
export const getHealthScore = (asset) => {
  const assetFailures = failures.filter(f => f.assetId === asset.id);
  let score = 100;
  score -= assetFailures.filter(f => !f.resolved).length * 20;
  score -= assetFailures.filter(f => f.resolved).length * 5;
  if (asset.status === 'offline') score -= 40;
  else if (asset.status === 'under_repair') score -= 25;
  else if (asset.status === 'needs_maintenance') score -= 15;
  return Math.max(0, Math.min(100, Math.round(score)));
};

// Cost tracker: sum of parts used in work orders for an asset
export const getAssetCosts = (assetId) => {
  const assetWOs = workOrders.filter(w => w.assetId === assetId);
  let totalCost = 0;
  const breakdown = [];
  assetWOs.forEach(wo => {
    let woCost = 0;
    (wo.partsUsed || []).forEach(pu => {
      const part = spareParts.find(p => p.id === pu.partId);
      if (part) { woCost += part.unitPrice * pu.qty; }
    });
    totalCost += woCost;
    breakdown.push({ woId: wo.id, type: wo.type, date: wo.createdAt || wo.completedAt, cost: woCost, notes: wo.notes });
  });
  return { totalCost, breakdown, workOrderCount: assetWOs.length };
};

// Predicted next failure date based on MTBF
export const getPredictedFailureDate = (assetId) => {
  const asset = assets.find(a => a.id === assetId);
  if (!asset) return null;
  const { mtbf } = getMTBF(assetId);
  const hoursPerDay = 8;
  const daysToNextFailure = Math.round(mtbf / hoursPerDay);
  const lastDate = new Date(asset.lastMaintenance);
  lastDate.setDate(lastDate.getDate() + daysToNextFailure);
  return { date: lastDate.toISOString().split('T')[0], daysFromNow: Math.round((lastDate - new Date()) / (1000 * 60 * 60 * 24)) };
};
