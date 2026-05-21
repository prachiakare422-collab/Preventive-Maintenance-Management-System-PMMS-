import { useState } from 'react';
import { Search, Filter, Clock, Wrench, CheckCircle2, AlertCircle } from 'lucide-react';
import { getHistory, getAssets, getTechnicians, getAssetById, getUserById } from '../data/store';
import StatusBadge from './StatusBadge';

export default function History() {
  const [search, setSearch] = useState('');
  const [filterAsset, setFilterAsset] = useState('');
  const [filterType, setFilterType] = useState('');
  const [viewMode, setViewMode] = useState('timeline');

  const allHistory = getHistory().sort((a, b) => new Date(b.date) - new Date(a.date));
  const assets = getAssets();

  const filtered = allHistory.filter(h => {
    const asset = getAssetById(h.assetId);
    const tech = getUserById(h.technicianId);
    const matchSearch = !search || asset?.name.toLowerCase().includes(search.toLowerCase()) || h.description.toLowerCase().includes(search.toLowerCase()) || tech?.name.toLowerCase().includes(search.toLowerCase());
    const matchAsset = !filterAsset || h.assetId === Number(filterAsset);
    const matchType = !filterType || h.type === filterType;
    return matchSearch && matchAsset && matchType;
  });

  const totalDuration = filtered.reduce((sum, h) => sum + (h.duration || 0), 0);
  const preventiveCount = filtered.filter(h => h.type === 'preventive').length;
  const correctiveCount = filtered.filter(h => h.type === 'corrective').length;

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <div>
          <h2 style={{ margin: 0 }}>Maintenance History</h2>
          <p style={{ margin: 0 }}>Complete log of all maintenance activities</p>
        </div>
        <div className="section-actions">
          <div className="flex items-center gap-3" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <span>{filtered.length} records</span>
            <span>•</span>
            <span>{Math.round(totalDuration / 60)} hrs total</span>
            <span>•</span>
            <span style={{ color: 'var(--info)' }}>{preventiveCount} preventive</span>
            <span style={{ color: 'var(--danger)' }}>{correctiveCount} corrective</span>
          </div>
          <div className="tabs">
            <button className={`tab-btn ${viewMode === 'timeline' ? 'active' : ''}`} onClick={() => setViewMode('timeline')}>Timeline</button>
            <button className={`tab-btn ${viewMode === 'table' ? 'active' : ''}`} onClick={() => setViewMode('table')}>Table</button>
          </div>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-input-wrapper">
          <Search size={16} />
          <input type="text" placeholder="Search history..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select value={filterAsset} onChange={e => setFilterAsset(e.target.value)}>
          <option value="">All Assets</option>
          {assets.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        <select value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="">All Types</option>
          <option value="preventive">Preventive</option>
          <option value="corrective">Corrective</option>
        </select>
      </div>

      {viewMode === 'timeline' ? (
        <div className="card glass-panel">
          <div className="timeline">
            {filtered.map(h => {
              const asset = getAssetById(h.assetId);
              const tech = getUserById(h.technicianId);
              const dotColor = h.type === 'corrective' ? 'red' : h.failureType ? 'orange' : 'green';
              return (
                <div key={h.id} className="timeline-item">
                  <div className={`timeline-dot ${dotColor}`} />
                  <div style={{ padding: '0.75rem', background: 'var(--bg-primary)', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--glass-border)' }}>
                    <div className="flex items-center justify-between" style={{ marginBottom: '0.35rem' }}>
                      <div className="flex items-center gap-2">
                        <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{asset?.name || 'Unknown'}</span>
                        <StatusBadge status={h.type} />
                      </div>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{h.date}</span>
                    </div>
                    <p style={{ margin: '0.25rem 0 0.5rem', fontSize: '0.85rem' }}>{h.description}</p>
                    <div className="flex items-center gap-4" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      <span className="flex items-center gap-1"><Wrench size={12} /> {tech?.name || 'N/A'}</span>
                      <span className="flex items-center gap-1"><Clock size={12} /> {h.duration} min</span>
                      {h.partsUsed?.length > 0 && <span>Parts: {h.partsUsed.join(', ')}</span>}
                      {h.failureType && <span className="badge danger" style={{ fontSize: '0.65rem' }}>{h.failureType}</span>}
                    </div>
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && <div className="empty-state"><Clock size={32} /><p>No maintenance history found</p></div>}
          </div>
        </div>
      ) : (
        <div className="card glass-panel">
          <div className="table-container">
            <table>
              <thead>
                <tr><th>Date</th><th>Asset</th><th>Type</th><th>Description</th><th>Technician</th><th>Duration</th><th>Parts Used</th><th>Failure</th></tr>
              </thead>
              <tbody>
                {filtered.map(h => {
                  const asset = getAssetById(h.assetId);
                  const tech = getUserById(h.technicianId);
                  return (
                    <tr key={h.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>{h.date}</td>
                      <td style={{ fontWeight: 600 }}>{asset?.name || 'Unknown'}</td>
                      <td><StatusBadge status={h.type} /></td>
                      <td style={{ maxWidth: '250px' }} className="truncate">{h.description}</td>
                      <td>{tech?.name || 'N/A'}</td>
                      <td>{h.duration} min</td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{h.partsUsed?.join(', ') || '—'}</td>
                      <td>{h.failureType ? <span className="badge danger">{h.failureType}</span> : <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="empty-state"><Clock size={32} /><p>No records found</p></div>}
          </div>
        </div>
      )}
    </div>
  );
}
