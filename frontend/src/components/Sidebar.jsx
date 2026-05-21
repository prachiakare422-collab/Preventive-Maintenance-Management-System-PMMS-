import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Factory, CalendarClock, ClipboardList, Package, History, BarChart3, FileText, Wrench, Settings } from 'lucide-react';
import { getLowStockParts, getWorkOrders, getSchedules } from '../data/store';

export default function Sidebar() {
  const lowStock = getLowStockParts().length;
  const pendingWO = getWorkOrders().filter(w => w.status === 'pending').length;
  const overdueSchedules = getSchedules().filter(s => s.status === 'overdue').length;

  const mainNav = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard /> },
    { name: 'My Tasks', path: '/my-tasks', icon: <ClipboardList /> },
    { name: 'Assets', path: '/assets', icon: <Factory /> },
    { name: 'Schedules', path: '/schedules', icon: <CalendarClock />, badge: overdueSchedules > 0 ? overdueSchedules : null },
    { name: 'Work Orders', path: '/work-orders', icon: <ClipboardList />, badge: pendingWO > 0 ? pendingWO : null },
  ];

  const inventoryNav = [
    { name: 'Spare Parts', path: '/spare-parts', icon: <Package />, badge: lowStock > 0 ? lowStock : null },
    { name: 'History', path: '/history', icon: <History /> },
  ];

  const analyticsNav = [
    { name: 'MTBF Analytics', path: '/analytics', icon: <BarChart3 /> },
    { name: 'Reports', path: '/reports', icon: <FileText /> },
  ];

  const systemNav = [
    { name: 'Settings', path: '/settings', icon: <Settings /> },
  ];

  const renderNav = (items) =>
    items.map((item) => (
      <NavLink
        key={item.path}
        to={item.path}
        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        end={item.path === '/'}
      >
        {item.icon}
        <span>{item.name}</span>
        {item.badge && <span className="nav-badge">{item.badge}</span>}
      </NavLink>
    ));

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Wrench size={20} />
        </div>
        <div>
          <h1>PMMS</h1>
          <span>Maintenance System</span>
        </div>
      </div>

      <div className="sidebar-nav">
        <div className="sidebar-section-label">Main</div>
        {renderNav(mainNav)}

        <div className="sidebar-section-label" style={{ marginTop: '0.5rem' }}>Inventory</div>
        {renderNav(inventoryNav)}

        <div className="sidebar-section-label" style={{ marginTop: '0.5rem' }}>Analytics</div>
        {renderNav(analyticsNav)}

        <div className="sidebar-section-label" style={{ marginTop: '0.5rem' }}>System</div>
        {renderNav(systemNav)}
      </div>
    </div>
  );
}
