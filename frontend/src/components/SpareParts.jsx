import { useState } from 'react';
import { Plus, Search, AlertTriangle, Package, Edit2, Trash2, Link2 } from 'lucide-react';
import { getSpareParts, addSparePart, updateSparePart, deleteSparePart, getLowStockParts, getAssetById } from '../data/store';
import Modal from './Modal';

export default function SpareParts() {
  const [parts, setParts] = useState(getSpareParts());
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [showLowOnly, setShowLowOnly] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: '', category: '', quantity: '', minStock: '', unitPrice: '', supplier: '' });

  const refresh = () => setParts(getSpareParts());
  const categories = [...new Set(parts.map(p => p.category))];
  const lowStockParts = getLowStockParts();

  const filtered = parts.filter(p => {
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.supplier.toLowerCase().includes(search.toLowerCase());
    const matchCat = !filterCategory || p.category === filterCategory;
    const matchLow = !showLowOnly || p.quantity <= p.minStock;
    return matchSearch && matchCat && matchLow;
  });

  const openAdd = () => {
    setEditItem(null);
    setForm({ name: '', category: '', quantity: '', minStock: '', unitPrice: '', supplier: '' });
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditItem(p);
    setForm({ name: p.name, category: p.category, quantity: p.quantity, minStock: p.minStock, unitPrice: p.unitPrice, supplier: p.supplier });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.name || !form.category) return;
    const data = { ...form, quantity: Number(form.quantity), minStock: Number(form.minStock), unitPrice: Number(form.unitPrice), linkedAssets: editItem?.linkedAssets || [] };
    if (editItem) { updateSparePart(editItem.id, data); } else { addSparePart(data); }
    refresh();
    setShowModal(false);
  };

  const handleDelete = (id) => {
    if (confirm('Delete this spare part?')) { deleteSparePart(id); refresh(); }
  };

  const totalValue = parts.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <div>
          <h2 style={{ margin: 0 }}>Spare Parts Inventory</h2>
          <p style={{ margin: 0 }}>Monitor and manage spare parts stock</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Part</button>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.25rem' }} className="stagger-children">
        <div className="card glass-panel">
          <div className="stat-card">
            <div className="stat-info"><h3>Total Parts</h3><div className="value">{parts.length}</div></div>
            <div className="stat-icon orange"><Package size={20} /></div>
          </div>
        </div>
        <div className="card glass-panel">
          <div className="stat-card">
            <div className="stat-info"><h3>Low Stock Items</h3><div className="value" style={{ color: lowStockParts.length > 0 ? 'var(--danger)' : 'var(--success)' }}>{lowStockParts.length}</div></div>
            <div className={`stat-icon ${lowStockParts.length > 0 ? 'red' : 'green'}`}><AlertTriangle size={20} /></div>
          </div>
        </div>
        <div className="card glass-panel">
          <div className="stat-card">
            <div className="stat-info"><h3>Categories</h3><div className="value">{categories.length}</div></div>
            <div className="stat-icon cyan"><Link2 size={20} /></div>
          </div>
        </div>
        <div className="card glass-panel">
          <div className="stat-card">
            <div className="stat-info"><h3>Inventory Value</h3><div className="value" style={{ fontSize: '1.4rem' }}>₹{totalValue.toLocaleString()}</div></div>
            <div className="stat-icon green"><Package size={20} /></div>
          </div>
        </div>
      </div>

      {/* Low Stock Alert Banner */}
      {lowStockParts.length > 0 && (
        <div style={{ padding: '0.75rem 1rem', background: 'var(--warning-subtle)', borderRadius: 'var(--border-radius-sm)', border: '1px solid rgba(245,158,11,0.2)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <AlertTriangle size={18} style={{ color: 'var(--warning)', flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--warning)' }}>Reorder Alert</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {lowStockParts.map(p => p.name).join(', ')} — below minimum stock level
            </div>
          </div>
          <button className="btn btn-sm btn-outline" style={{ marginLeft: 'auto' }} onClick={() => setShowLowOnly(!showLowOnly)}>
            {showLowOnly ? 'Show All' : 'Show Low Stock'}
          </button>
        </div>
      )}

      <div className="filter-bar">
        <div className="search-input-wrapper">
          <Search size={16} />
          <input type="text" placeholder="Search parts or suppliers..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="card glass-panel">
        <div className="table-container">
          <table>
            <thead>
              <tr><th>Part Name</th><th>Category</th><th>Quantity</th><th>Min Stock</th><th>Status</th><th>Unit Price</th><th>Supplier</th><th>Linked Assets</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map(p => {
                const isLow = p.quantity <= p.minStock;
                return (
                  <tr key={p.id} style={isLow ? { background: 'rgba(239,68,68,0.03)' } : {}}>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td><span className="badge cyan">{p.category}</span></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontWeight: 600, color: isLow ? 'var(--danger)' : 'var(--text-primary)' }}>{p.quantity}</span>
                        <div className="progress-bar" style={{ width: '60px' }}>
                          <div className={`progress-bar-fill ${isLow ? 'red' : 'green'}`} style={{ width: `${Math.min(100, (p.quantity / (p.minStock * 2)) * 100)}%` }} />
                        </div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{p.minStock}</td>
                    <td>{isLow ? <span className="badge danger">⚠ Low Stock</span> : <span className="badge success">In Stock</span>}</td>
                    <td>₹{p.unitPrice.toLocaleString()}</td>
                    <td style={{ fontSize: '0.85rem' }}>{p.supplier}</td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {p.linkedAssets?.map(id => getAssetById(id)?.name).filter(Boolean).join(', ') || '—'}
                    </td>
                    <td>
                      <div className="flex gap-1">
                        <button className="btn-icon" onClick={() => openEdit(p)}><Edit2 size={14} /></button>
                        <button className="btn-icon" onClick={() => handleDelete(p.id)} style={{ color: 'var(--danger)' }}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="empty-state"><Package size={32} /><p>No parts found</p></div>}
        </div>
      </div>

      {showModal && (
        <Modal title={editItem ? 'Edit Spare Part' : 'Add Spare Part'} onClose={() => setShowModal(false)}
          footer={<><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave}>{editItem ? 'Update' : 'Add Part'}</button></>}>
          <div className="form-grid">
            <div className="form-group"><label>Part Name *</label><input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ball Bearing 6205" /></div>
            <div className="form-group"><label>Category *</label><input type="text" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="e.g. Bearings" /></div>
            <div className="form-group"><label>Quantity</label><input type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} /></div>
            <div className="form-group"><label>Min Stock Level</label><input type="number" value={form.minStock} onChange={e => setForm({ ...form, minStock: e.target.value })} /></div>
            <div className="form-group"><label>Unit Price (₹)</label><input type="number" value={form.unitPrice} onChange={e => setForm({ ...form, unitPrice: e.target.value })} /></div>
            <div className="form-group"><label>Supplier</label><input type="text" value={form.supplier} onChange={e => setForm({ ...form, supplier: e.target.value })} placeholder="e.g. SKF India" /></div>
          </div>
        </Modal>
      )}
    </div>
  );
}
