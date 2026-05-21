export default function StatusBadge({ status, type = 'status' }) {
  const statusMap = {
    operational: { label: 'Operational', cls: 'success' },
    needs_maintenance: { label: 'Needs Maint.', cls: 'warning' },
    under_repair: { label: 'Under Repair', cls: 'danger' },
    offline: { label: 'Offline', cls: 'info' },
    pending: { label: 'Pending', cls: 'warning' },
    in_progress: { label: 'In Progress', cls: 'cyan' },
    completed: { label: 'Completed', cls: 'success' },
    overdue: { label: 'Overdue', cls: 'danger' },
    critical: { label: 'Critical', cls: 'danger' },
    high: { label: 'High', cls: 'orange' },
    medium: { label: 'Medium', cls: 'warning' },
    low: { label: 'Low', cls: 'success' },
    daily: { label: 'Daily', cls: 'cyan' },
    weekly: { label: 'Weekly', cls: 'info' },
    monthly: { label: 'Monthly', cls: 'orange' },
    preventive: { label: 'Preventive', cls: 'info' },
    corrective: { label: 'Corrective', cls: 'danger' },
  };

  const info = statusMap[status] || { label: status, cls: 'info' };
  return <span className={`badge ${info.cls}`}>{info.label}</span>;
}
