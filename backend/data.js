// In-memory data store for PMMS Backend
let nextId = { users: 7, assets: 11, schedules: 16, workOrders: 13, spareParts: 13, history: 21, failures: 9 };

export const users = [
  { id: 1, name: 'Rajesh Kumar', role: 'admin', email: 'rajesh@factory.com' },
  { id: 2, name: 'Amit Sharma', role: 'technician', email: 'amit@factory.com' },
  { id: 3, name: 'Priya Patel', role: 'technician', email: 'priya@factory.com' },
  { id: 4, name: 'Vikram Singh', role: 'technician', email: 'vikram@factory.com' },
  { id: 5, name: 'Neha Gupta', role: 'technician', email: 'neha@factory.com' },
  { id: 6, name: 'Suresh Reddy', role: 'admin', email: 'suresh@factory.com' },
];

export const assets = [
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

export const schedules = [
  { id: 1, assetId: 1, type: 'weekly', nextDue: '2025-05-05', status: 'pending', assignedTo: 2, description: 'Lubrication and spindle check' },
  { id: 2, assetId: 2, type: 'monthly', nextDue: '2025-05-18', status: 'pending', assignedTo: 3, description: 'Hydraulic fluid level check' },
  { id: 3, assetId: 3, type: 'weekly', nextDue: '2025-05-02', status: 'overdue', assignedTo: 4, description: 'Weld tip replacement' },
  { id: 4, assetId: 4, type: 'daily', nextDue: '2025-05-01', status: 'completed', assignedTo: 2, description: 'Coolant level check' },
  { id: 5, assetId: 5, type: 'weekly', nextDue: '2025-05-03', status: 'in_progress', assignedTo: 5, description: 'Belt tension adjustment' },
  { id: 6, assetId: 6, type: 'monthly', nextDue: '2025-05-28', status: 'pending', assignedTo: 3, description: 'Air filter replacement' },
  { id: 7, assetId: 7, type: 'weekly', nextDue: '2025-05-06', status: 'pending', assignedTo: 4, description: 'Nozzle cleaning' },
  { id: 8, assetId: 8, type: 'monthly', nextDue: '2025-05-15', status: 'pending', assignedTo: 5, description: 'Filter replacement' },
  { id: 9, assetId: 9, type: 'weekly', nextDue: '2025-04-28', status: 'overdue', assignedTo: 2, description: 'Full diagnostic' },
  { id: 10, assetId: 10, type: 'daily', nextDue: '2025-05-01', status: 'pending', assignedTo: 3, description: 'Sensor calibration' },
];

export const workOrders = [
  { id: 1, assetId: 5, technicianId: 5, type: 'corrective', priority: 'critical', status: 'in_progress', createdAt: '2025-04-28', completedAt: null, notes: 'Conveyor belt snapped during operation.', partsUsed: [{ partId: 3, qty: 1 }] },
  { id: 2, assetId: 3, technicianId: 4, type: 'preventive', priority: 'high', status: 'pending', createdAt: '2025-04-29', completedAt: null, notes: 'Weld tip replacement - signs of wear.', partsUsed: [] },
  { id: 3, assetId: 9, technicianId: 2, type: 'corrective', priority: 'high', status: 'in_progress', createdAt: '2025-04-25', completedAt: null, notes: 'Spindle motor overheating.', partsUsed: [{ partId: 1, qty: 2 }] },
  { id: 4, assetId: 1, technicianId: 2, type: 'preventive', priority: 'medium', status: 'completed', createdAt: '2025-04-20', completedAt: '2025-04-20', notes: 'Weekly lubrication completed.', partsUsed: [{ partId: 6, qty: 1 }] },
  { id: 5, assetId: 8, technicianId: 5, type: 'preventive', priority: 'medium', status: 'pending', createdAt: '2025-04-30', completedAt: null, notes: 'Paint filter reduced flow.', partsUsed: [] },
  { id: 6, assetId: 2, technicianId: 3, type: 'preventive', priority: 'low', status: 'completed', createdAt: '2025-04-18', completedAt: '2025-04-18', notes: 'Hydraulic fluid check.', partsUsed: [{ partId: 5, qty: 2 }] },
  { id: 7, assetId: 6, technicianId: 3, type: 'preventive', priority: 'low', status: 'completed', createdAt: '2025-04-22', completedAt: '2025-04-22', notes: 'Air filter replaced.', partsUsed: [{ partId: 7, qty: 1 }] },
  { id: 8, assetId: 4, technicianId: 2, type: 'preventive', priority: 'medium', status: 'completed', createdAt: '2025-04-25', completedAt: '2025-04-25', notes: 'Coolant replaced.', partsUsed: [{ partId: 8, qty: 3 }] },
  { id: 9, assetId: 7, technicianId: 4, type: 'corrective', priority: 'high', status: 'completed', createdAt: '2025-04-15', completedAt: '2025-04-16', notes: 'Nozzle blockage cleared.', partsUsed: [{ partId: 9, qty: 1 }] },
  { id: 10, assetId: 10, technicianId: 3, type: 'preventive', priority: 'low', status: 'completed', createdAt: '2025-04-28', completedAt: '2025-04-28', notes: 'Sensor calibration.', partsUsed: [] },
  { id: 11, assetId: 1, technicianId: 4, type: 'corrective', priority: 'medium', status: 'completed', createdAt: '2025-04-10', completedAt: '2025-04-11', notes: 'Vibration fix.', partsUsed: [{ partId: 2, qty: 4 }] },
  { id: 12, assetId: 5, technicianId: 5, type: 'corrective', priority: 'high', status: 'completed', createdAt: '2025-04-05', completedAt: '2025-04-06', notes: 'Roller bearing replaced.', partsUsed: [{ partId: 1, qty: 1 }] },
];

export const spareParts = [
  { id: 1, name: 'Ball Bearing 6205', category: 'Bearings', quantity: 8, minStock: 10, unitPrice: 450, supplier: 'SKF India', linkedAssets: [4, 5, 9] },
  { id: 2, name: 'M10 Hex Bolt Set', category: 'Fasteners', quantity: 120, minStock: 50, unitPrice: 15, supplier: 'Tata Steel', linkedAssets: [1, 4, 9] },
  { id: 3, name: 'Conveyor Belt 12m', category: 'Belts', quantity: 2, minStock: 3, unitPrice: 12500, supplier: 'Continental', linkedAssets: [5] },
  { id: 4, name: 'Welding Tips Pack', category: 'Consumables', quantity: 5, minStock: 3, unitPrice: 2800, supplier: 'Lincoln Electric', linkedAssets: [3] },
  { id: 5, name: 'Hydraulic Oil 20L', category: 'Lubricants', quantity: 4, minStock: 5, unitPrice: 3200, supplier: 'Castrol', linkedAssets: [2] },
  { id: 6, name: 'Machine Lubricant 5L', category: 'Lubricants', quantity: 12, minStock: 6, unitPrice: 850, supplier: 'Shell', linkedAssets: [1, 4, 7, 9] },
  { id: 7, name: 'Air Filter Element', category: 'Filters', quantity: 3, minStock: 5, unitPrice: 1200, supplier: 'Atlas Copco', linkedAssets: [6] },
  { id: 8, name: 'Coolant Concentrate', category: 'Coolants', quantity: 6, minStock: 4, unitPrice: 1800, supplier: 'Fuchs', linkedAssets: [1, 4, 9] },
  { id: 9, name: 'Injection Nozzle Tip', category: 'Nozzles', quantity: 7, minStock: 5, unitPrice: 5500, supplier: 'Arburg', linkedAssets: [7] },
  { id: 10, name: 'Paint Spray Filter', category: 'Filters', quantity: 2, minStock: 4, unitPrice: 950, supplier: 'Graco', linkedAssets: [8] },
  { id: 11, name: 'V-Belt A68', category: 'Belts', quantity: 4, minStock: 3, unitPrice: 680, supplier: 'Gates', linkedAssets: [2, 6] },
  { id: 12, name: 'Servo Motor Encoder', category: 'Electronics', quantity: 1, minStock: 2, unitPrice: 15000, supplier: 'FANUC', linkedAssets: [3] },
];

export const maintenanceHistory = [
  { id: 1, assetId: 1, workOrderId: 4, date: '2025-04-20', type: 'preventive', technicianId: 2, description: 'Weekly lubrication completed', partsUsed: ['Machine Lubricant'], duration: 45, failureType: null },
  { id: 2, assetId: 1, workOrderId: 11, date: '2025-04-10', type: 'corrective', technicianId: 4, description: 'Tool holder bolts tightened', partsUsed: ['M10 Hex Bolt Set'], duration: 120, failureType: 'mechanical' },
  { id: 3, assetId: 2, workOrderId: 6, date: '2025-04-18', type: 'preventive', technicianId: 3, description: 'Hydraulic fluid check', partsUsed: ['Hydraulic Oil'], duration: 60, failureType: null },
  { id: 4, assetId: 3, date: '2025-03-10', type: 'preventive', technicianId: 4, description: 'Weld tip replacement', partsUsed: ['Welding Tips'], duration: 90, failureType: null },
  { id: 5, assetId: 4, workOrderId: 8, date: '2025-04-25', type: 'preventive', technicianId: 2, description: 'Coolant replaced', partsUsed: ['Coolant Concentrate'], duration: 55, failureType: null },
  { id: 6, assetId: 5, workOrderId: 12, date: '2025-04-05', type: 'corrective', technicianId: 5, description: 'Roller bearing replaced', partsUsed: ['Ball Bearing', 'Lubricant'], duration: 180, failureType: 'bearing' },
  { id: 7, assetId: 5, date: '2025-03-15', type: 'corrective', technicianId: 5, description: 'Emergency belt re-tensioning', partsUsed: [], duration: 60, failureType: 'belt' },
  { id: 8, assetId: 6, workOrderId: 7, date: '2025-04-22', type: 'preventive', technicianId: 3, description: 'Air filter replacement', partsUsed: ['Air Filter Element'], duration: 40, failureType: null },
  { id: 9, assetId: 7, workOrderId: 9, date: '2025-04-15', type: 'corrective', technicianId: 4, description: 'Nozzle blockage cleared', partsUsed: ['Injection Nozzle Tip'], duration: 150, failureType: 'blockage' },
  { id: 10, assetId: 9, date: '2025-02-15', type: 'corrective', technicianId: 2, description: 'Spindle bearing replacement', partsUsed: ['Ball Bearing'], duration: 300, failureType: 'bearing' },
  { id: 11, assetId: 9, date: '2025-01-10', type: 'corrective', technicianId: 2, description: 'Motor overheating fix', partsUsed: [], duration: 480, failureType: 'electrical' },
  { id: 12, assetId: 10, workOrderId: 10, date: '2025-04-28', type: 'preventive', technicianId: 3, description: 'Sensor calibration', partsUsed: [], duration: 30, failureType: null },
];

export const failures = [
  { id: 1, assetId: 1, date: '2025-04-10', description: 'Tool holder vibration', downtime: 2, resolved: true },
  { id: 2, assetId: 2, date: '2025-03-18', description: 'Hydraulic seal failure', downtime: 4, resolved: true },
  { id: 3, assetId: 3, date: '2025-02-10', description: 'Servo motor encoder malfunction', downtime: 6, resolved: true },
  { id: 4, assetId: 5, date: '2025-04-28', description: 'Conveyor belt snapped', downtime: 8, resolved: false },
  { id: 5, assetId: 5, date: '2025-03-15', description: 'Belt tension loss', downtime: 1, resolved: true },
  { id: 6, assetId: 7, date: '2025-04-15', description: 'Injection nozzle blockage', downtime: 3, resolved: true },
  { id: 7, assetId: 9, date: '2025-02-15', description: 'Spindle bearing seized', downtime: 5, resolved: true },
  { id: 8, assetId: 9, date: '2025-01-10', description: 'Motor overheating', downtime: 8, resolved: true },
];

export const getNextId = (entity) => nextId[entity]++;
