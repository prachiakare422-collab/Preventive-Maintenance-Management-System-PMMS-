import { useState } from 'react';
import { Plus, Search, CalendarClock, AlertTriangle, FileText, CheckSquare, Trash2 } from 'lucide-react';
import { getSchedules, addSchedule, updateSchedule, deleteSchedule, getAssets, getTechnicians, getAssetById, getUserById } from '../data/store';
import StatusBadge from './StatusBadge';
import Modal from './Modal';

const defaultTemplates = [
  { id: 't1', title: 'Standard Oil Change', type: 'monthly', description: 'Complete oil drain and replace with synthetic. Replace filter.', checklist: ['Drain old oil completely', 'Replace oil filter', 'Fill with synthetic oil', 'Check for leaks', 'Record pressure readings'] },
  { id: 't2', title: 'Bearing Inspection', type: 'weekly', description: 'Check main bearings for excessive heat or vibration.', checklist: ['Visual inspection of housing', 'Thermal scan of bearings', 'Vibration analysis', 'Lubricate if dry'] },
  { id: 't3', title: 'Filter Replacement', type: 'monthly', description: 'Replace air and fluid filters across the machine.', checklist: ['Remove old air filter', 'Clean housing', 'Install new air filter', 'Replace fluid filter', 'Test flow rate'] },
];

export default function Schedules() {
  const [schedules, setSchedules] = useState(getSchedules());
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ assetId: '', type: 'weekly', nextDue: '', assignedTo: '', description: '', status: 'pending', checklist: [] });
  const [newChecklistItem, setNewChecklistItem] = useState('');

  const assets = getAssets();
  const technicians = getTechnicians();
  const refresh = () => setSchedules(getSchedules());

  const filtered = schedules.filter(s => {
    const asset = getAssetById(s.assetId);
    const matchSearch = !search || asset?.name.toLowerCase().includes(search.toLowerCase()) || s.description.toLowerCase().includes(search.toLowerCase());
    const matchTab = tab === 'all' || s.type === tab;
    return matchSearch && matchTab;
  }).sort((a, b) => {
    const order = { overdue: 0, in_progress: 1, pending: 2, completed: 3 };
    return (order[a.status] ?? 4) - (order[b.status] ?? 4);
  });

  const openAdd = (template = null) => {
    setEditItem(null);
    setForm({ 
      assetId: assets[0]?.id || '', 
      type: template ? template.type : 'weekly', 
      nextDue: '', 
      assignedTo: technicians[0]?.id || '', 
      description: template ? template.description : '', 
      status: 'pending',
      checklist: template ? [...template.checklist] : []
    });
    setShowModal(true);
  };

  const openEdit = (s) => {
    setEditItem(s);
    setForm({ assetId: s.assetId, type: s.type, nextDue: s.nextDue, assignedTo: s.assignedTo, description: s.description, status: s.status, checklist: s.checklist || [] });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.assetId || !form.nextDue || !form.description) return;
    const data = { ...form, assetId: Number(form.assetId), assignedTo: Number(form.assignedTo) };
    if (editItem) {
      updateSchedule(editItem.id, data);
    } else {
      addSchedule(data);
    }
    refresh();
    setShowModal(false);
  };

  const addChecklistItem = () => {
    if (newChecklistItem.trim()) {
      setForm({ ...form, checklist: [...form.checklist, newChecklistItem.trim()] });
      setNewChecklistItem('');
    }
  };

  const removeChecklistItem = (index) => {
    setForm({ ...form, checklist: form.checklist.filter((_, i) => i !== index) });
  };

  const handleStatusChange = (id, newStatus) => {
    updateSchedule(id, { status: newStatus });
    refresh();
  };

  const handleDelete = (id) => {
    if (confirm('Delete this schedule?')) { deleteSchedule(id); refresh(); }
  };

  const tabs = [
    { key: 'all', label: 'All', count: schedules.length },
    { key: 'daily', label: 'Daily', count: schedules.filter(s => s.type === 'daily').length },
    { key: 'weekly', label: 'Weekly', count: schedules.filter(s => s.type === 'weekly').length },
    { key: 'monthly', label: 'Monthly', count: schedules.filter(s => s.type === 'monthly').length },
    { key: 'templates', label: 'Templates', count: defaultTemplates.length },
  ];

  const overdueCount = schedules.filter(s => s.status === 'overdue').length;

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <div>
          <h2 style={{ margin: 0 }}>Maintenance Schedules</h2>
          <p style={{ margin: 0 }}>Plan and track preventive maintenance</p>
        </div>
        <div className="section-actions">
          {overdueCount > 0 && (
            <div className="flex items-center gap-2" style={{ padding: '0.4rem 0.8rem', background: 'var(--danger-subtle)', borderRadius: 'var(--border-radius-sm)', border: '1px solid rgba(239,68,68,0.2)' }}>
              <AlertTriangle size={16} style={{ color: 'var(--danger)' }} />
              <span style={{ fontSize: '0.8rem', color: 'var(--danger)', fontWeight: 600 }}>{overdueCount} Overdue</span>
            </div>
          )}
          <button className="btn btn-primary" onClick={() => openAdd()}><Plus size={16} /> Create Schedule</button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-input-wrapper">
          <Search size={16} />
          <input type="text" placeholder="Search schedules..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="tabs">
          {tabs.map(t => (
            <button key={t.key} className={`tab-btn ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
              {t.label} ({t.count})
            </button>
          ))}
        </div>
      </div>

      {tab === 'templates' ? (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {defaultTemplates.map(t => (
            <div key={t.id} className="card glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="flex items-center justify-between" style={{ marginBottom: '1rem' }}>
                <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><FileText size={18} color="var(--accent-primary)" /> {t.title}</h4>
                <StatusBadge status={t.type} />
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem', flex: 1 }}>{t.description}</p>
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>CHECKLIST ({t.checklist.length} items)</div>
                <ul style={{ padding: 0, margin: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {t.checklist.slice(0, 3).map((item, i) => (
                    <li key={i} style={{ fontSize: '0.8rem', display: 'flex', gap: '0.5rem', color: 'var(--text-muted)' }}>
                      <CheckSquare size={14} /> <span>{item}</span>
                    </li>
                  ))}
                  {t.checklist.length > 3 && <li style={{ fontSize: '0.75rem', color: 'var(--accent-secondary)' }}>+ {t.checklist.length - 3} more</li>}
                </ul>
              </div>
              <button className="btn btn-secondary w-full" onClick={() => openAdd(t)}>Use Template</button>
            </div>
          ))}
        </div>
      ) : (
        <div className="card glass-panel">
          <div className="table-container">
            <table>
              <thead>
                <tr><th>Asset</th><th>Frequency</th><th>Next Due</th><th>Status</th><th>Assigned To</th><th>Description</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map(s => {
                  const asset = getAssetById(s.assetId);
                  const tech = getUserById(s.assignedTo);
                  return (
                    <tr key={s.id} style={s.status === 'overdue' ? { background: 'rgba(239,68,68,0.04)' } : {}}>
                      <td style={{ fontWeight: 600 }}>{asset?.name || 'Unknown'}</td>
                      <td><StatusBadge status={s.type} /></td>
                      <td>
                        <span className="flex items-center gap-1">
                          <CalendarClock size={14} style={{ color: 'var(--text-muted)' }} />
                          {s.nextDue}
                        </span>
                      </td>
                      <td><StatusBadge status={s.status} /></td>
                      <td style={{ fontSize: '0.85rem' }}>{tech?.name || 'N/A'}</td>
                      <td style={{ fontSize: '0.85rem', maxWidth: '250px' }} className="truncate">{s.description}</td>
                      <td>
                        <div className="flex gap-1">
                          {s.status === 'pending' && <button className="btn btn-sm btn-outline" onClick={() => handleStatusChange(s.id, 'in_progress')}>Start</button>}
                          {s.status === 'in_progress' && <button className="btn btn-sm btn-success" onClick={() => handleStatusChange(s.id, 'completed')}>Complete</button>}
                          {s.status === 'overdue' && <button className="btn btn-sm btn-danger" onClick={() => handleStatusChange(s.id, 'in_progress')}>Start Now</button>}
                          <button className="btn-icon" onClick={() => openEdit(s)} title="Edit"><CalendarClock size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="empty-state"><CalendarClock size={32} /><p>No schedules found</p></div>}
          </div>
        </div>
      )}

      {showModal && (
        <Modal title={editItem ? 'Edit Schedule' : 'Create Schedule'} onClose={() => setShowModal(false)}
          footer={<><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave}>{editItem ? 'Update' : 'Create'}</button></>}>
          <div className="form-grid">
            <div className="form-group">
              <label>Asset *</label>
              <select value={form.assetId} onChange={e => setForm({ ...form, assetId: e.target.value })}>
                {assets.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Frequency *</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <div className="form-group"><label>Next Due Date *</label><input type="date" value={form.nextDue} onChange={e => setForm({ ...form, nextDue: e.target.value })} /></div>
            <div className="form-group">
              <label>Assign Technician</label>
              <select value={form.assignedTo} onChange={e => setForm({ ...form, assignedTo: e.target.value })}>
                {technicians.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
            <div className="form-group full-width"><label>Description *</label><textarea rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe the maintenance task..." /></div>
            
            {/* Checklist Editor */}
            <div className="form-group full-width">
              <label>Task Checklist</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.5rem' }}>
                {form.checklist.map((item, index) => (
                  <div key={index} className="flex items-center justify-between" style={{ padding: '0.5rem', background: 'var(--bg-primary)', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-color)' }}>
                    <div className="flex items-center gap-2"><CheckSquare size={16} color="var(--text-muted)" /> <span style={{ fontSize: '0.85rem' }}>{item}</span></div>
                    <button className="btn-icon" onClick={() => removeChecklistItem(index)} style={{ color: 'var(--danger)' }}><Trash2 size={14} /></button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input type="text" value={newChecklistItem} onChange={e => setNewChecklistItem(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addChecklistItem())} placeholder="Add a checklist item..." style={{ flex: 1 }} />
                <button type="button" className="btn btn-secondary" onClick={addChecklistItem}>Add</button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
