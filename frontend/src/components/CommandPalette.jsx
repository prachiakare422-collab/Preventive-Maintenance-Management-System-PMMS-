import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Wrench, Package, Factory, X } from 'lucide-react';
import { getAssets, getWorkOrders, getSpareParts } from '../data/store';

export default function CommandPalette({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!isOpen) return null;

  const assets = getAssets();
  const workOrders = getWorkOrders();
  const spareParts = getSpareParts();

  const filteredAssets = assets.filter(a => a.name.toLowerCase().includes(query.toLowerCase()) || a.id.toLowerCase().includes(query.toLowerCase())).slice(0, 3);
  const filteredWorkOrders = workOrders.filter(w => w.id.toLowerCase().includes(query.toLowerCase()) || w.title.toLowerCase().includes(query.toLowerCase())).slice(0, 3);
  const filteredParts = spareParts.filter(p => p.name.toLowerCase().includes(query.toLowerCase()) || p.id.toLowerCase().includes(query.toLowerCase())).slice(0, 3);

  const handleNavigate = (path) => {
    navigate(path);
    onClose();
    setQuery('');
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 9999 }}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ width: '600px', maxWidth: '90%', padding: '0', background: 'var(--bg-primary)', border: '1px solid var(--glass-border)', marginTop: '10vh' }}>
        <div style={{ display: 'flex', alignItems: 'center', padding: '1rem', borderBottom: '1px solid var(--glass-border)' }}>
          <Search size={20} color="var(--text-muted)" style={{ marginRight: '10px' }} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search assets, work orders, or parts..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '1.1rem', outline: 'none' }}
          />
          <button className="btn-icon" onClick={onClose}><X size={20} /></button>
        </div>

        <div style={{ padding: '1rem', maxHeight: '400px', overflowY: 'auto' }}>
          {query.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0' }}>
              Type to start searching...
            </div>
          )}

          {query.length > 0 && (
            <>
              {filteredAssets.length > 0 && (
                <div style={{ marginBottom: '1rem' }}>
                  <h4 style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Assets</h4>
                  {filteredAssets.map(asset => (
                    <div key={asset.id} className="search-result-item" onClick={() => handleNavigate('/assets')} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0.75rem', cursor: 'pointer', borderRadius: '4px' }}>
                      <Factory size={16} color="var(--primary)" />
                      <div>
                        <div style={{ fontWeight: 500 }}>{asset.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{asset.id}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {filteredWorkOrders.length > 0 && (
                <div style={{ marginBottom: '1rem' }}>
                  <h4 style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Work Orders</h4>
                  {filteredWorkOrders.map(wo => (
                    <div key={wo.id} className="search-result-item" onClick={() => handleNavigate('/work-orders')} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0.75rem', cursor: 'pointer', borderRadius: '4px' }}>
                      <Wrench size={16} color="var(--orange)" />
                      <div>
                        <div style={{ fontWeight: 500 }}>{wo.title}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{wo.id} - {wo.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {filteredParts.length > 0 && (
                <div style={{ marginBottom: '1rem' }}>
                  <h4 style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Spare Parts</h4>
                  {filteredParts.map(part => (
                    <div key={part.id} className="search-result-item" onClick={() => handleNavigate('/spare-parts')} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0.75rem', cursor: 'pointer', borderRadius: '4px' }}>
                      <Package size={16} color="var(--cyan)" />
                      <div>
                        <div style={{ fontWeight: 500 }}>{part.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Stock: {part.quantity} / {part.minStock}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {filteredAssets.length === 0 && filteredWorkOrders.length === 0 && filteredParts.length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0' }}>
                  No results found for "{query}"
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
