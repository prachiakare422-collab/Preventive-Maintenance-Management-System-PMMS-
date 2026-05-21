import { useState } from 'react';
import { Plus, Search, QrCode, MapPin, Clock, Wrench, Eye, Edit2, Trash2, X, ChevronLeft } from 'lucide-react';
import { getAssets, getAssetById, addAsset, updateAsset, deleteAsset, getHistoryByAsset, getSchedules, getMTBF, getUserById, getHealthScore, getAssetCosts } from '../data/store';
import { QRCodeSVG } from 'qrcode.react';
import StatusBadge from './StatusBadge';
import Modal from './Modal';

export default function Assets() {
  const [assets, setAssets] = useState(getAssets());
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editAsset, setEditAsset] = useState(null);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [showQR, setShowQR] = useState(null);
  const [form, setForm] = useState({ name: '', type: '', location: '', manufacturer: '', installDate: '', status: 'operational', totalHours: 0 });

  const refresh = () => setAssets(getAssets());

  const filtered = assets.filter(a => {
    const matchSearch = a.name.toLowerCase().includes(search.toLowerCase()) || a.location.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || a.status === filterStatus;
    const matchType = !filterType || a.type === filterType;
    return matchSearch && matchStatus && matchType;
  });

  const types = [...new Set(assets.map(a => a.type))];

  const openAdd = () => {
    setEditAsset(null);
    setForm({ name: '', type: '', location: '', manufacturer: '', installDate: '', status: 'operational', totalHours: 0 });
    setShowModal(true);
  };

  const openEdit = (a) => {
    setEditAsset(a);
    setForm({ name: a.name, type: a.type, location: a.location, manufacturer: a.manufacturer, installDate: a.installDate, status: a.status, totalHours: a.totalHours });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.name || !form.type || !form.location) return;
    if (editAsset) {
      updateAsset(editAsset.id, form);
    } else {
      addAsset({ ...form, lastMaintenance: 'N/A', totalHours: Number(form.totalHours) || 0 });
    }
    refresh();
    setShowModal(false);
  };

  const handleDelete = (id) => {
    if (confirm('Delete this asset?')) {
      deleteAsset(id);
      refresh();
    }
  };

  // Detail View
  if (selectedAsset) {
    const a = getAssetById(selectedAsset);
    if (!a) { setSelectedAsset(null); return null; }
    const history = getHistoryByAsset(a.id);
    const schedules = getSchedules().filter(s => s.assetId === a.id);
    const mtbfData = getMTBF(a.id);
    const healthScore = getHealthScore(a);
    const costs = getAssetCosts(a.id);
    const healthColor = healthScore >= 80 ? 'var(--success)' : healthScore >= 50 ? 'var(--warning)' : 'var(--danger)';

    return (
      <div className="animate-fade-in">
        <button className="btn btn-secondary" style={{ marginBottom: '1.25rem' }} onClick={() => setSelectedAsset(null)}>
          <ChevronLeft size={16} /> Back to Assets
        </button>

        <div className="asset-detail">
          <div className="card glass-panel">
            <div className="flex items-center justify-between" style={{ marginBottom: '1rem' }}>
              <h3 style={{ margin: 0 }}>{a.name}</h3>
              <StatusBadge status={a.status} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="detail-field"><div className="label">Type</div><div className="value">{a.type}</div></div>
              <div className="detail-field"><div className="label">Location</div><div className="value">{a.location}</div></div>
              <div className="detail-field"><div className="label">Manufacturer</div><div className="value">{a.manufacturer}</div></div>
              <div className="detail-field"><div className="label">Install Date</div><div className="value">{a.installDate}</div></div>
              <div className="detail-field"><div className="label">Total Hours</div><div className="value">{a.totalHours?.toLocaleString()} hrs</div></div>
              <div className="detail-field"><div className="label">Last Maintenance</div><div className="value">{a.lastMaintenance}</div></div>
            </div>
          </div>

          <div className="card glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
            <h3 style={{ margin: 0 }}>Asset Health & QR</h3>
            
            <div className="flex w-full items-center justify-around gap-4" style={{ marginTop: '0.5rem' }}>
              <div style={{ textAlign: 'center' }}>
                <div className="gauge-container" style={{ width: '90px', height: '90px', margin: '0 auto' }}>
                  <svg width="90" height="90" viewBox="0 0 120 120" className="gauge-circle">
                    <circle cx="60" cy="60" r="48" className="gauge-bg" />
                    <circle cx="60" cy="60" r="48" className="gauge-fill" stroke={healthColor} strokeDasharray={2 * Math.PI * 48} strokeDashoffset={(2 * Math.PI * 48) * (1 - healthScore/100)} />
                  </svg>
                  <div className="gauge-value" style={{ color: healthColor, fontSize: '1.25rem' }}>{healthScore}%</div>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Overall Health</div>
              </div>

              <div style={{ textAlign: 'center' }}>
                <div className="qr-container" style={{ padding: '8px' }}>
                  <QRCodeSVG value={`{"id":${a.id},"name":"${a.name}","status":"${a.status}"}`} size={75} bgColor="#ffffff" fgColor="#0d1117" />
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Scan Asset ID</div>
              </div>
            </div>
            
            <button className="btn btn-sm btn-outline w-full" onClick={() => {
              const canvas = document.createElement("canvas");
              const svg = document.querySelector(".qr-container svg");
              const xml = new XMLSerializer().serializeToString(svg);
              const svg64 = btoa(xml);
              const b64Start = 'data:image/svg+xml;base64,';
              const image64 = b64Start + svg64;
              const link = document.createElement('a');
              link.download = `PMMS-Asset-${a.id}-QR.svg`;
              link.href = image64;
              link.click();
            }}>
              Download QR Code
            </button>
          </div>

          <div className="card glass-panel" style={{ gridColumn: '1 / -1' }}>
            <div className="flex items-center justify-between" style={{ marginBottom: '1rem' }}>
              <h3 style={{ margin: 0 }}>MTBF Analysis</h3>
              <span className={`badge ${mtbfData.rating === 'excellent' || mtbfData.rating === 'good' ? 'success' : mtbfData.rating === 'fair' ? 'warning' : 'danger'}`}>
                {mtbfData.rating.toUpperCase()}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              <div style={{ textAlign: 'center', padding: '1rem', background: 'var(--bg-primary)', borderRadius: 'var(--border-radius-sm)' }}>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--accent-primary)' }}>{mtbfData.mtbf.toLocaleString()}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>MTBF (Hours)</div>
              </div>
              <div style={{ textAlign: 'center', padding: '1rem', background: 'var(--bg-primary)', borderRadius: 'var(--border-radius-sm)' }}>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--danger)' }}>{mtbfData.failures}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Total Failures</div>
              </div>
              <div style={{ textAlign: 'center', padding: '1rem', background: 'var(--bg-primary)', borderRadius: 'var(--border-radius-sm)' }}>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--accent-secondary)' }}>{mtbfData.totalHours.toLocaleString()}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Operating Hours</div>
              </div>
            </div>
          </div>

          {/* Maintenance History */}
          <div className="card glass-panel asset-detail-full">
            <h3 style={{ marginBottom: '1rem' }}>Maintenance History ({history.length})</h3>
            {history.length === 0 ? (
              <div className="empty-state"><Clock size={32} /><p>No maintenance history</p></div>
            ) : (
              <div className="table-container">
                <table>
                  <thead><tr><th>Date</th><th>Type</th><th>Description</th><th>Technician</th><th>Duration</th><th>Parts Used</th></tr></thead>
                  <tbody>
                    {history.map(h => {
                      const tech = getUserById(h.technicianId);
                      return (
                        <tr key={h.id}>
                          <td>{h.date}</td>
                          <td><StatusBadge status={h.type} /></td>
                          <td style={{ maxWidth: '300px' }}>{h.description}</td>
                          <td>{tech?.name || 'N/A'}</td>
                          <td>{h.duration} min</td>
                          <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{h.partsUsed?.join(', ') || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Maintenance Cost Tracker */}
          <div className="card glass-panel asset-detail-full">
            <div className="flex items-center justify-between" style={{ marginBottom: '1rem' }}>
              <h3 style={{ margin: 0 }}>Maintenance Cost Tracker</h3>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-primary)' }}>₹{costs.totalCost.toLocaleString()}</div>
            </div>
            {costs.breakdown.length === 0 ? (
              <div className="empty-state" style={{ padding: '1rem' }}><p>No recorded costs</p></div>
            ) : (
              <div className="table-container">
                <table>
                  <thead><tr><th>Date</th><th>WO ID</th><th>Type</th><th>Notes</th><th>Cost</th></tr></thead>
                  <tbody>
                    {costs.breakdown.filter(c => c.cost > 0).map(c => (
                      <tr key={c.woId}>
                        <td>{c.date}</td>
                        <td style={{ fontFamily: 'monospace' }}>WO-{String(c.woId).padStart(3, '0')}</td>
                        <td><StatusBadge status={c.type} /></td>
                        <td style={{ maxWidth: '300px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{c.notes}</td>
                        <td style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>₹{c.cost.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Upcoming Schedules */}
          <div className="card glass-panel asset-detail-full">
            <h3 style={{ marginBottom: '1rem' }}>Upcoming Schedules ({schedules.length})</h3>
            {schedules.length === 0 ? (
              <div className="empty-state"><Clock size={32} /><p>No scheduled maintenance</p></div>
            ) : (
              <div className="table-container">
                <table>
                  <thead><tr><th>Due Date</th><th>Frequency</th><th>Description</th><th>Status</th><th>Assigned To</th></tr></thead>
                  <tbody>
                    {schedules.map(s => {
                      const tech = getUserById(s.assignedTo);
                      return (
                        <tr key={s.id}>
                          <td>{s.nextDue}</td>
                          <td><StatusBadge status={s.type} /></td>
                          <td>{s.description}</td>
                          <td><StatusBadge status={s.status} /></td>
                          <td>{tech?.name || 'N/A'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <div>
          <h2 style={{ margin: 0 }}>Factory Assets</h2>
          <p style={{ margin: 0 }}>Manage all equipment and machines</p>
        </div>
        <div className="section-actions">
          <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Asset</button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-input-wrapper">
          <Search size={16} />
          <input type="text" placeholder="Search assets..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="operational">Operational</option>
          <option value="needs_maintenance">Needs Maintenance</option>
          <option value="under_repair">Under Repair</option>
          <option value="offline">Offline</option>
        </select>
        <select value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="">All Types</option>
          {types.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="card glass-panel">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Type</th>
                <th>Location</th>
                <th>Status</th>
                <th>Last Maint.</th>
                <th>Hours</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.id}>
                  <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)', fontSize: '0.8rem' }}>AST-{String(a.id).padStart(3, '0')}</td>
                  <td style={{ fontWeight: 600 }}>{a.name}</td>
                  <td><StatusBadge status={a.type === 'CNC Machine' ? 'high' : 'low'} /><span style={{ marginLeft: '0.4rem', fontSize: '0.85rem' }}>{a.type}</span></td>
                  <td className="flex items-center gap-1"><MapPin size={14} style={{ color: 'var(--text-muted)' }} />{a.location}</td>
                  <td><StatusBadge status={a.status} /></td>
                  <td style={{ fontSize: '0.85rem' }}>{a.lastMaintenance}</td>
                  <td style={{ fontSize: '0.85rem' }}>{a.totalHours?.toLocaleString()}</td>
                  <td>
                    <div className="flex gap-1">
                      <button className="btn-icon" title="View Details" onClick={() => setSelectedAsset(a.id)}><Eye size={15} /></button>
                      <button className="btn-icon" title="QR Code" onClick={() => setShowQR(a.id)}><QrCode size={15} /></button>
                      <button className="btn-icon" title="Edit" onClick={() => openEdit(a)}><Edit2 size={15} /></button>
                      <button className="btn-icon" title="Delete" onClick={() => handleDelete(a.id)} style={{ color: 'var(--danger)' }}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="empty-state"><Search size={32} /><p>No assets found</p></div>}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <Modal title={editAsset ? 'Edit Asset' : 'Add New Asset'} onClose={() => setShowModal(false)}
          footer={<><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave}>{editAsset ? 'Update' : 'Add Asset'}</button></>}
        >
          <div className="form-grid">
            <div className="form-group"><label>Asset Name *</label><input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. CNC Milling Machine #2" /></div>
            <div className="form-group"><label>Type *</label><input type="text" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} placeholder="e.g. CNC Machine" /></div>
            <div className="form-group"><label>Location *</label><input type="text" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="e.g. Shop Floor A" /></div>
            <div className="form-group"><label>Manufacturer</label><input type="text" value={form.manufacturer} onChange={e => setForm({ ...form, manufacturer: e.target.value })} placeholder="e.g. Haas Automation" /></div>
            <div className="form-group"><label>Install Date</label><input type="date" value={form.installDate} onChange={e => setForm({ ...form, installDate: e.target.value })} /></div>
            <div className="form-group"><label>Operating Hours</label><input type="number" value={form.totalHours} onChange={e => setForm({ ...form, totalHours: e.target.value })} /></div>
            <div className="form-group full-width"><label>Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="operational">Operational</option>
                <option value="needs_maintenance">Needs Maintenance</option>
                <option value="under_repair">Under Repair</option>
                <option value="offline">Offline</option>
              </select>
            </div>
          </div>
        </Modal>
      )}

      {/* QR Code Modal */}
      {showQR && (
        <Modal title="Asset QR Code" onClose={() => setShowQR(null)}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '1rem' }}>
            <div className="qr-container"><QRCodeSVG value={`{"id":${showQR},"type":"asset"}`} size={180} /></div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', margin: 0 }}>
              Asset ID: <strong style={{ color: 'var(--accent-primary)' }}>PMMS-ASSET-{showQR}</strong><br />
              {getAssetById(showQR)?.name}
            </p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', margin: 0 }}>
              Print this QR code and attach to the machine for quick scanning
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
}
