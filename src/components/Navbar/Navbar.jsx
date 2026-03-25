import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Scissors, User, LogOut, Menu, X, Bell, Star } from 'lucide-react';
import { useState } from 'react';
import { getInitials } from '../../data/mockData';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { path: '/home', label: 'Beranda' },
    { path: '/lookbook', label: 'Lookbook' },
    { path: '/booking', label: 'Book Now' },
    { path: '/loyalty', label: 'Loyalty' },
  ];

  const isActive = (path) => location.pathname.startsWith(path);

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        {/* Logo */}
        <Link to="/home" className="navbar-logo">
          <div className="logo-icon">
            <Scissors size={20} />
          </div>
          <span className="logo-text">Barber<span className="logo-accent">Pro</span></span>
        </Link>

        {/* Desktop Nav Links */}
        <ul className="navbar-links">
          {navLinks.map((link) => (
            <li key={link.path}>
              <Link
                to={link.path}
                className={`nav-link ${isActive(link.path) ? 'active' : ''}`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right Section */}
        <div className="navbar-right">
          {user && (
            <div className="loyalty-chip">
              <Star size={12} fill="currentColor" />
              <span>{user.loyaltyPoints} pts</span>
            </div>
          )}
          <div className="nav-avatar-wrapper" onClick={() => setDropdownOpen(!dropdownOpen)}>
            <div className="nav-avatar">
              {getInitials(user?.name || 'U')}
            </div>
            {dropdownOpen && (
              <div className="nav-dropdown">
                <div className="dropdown-header">
                  <p className="dropdown-name">{user?.name}</p>
                  <p className="dropdown-email">{user?.email}</p>
                </div>
                <hr className="dropdown-divider" />
                <button onClick={() => { navigate('/profile'); setDropdownOpen(false); }} className="dropdown-item">
                  <User size={14} /> Profil Saya
                </button>
                <button onClick={handleLogout} className="dropdown-item danger">
                  <LogOut size={14} /> Keluar
                </button>
              </div>
            )}
          </div>

          {/* Mobile Toggle */}
          <button className="mobile-toggle btn btn-ghost btn-icon" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="mobile-menu">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`mobile-link ${isActive(link.path) ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <button onClick={handleLogout} className="mobile-link danger-link">
            <LogOut size={15} /> Keluar
          </button>
        </div>
      )}
    </nav>
  );
}
