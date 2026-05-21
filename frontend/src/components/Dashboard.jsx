import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import { Factory, ClipboardList, AlertTriangle, Package, TrendingUp, TrendingDown, Clock, Wrench, CheckCircle2, ArrowRight, BrainCircuit, Activity } from 'lucide-react';
import { getDashboardStats, getMonthlyMaintenanceData, getAssetHealthDistribution, getFailureTrends, getWorkOrders, getSchedules, getLowStockParts, getUserById, getAssetById } from '../data/store';
import StatusBadge from './StatusBadge';
import { useNavigate } from 'react-router-dom';

const tooltipStyle = { backgroundColor: '#1c2333', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '8px', color: '#f0f6fc', fontSize: '0.8rem' };

export default function Dashboard() {
  const navigate = useNavigate();
  const stats = getDashboardStats();
  const monthlyData = getMonthlyMaintenanceData();
  const healthData = getAssetHealthDistribution();
  const failureData = getFailureTrends();
  const recentWO = getWorkOrders().filter(w => w.status !== 'completed').slice(0, 5);
  const overdueSchedules = getSchedules().filter(s => s.status === 'overdue');
  const lowStockParts = getLowStockParts().slice(0, 4);

  const statCards = [
    { label: 'Total Assets', value: stats.totalAssets, icon: <Factory size={22} />, cls: 'orange', change: '+2 this month', positive: true },
    { label: 'Active Work Orders', value: stats.activeWO + stats.pendingWO, icon: <ClipboardList size={22} />, cls: 'cyan', change: `${stats.pendingWO} pending`, positive: false },
    { label: 'Overdue Tasks', value: stats.overdueSchedules, icon: <AlertTriangle size={22} />, cls: 'red', change: 'Requires attention', positive: false },
    { label: 'Low Stock Alerts', value: stats.lowStock, icon: <Package size={22} />, cls: 'warning', change: 'Items below min', positive: false },
  ];

  const recentActivity = [
    { id: 1, action: "John Doe completed Work Order #102", time: "10 mins ago", type: 'green' },
    { id: 2, action: "Asset #45 (CNC Machine) reported high vibration", time: "1 hour ago", type: 'red' },
    { id: 3, action: "Spare Part Inventory for 'Filters' is critically low", time: "3 hours ago", type: 'orange' },
    { id: 4, action: "System automatic backup completed", time: "5 hours ago", type: 'blue' }
  ];

  return (
    <div className="animate-fade-in">
      {/* Stat Cards */}
      <div className="dashboard-grid stagger-children">
        {statCards.map((s, i) => (
          <div key={i} className="card glass-panel">
            <div className="stat-card">
              <div className="stat-info">
                <h3>{s.label}</h3>
                <div className="value">{s.value}</div>
                <div className={`change ${s.positive ? 'positive' : 'negative'}`}>
                  {s.positive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                  {s.change}
                </div>
              </div>
              <div className={`stat-icon ${s.cls}`}>{s.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* AI Insights Row */}
      <div className="card glass-panel" style={{ marginBottom: '1.5rem', background: 'linear-gradient(to right, rgba(6, 182, 212, 0.1), transparent)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
          <div style={{ background: 'var(--accent-secondary)', padding: '0.75rem', borderRadius: '50%', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BrainCircuit size={24} />
          </div>
          <div>
            <h3 style={{ margin: '0 0 0.25rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-secondary)' }}>
              AI Predictive Maintenance Insight <span className="badge cyan">Beta</span>
            </h3>
            <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
              <strong>System Alert:</strong> Asset #104 (Hydraulic Press) has an <strong>85% probability of failure</strong> in the next 5 days based on recent vibration anomalies and operating hours. Recommended action: Schedule preventive maintenance.
            </p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="charts-row">
        <div className="card glass-panel">
          <h3 style={{ marginBottom: '1rem' }}>Maintenance Activity (6 Months)</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="month" stroke="#6e7681" fontSize={12} />
                <YAxis stroke="#6e7681" fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '0.8rem' }} />
                <Bar dataKey="preventive" name="Preventive" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="corrective" name="Corrective" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card glass-panel">
          <h3 style={{ marginBottom: '1rem' }}>Asset Health</h3>
          <div className="chart-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={healthData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value" stroke="none">
                  {healthData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '0.75rem' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Activity Row */}
      <div className="activity-row">
        {/* Active Work Orders */}
        <div className="card glass-panel">
          <div className="flex items-center justify-between" style={{ marginBottom: '1rem' }}>
            <h3 style={{ margin: 0 }}>Active Work Orders</h3>
            <button className="btn btn-sm btn-secondary" onClick={() => navigate('/work-orders')}>
              View All <ArrowRight size={14} />
            </button>
          </div>
          {recentWO.length === 0 ? (
            <div className="empty-state"><CheckCircle2 size={32} /><p>All clear! No active work orders.</p></div>
          ) : (
            <div className="flex flex-col gap-3">
              {recentWO.map(wo => {
                const asset = getAssetById(wo.assetId);
                const tech = getUserById(wo.technicianId);
                return (
                  <div key={wo.id} style={{ padding: '0.75rem', background: 'var(--bg-primary)', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--glass-border)' }}>
                    <div className="flex items-center justify-between" style={{ marginBottom: '0.35rem' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{asset?.name || 'Unknown'}</span>
                      <StatusBadge status={wo.priority} />
                    </div>
                    <div className="flex items-center gap-3" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      <span className="flex items-center gap-1"><Wrench size={12} /> {tech?.name || 'Unassigned'}</span>
                      <span className="flex items-center gap-1"><Clock size={12} /> {wo.createdAt}</span>
                      <StatusBadge status={wo.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Alerts Panel */}
        <div className="card glass-panel">
          <h3 style={{ marginBottom: '1rem' }}>⚠️ Alerts & Notifications</h3>
          <div className="flex flex-col gap-3">
            {overdueSchedules.map(s => {
              const asset = getAssetById(s.assetId);
              return (
                <div key={`sched-${s.id}`} style={{ padding: '0.75rem', background: 'var(--danger-subtle)', borderRadius: 'var(--border-radius-sm)', border: '1px solid rgba(239,68,68,0.2)' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--danger)', marginBottom: '0.2rem' }}>Overdue Maintenance</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{asset?.name} — Due: {s.nextDue}</div>
                </div>
              );
            })}
            {lowStockParts.map(p => (
              <div key={`part-${p.id}`} style={{ padding: '0.75rem', background: 'var(--warning-subtle)', borderRadius: 'var(--border-radius-sm)', border: '1px solid rgba(245,158,11,0.2)' }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--warning)', marginBottom: '0.2rem' }}>Low Stock Alert</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{p.name} — {p.quantity}/{p.minStock} remaining</div>
              </div>
            ))}
            {overdueSchedules.length === 0 && lowStockParts.length === 0 && (
              <div className="empty-state"><CheckCircle2 size={32} /><p>No active alerts</p></div>
            )}
          </div>
        </div>

        {/* Activity Timeline */}
        <div className="card glass-panel">
          <div className="flex items-center gap-2" style={{ marginBottom: '1rem' }}>
            <Activity size={18} color="var(--info)" />
            <h3 style={{ margin: 0 }}>Live Activity Feed</h3>
          </div>
          <div className="timeline">
            {recentActivity.map(act => (
              <div key={act.id} className="timeline-item">
                <div className={`timeline-dot ${act.type}`}></div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{act.action}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{act.time}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
