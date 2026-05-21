import { useState } from 'react';
import { Plus, Clock, Wrench, AlertCircle, CheckCircle2, Search } from 'lucide-react';
import { getWorkOrders, addWorkOrder, updateWorkOrder, getAssets, getTechnicians, getAssetById, getUserById, getSpareParts } from '../data/store';
import StatusBadge from './StatusBadge';
import Modal from './Modal';

export default function WorkOrders() {
  const [workOrders, setWorkOrders] = useState(getWorkOrders());
  const [showModal, setShowModal] = useState(false);
  const [showComplete, setShowComplete] = useState(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ assetId: '', technicianId: '', type: 'preventive', priority: 'medium', notes: '' });
  const [completeForm, setCompleteForm] = useState({ notes: '', duration: '' });

  const assets = getAssets();
  const technicians = getTechnicians();
  const refresh = () => setWorkOrders(getWorkOrders());

  const pending = workOrders.filter(w => w.status === 'pending');
  const inProgress = workOrders.filter(w => w.status === 'in_progress');
  const completed = workOrders.filter(w => w.status === 'completed');

  const filterWO = (list) => {
    if (!search) return list;
    return list.filter(w => {
      const asset = getAssetById(w.assetId);
      const tech = getUserById(w.technicianId);
      return asset?.name.toLowerCase().includes(search.toLowerCase()) || tech?.name.toLowerCase().includes(search.toLowerCase()) || w.notes.toLowerCase().includes(search.toLowerCase());
    });
  };

  const openCreate = () => {
    setForm({ assetId: assets[0]?.id || '', technicianId: technicians[0]?.id || '', type: 'preventive', priority: 'medium', notes: '' });
    setShowModal(true);
  };

  const handleCreate = () => {
    if (!form.assetId || !form.notes) return;
    addWorkOrder({ assetId: Number(form.assetId), technicianId: Number(form.technicianId), type: form.type, priority: form.priority, status: 'pending', createdAt: new Date().toISOString().split('T')[0], completedAt: null, notes: form.notes, partsUsed: [] });
    refresh();
    setShowModal(false);
  };

  const startWork = (id) => { updateWorkOrder(id, { status: 'in_progress' }); refresh(); };

  const openComplete = (wo) => {
    setShowComplete(wo);
    setCompleteForm({ notes: '', duration: '' });
  };

  const handleComplete = () => {
    if (!showComplete) return;
    updateWorkOrder(showComplete.id, { status: 'completed', completedAt: new Date().toISOString().split('T')[0], notes: showComplete.notes + (completeForm.notes ? '\n--- Completion Notes ---\n' + completeForm.notes : '') });
    refresh();
    setShowComplete(null);
  };

  const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  const sortByPriority = (list) => [...list].sort((a, b) => (priorityOrder[a.priority] ?? 4) - (priorityOrder[b.priority] ?? 4));

  const handleDragStart = (e, woId) => {
    e.dataTransfer.setData('woId', woId);
  };

  const handleDrop = (e, status) => {
    e.preventDefault();
    const woId = e.dataTransfer.getData('woId');
    if (woId) {
      if (status === 'completed') {
        const wo = workOrders.find(w => w.id === Number(woId));
        if (wo && wo.status !== 'completed') {
           openComplete(wo);
        }
      } else {
        updateWorkOrder(Number(woId), { status });
        refresh();
      }
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const renderCard = (wo) => {
    const asset = getAssetById(wo.assetId);
    const tech = getUserById(wo.technicianId);
    const borderColor = wo.priority === 'critical' ? 'rgba(239,68,68,0.3)' : wo.priority === 'high' ? 'rgba(249,115,22,0.3)' : 'var(--glass-border)';

    return (
      <div 
        key={wo.id} 
        className="kanban-card" 
        style={{ borderLeftWidth: '3px', borderLeftColor: borderColor, cursor: 'grab' }}
        draggable
        onDragStart={(e) => handleDragStart(e, wo.id)}
      >
        <div className="flex items-center justify-between" style={{ marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>WO-{String(wo.id).padStart(3, '0')}</span>
          <StatusBadge status={wo.priority} />
        </div>
        <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.35rem' }}>{asset?.name || 'Unknown Asset'}</div>
        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {wo.notes}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <span className="flex items-center gap-1"><Wrench size={12} />{tech?.name || 'N/A'}</span>
            <span className="flex items-center gap-1"><Clock size={12} />{wo.createdAt}</span>
          </div>
          <StatusBadge status={wo.type} />
        </div>
        {wo.status === 'pending' && (
          <button className="btn btn-sm btn-outline w-full" style={{ marginTop: '0.5rem' }} onClick={() => startWork(wo.id)}>Start Work</button>
        )}
        {wo.status === 'in_progress' && (
          <button className="btn btn-sm btn-success w-full" style={{ marginTop: '0.5rem' }} onClick={() => openComplete(wo)}>Mark Complete</button>
        )}
        {wo.status === 'completed' && wo.completedAt && (
          <div style={{ marginTop: '0.5rem', fontSize: '0.72rem', color: 'var(--success)' }} className="flex items-center gap-1">
            <CheckCircle2 size={12} /> Completed {wo.completedAt}
          </div>
        )}
      </div>
    );
  };

  const columns = [
    { key: 'pending', label: 'Pending', icon: <Clock size={14} style={{ color: 'var(--warning)' }} />, data: sortByPriority(filterWO(pending)), color: 'var(--warning)' },
    { key: 'in_progress', label: 'In Progress', icon: <Wrench size={14} style={{ color: 'var(--accent-secondary)' }} />, data: sortByPriority(filterWO(inProgress)), color: 'var(--accent-secondary)' },
    { key: 'completed', label: 'Completed', icon: <CheckCircle2 size={14} style={{ color: 'var(--success)' }} />, data: filterWO(completed).slice(0, 8), color: 'var(--success)' },
  ];

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <div>
          <h2 style={{ margin: 0 }}>Work Orders</h2>
          <p style={{ margin: 0 }}>Track and manage maintenance tasks</p>
        </div>
        <div className="section-actions">
          <div className="search-input-wrapper" style={{ minWidth: '250px' }}>
            <Search size={16} />
            <input type="text" placeholder="Search work orders..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Create Work Order</button>
        </div>
      </div>

      <div className="kanban-container">
        {columns.map(col => (
          <div 
            key={col.key} 
            className="kanban-column"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, col.key)}
          >
            <div className="kanban-column-header">
              <h4>{col.icon} {col.label}</h4>
              <span className="kanban-count">{col.data.length}</span>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {col.data.map(wo => renderCard(wo))}
              {col.data.length === 0 && <div className="empty-state" style={{ padding: '2rem 1rem' }}><p style={{ fontSize: '0.8rem' }}>No work orders</p></div>}
            </div>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {showModal && (
        <Modal title="Create Work Order" onClose={() => setShowModal(false)}
          footer={<><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleCreate}>Create</button></>}>
          <div className="form-grid">
            <div className="form-group">
              <label>Asset *</label>
              <select value={form.assetId} onChange={e => setForm({ ...form, assetId: e.target.value })}>
                {assets.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Assign Technician *</label>
              <select value={form.technicianId} onChange={e => setForm({ ...form, technicianId: e.target.value })}>
                {technicians.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Type</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                <option value="preventive">Preventive</option>
                <option value="corrective">Corrective</option>
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div className="form-group full-width"><label>Notes / Description *</label><textarea rows={4} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Describe the issue or maintenance task..." /></div>
          </div>
        </Modal>
      )}

      {/* Complete Modal */}
      {showComplete && (
        <Modal title="Complete Work Order" onClose={() => setShowComplete(null)}
          footer={<><button className="btn btn-secondary" onClick={() => setShowComplete(null)}>Cancel</button><button className="btn btn-success" onClick={handleComplete}><CheckCircle2 size={16} /> Mark Complete</button></>}>
          <div style={{ marginBottom: '1rem', padding: '0.75rem', background: 'var(--bg-primary)', borderRadius: 'var(--border-radius-sm)' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Work Order</div>
            <div style={{ fontWeight: 600 }}>WO-{String(showComplete.id).padStart(3, '0')} — {getAssetById(showComplete.assetId)?.name}</div>
          </div>
          <div className="form-group"><label>Completion Notes</label><textarea rows={3} value={completeForm.notes} onChange={e => setCompleteForm({ ...completeForm, notes: e.target.value })} placeholder="What was done? Any observations..." /></div>
          <div className="form-group"><label>Time Taken (minutes)</label><input type="number" value={completeForm.duration} onChange={e => setCompleteForm({ ...completeForm, duration: e.target.value })} placeholder="e.g. 120" /></div>
        </Modal>
      )}
    </div>
  );
}
