import { useState } from 'react';
import { getWorkOrders, getSchedules, getAssets, updateWorkOrder, updateSchedule } from '../data/store';
import { CheckCircle, Clock, AlertTriangle, Calendar, Wrench, Smartphone } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function MyTasks() {
  const loggedInUserId = 2; // Switched to Amit Sharma (technician) to show actual populated tasks
  
  const [workOrders, setWorkOrders] = useState(getWorkOrders().filter(w => w.technicianId === loggedInUserId));
  const [schedules, setSchedules] = useState(getSchedules().filter(s => s.assignedTo === loggedInUserId));
  const assets = getAssets();

  const refresh = () => {
    setWorkOrders(getWorkOrders().filter(w => w.technicianId === loggedInUserId));
    setSchedules(getSchedules().filter(s => s.assignedTo === loggedInUserId));
  };

  const handleWOStatus = (id, status) => {
    updateWorkOrder(id, { status, completedAt: status === 'completed' ? new Date().toISOString().split('T')[0] : null });
    refresh();
  };

  const handleScheduleStatus = (id, status) => {
    updateSchedule(id, { status });
    refresh();
  };

  const activeTasks = [
    ...workOrders.filter(w => w.status !== 'completed').map(w => ({ ...w, _type: 'wo' })),
    ...schedules.filter(s => s.status !== 'completed').map(s => ({ ...s, _type: 'schedule' }))
  ].sort((a, b) => {
    if (a.priority === 'critical' || a.status === 'overdue') return -1;
    if (b.priority === 'critical' || b.status === 'overdue') return 1;
    return 0;
  });

  const completedTasks = [
    ...workOrders.filter(w => w.status === 'completed').map(w => ({ ...w, _type: 'wo' })),
    ...schedules.filter(s => s.status === 'completed').map(s => ({ ...s, _type: 'schedule' }))
  ];

  return (
    <div className="animate-fade-in my-tasks-mobile">
      <div className="section-header" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem' }}>
        <div className="flex items-center justify-between w-full">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Smartphone size={20} color="var(--accent-primary)" />
            <h2 style={{ margin: 0 }}>My Tasks</h2>
          </div>
          <button className="btn btn-sm btn-outline" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <AlertTriangle size={14} color="var(--warning)" />
            Report Issue
          </button>
        </div>
        <p style={{ margin: 0, color: 'var(--text-muted)' }}>Mobile Technician View (Amit Sharma)</p>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
        <div className="card glass-panel" style={{ padding: '1rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-primary)' }}>{activeTasks.length}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Pending Tasks</div>
        </div>
        <div className="card glass-panel" style={{ padding: '1rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--success)' }}>{completedTasks.length}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Completed Today</div>
        </div>
      </div>

      <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>To Do ({activeTasks.length})</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {activeTasks.map(task => {
          const asset = assets.find(a => a.id === task.assetId);
          const isCritical = task.priority === 'critical' || task.status === 'overdue';
          
          return (
            <div key={`${task._type}-${task.id}`} className="card glass-panel" style={{ padding: '1.25rem', borderLeft: isCritical ? '4px solid var(--danger)' : '4px solid var(--accent-primary)' }}>
              <div className="flex items-center justify-between" style={{ marginBottom: '0.75rem' }}>
                <StatusBadge status={task.status} />
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {task._type === 'wo' ? <Wrench size={12} /> : <Calendar size={12} />}
                  {task._type === 'wo' ? `WO-${task.id}` : `SCH-${task.id}`}
                </div>
              </div>
              
              <h4 style={{ margin: '0 0 0.5rem 0' }}>{asset?.name || 'Unknown Asset'}</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>{task.notes || task.description}</p>
              
              <div className="flex items-center gap-2 mt-auto">
                {task.status === 'pending' || task.status === 'overdue' ? (
                  <button className="btn btn-outline w-full" onClick={() => task._type === 'wo' ? handleWOStatus(task.id, 'in_progress') : handleScheduleStatus(task.id, 'in_progress')}>
                    Start Task
                  </button>
                ) : (
                  <button className="btn btn-success w-full" onClick={() => task._type === 'wo' ? handleWOStatus(task.id, 'completed') : handleScheduleStatus(task.id, 'completed')}>
                    Mark Completed
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {activeTasks.length === 0 && (
          <div className="empty-state card glass-panel" style={{ padding: '2rem' }}>
            <CheckCircle size={32} color="var(--success)" />
            <p>All caught up! Great job.</p>
          </div>
        )}
      </div>
    </div>
  );
}
