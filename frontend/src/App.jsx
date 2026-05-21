import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Assets from './components/Assets';
import Schedules from './components/Schedules';
import WorkOrders from './components/WorkOrders';
import SpareParts from './components/SpareParts';
import History from './components/History';
import Analytics from './components/Analytics';
import Reports from './components/Reports';
import CommandPalette from './components/CommandPalette';
import AIAssistant from './components/AIAssistant';
import Settings from './components/Settings';
import MyTasks from './components/MyTasks';
import { Moon, Sun, Bell } from 'lucide-react';
import { getSchedules, getLowStockParts } from './data/store';
import './index.css';
import './App.css';

const routeTitles = {
  '/': { title: 'Dashboard', sub: 'Real-time maintenance overview' },
  '/assets': { title: 'Asset Management', sub: 'Manage factory equipment & machines' },
  '/schedules': { title: 'Maintenance Schedules', sub: 'Plan preventive maintenance activities' },
  '/work-orders': { title: 'Work Orders', sub: 'Track and manage maintenance tasks' },
  '/spare-parts': { title: 'Spare Parts Inventory', sub: 'Monitor spare parts stock levels' },
  '/history': { title: 'Maintenance History', sub: 'Complete maintenance activity log' },
  '/analytics': { title: 'MTBF Analytics', sub: 'Equipment reliability metrics' },
  '/reports': { title: 'Reports', sub: 'Generate & download maintenance reports' },
  '/my-tasks': { title: 'My Tasks', sub: 'Technician mobile view' },
  '/settings': { title: 'Settings', sub: 'Manage system preferences & users' },
};

function AppContent() {
  const location = useLocation();
  const route = routeTitles[location.pathname] || routeTitles['/'];
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  
  const overdueSchedules = getSchedules().filter(s => s.status === 'overdue');
  const lowStock = getLowStockParts();
  const notificationsCount = overdueSchedules.length + lowStock.length;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    document.body.className = isDarkMode ? 'dark-theme' : 'light-theme';
  }, [isDarkMode]);

  return (
    <div className={`app-container ${isDarkMode ? 'dark-theme' : 'light-theme'}`}>
      <CommandPalette isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />
      <AIAssistant />
      <Sidebar />
      <div className="main-content">
        <header className="top-header">
          <div className="header-left">
            <div>
              <h2>{route.title}</h2>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>{route.sub}</p>
            </div>
          </div>
          <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button 
              className="btn-icon" 
              onClick={() => setIsPaletteOpen(true)}
              title="Search (Ctrl+K)"
              style={{ background: 'var(--bg-secondary)', padding: '0.5rem 1rem', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)', cursor: 'text' }}
            >
              Search... <kbd style={{ background: 'var(--bg-tertiary)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem' }}>Ctrl+K</kbd>
            </button>
            <button 
              className="btn-icon" 
              onClick={() => setIsDarkMode(!isDarkMode)}
              title="Toggle Theme"
              style={{ background: 'var(--bg-secondary)', padding: '0.5rem', borderRadius: '50%' }}
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div style={{ position: 'relative' }}>
              <button 
                className="btn-icon" 
                onClick={() => setShowNotifications(!showNotifications)}
                title="Notifications"
                style={{ background: 'var(--bg-secondary)', padding: '0.5rem', borderRadius: '50%', position: 'relative' }}
              >
                <Bell size={18} />
                {notificationsCount > 0 && (
                  <span className="bell-badge" style={{ position: 'absolute', top: 0, right: 0, width: '10px', height: '10px', background: 'var(--danger)', borderRadius: '50%', border: '2px solid var(--bg-primary)' }} />
                )}
              </button>
              {showNotifications && (
                <div className="card glass-panel animate-fade-in" style={{ position: 'absolute', top: '100%', right: 0, width: '320px', zIndex: 100, marginTop: '0.5rem', padding: '1rem' }}>
                  <h4 style={{ margin: '0 0 1rem 0', display: 'flex', justifyContent: 'space-between' }}>Notifications <span className="badge danger">{notificationsCount}</span></h4>
                  {notificationsCount === 0 ? <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No new notifications</p> : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '300px', overflowY: 'auto' }}>
                      {overdueSchedules.map(s => (
                        <div key={`s-${s.id}`} style={{ padding: '0.75rem', background: 'var(--danger-subtle)', borderRadius: 'var(--border-radius-sm)', borderLeft: '3px solid var(--danger)' }}>
                          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--danger)' }}>Overdue Maintenance</div>
                          <div style={{ fontSize: '0.75rem' }}>{s.description} (Asset ID: {s.assetId})</div>
                        </div>
                      ))}
                      {lowStock.map(p => (
                        <div key={`p-${p.id}`} style={{ padding: '0.75rem', background: 'var(--warning-subtle)', borderRadius: 'var(--border-radius-sm)', borderLeft: '3px solid var(--warning)' }}>
                          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--warning)' }}>Low Stock Alert</div>
                          <div style={{ fontSize: '0.75rem' }}>{p.name} (Only {p.quantity} left)</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="user-profile">
              <div className="avatar">RK</div>
              <div>
                <div className="user-name">Rajesh Kumar</div>
                <div className="user-role">Admin</div>
              </div>
            </div>
          </div>
        </header>

        <main className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/assets" element={<Assets />} />
            <Route path="/schedules" element={<Schedules />} />
            <Route path="/work-orders" element={<WorkOrders />} />
            <Route path="/spare-parts" element={<SpareParts />} />
            <Route path="/history" element={<History />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/my-tasks" element={<MyTasks />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
