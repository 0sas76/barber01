import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Scissors,
  Users,
  LayoutDashboard,
  BookOpen,
  Settings,
  LogOut,
  Image,
  Star,
  ChevronRight,
  Menu,
  X,
} from 'lucide-react';
import { getInitials } from '../../data/mockData';
import './Sidebar.css';

const navItems = [
  { path: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { path: '/admin/appointments', label: 'Reservasi', icon: BookOpen },
  { path: '/admin/barbers', label: 'Kelola Barber', icon: Users },
  { path: '/admin/services', label: 'Layanan & Katalog', icon: Image },
  { path: '/admin/loyalty', label: 'Loyalty Engine', icon: Star },
  { path: '/admin/settings', label: 'Pengaturan', icon: Settings },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.path;
    return location.pathname.startsWith(item.path);
  };

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="mobile-admin-header">
        <button className="mobile-menu-btn" onClick={() => setMobileOpen(true)}>
          <Menu size={22} />
        </button>
        <div className="mobile-admin-logo">
          <div className="logo-icon" style={{ width: 30, height: 30 }}>
            <Scissors size={14} />
          </div>
          <span className="sidebar-brand" style={{ fontSize: 16 }}>BarberPro</span>
        </div>
        <div style={{ width: 40 }} />
      </div>

      {/* Overlay */}
      {mobileOpen && <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />}

      {/* Sidebar */}
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        {/* Close button for mobile */}
        <button className="sidebar-close-btn" onClick={() => setMobileOpen(false)}>
          <X size={20} />
        </button>

        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon">
            <Scissors size={18} />
          </div>
          <div>
            <p className="sidebar-brand">BarberPro</p>
            <p className="sidebar-role">Admin Panel</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <p className="sidebar-section-label">Menu</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`sidebar-item ${active ? 'active' : ''}`}
                onClick={handleNavClick}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {active && <ChevronRight size={14} className="sidebar-chevron" />}
              </Link>
            );
          })}
        </nav>

        {/* Bottom: User Info */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{getInitials(user?.name || 'A')}</div>
            <div className="sidebar-user-info">
              <p className="sidebar-user-name">{user?.name || 'Admin'}</p>
              <p className="sidebar-user-email">{user?.email}</p>
            </div>
          </div>
          <button
            className="sidebar-logout"
            onClick={() => { logout(); navigate('/login'); }}
          >
            <LogOut size={16} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  );
}
