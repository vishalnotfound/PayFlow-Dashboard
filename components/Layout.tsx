import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Wallet, History, Send, LogOut } from 'lucide-react';

const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: Wallet },
    { name: 'Transfer', path: '/transfer', icon: Send },
    { name: 'History', path: '/history', icon: History },
  ];

  const userInitial = user?.username?.charAt(0).toUpperCase() || '?';

  return (
    <div className="app-shell">
      {/* Desktop Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo-icon">
            <Wallet />
          </div>
          <span className="sidebar-logo-text">PayFlow</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{userInitial}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.username}</div>
              <div className="sidebar-user-email">{user?.email}</div>
            </div>
            <button
              onClick={handleLogout}
              className="sidebar-logout-btn"
              title="Sign out"
            >
              <LogOut />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="mobile-header">
        <div className="mobile-header-logo">
          <div className="mobile-header-logo-icon">
            <Wallet />
          </div>
          <span className="mobile-header-logo-text">PayFlow</span>
        </div>
        <button onClick={handleLogout} className="mobile-header-avatar" title="Sign out">
          {userInitial}
        </button>
      </header>

      {/* Main Content */}
      <main className="main-content">
        <div className="main-content-inner animate-fade-in">
          <Outlet />
        </div>
      </main>

      {/* Mobile Tab Bar */}
      <nav className="mobile-tabbar">
        <div className="mobile-tabbar-inner">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`mobile-tab ${isActive ? 'active' : ''}`}
              >
                <Icon />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default Layout;