import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FlaskConical,
  LogOut,
  Menu,
  Package,
  PackagePlus,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEMO_TOKENS, DEMO_USERS, IS_DEMO_MODE, isDemoToken } from '../demo/demoData';

function NavBar() {
  const { customer, token, role, login, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate('/');
  };

  const handleDemoRoleSwitch = (targetRole) => {
    if (!IS_DEMO_MODE) return;
    setMobileOpen(false);
    if (targetRole === 'agent') {
      login({
        customer: DEMO_USERS.agent,
        token: DEMO_TOKENS.agent,
        role: 'agent',
      });
      navigate('/agent');
    } else {
      login({
        customer: DEMO_USERS.customer,
        token: DEMO_TOKENS.customer,
        role: 'customer',
      });
      navigate('/my-parcels');
    }
  };

  const closeMenu = () => setMobileOpen(false);

  const initials = (customer?.name || customer?.email || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const inDemoSession = isDemoToken(token);

  return (
    <>
      {IS_DEMO_MODE && (
        <div className="demo-strip" role="status" aria-live="polite">
          <div className="demo-strip-inner">
            <div className="demo-strip-info">
              <span className="demo-tag">
                <FlaskConical size={14} />
                DEMO MODE
              </span>
              <span>
                {inDemoSession
                  ? 'Previewing UI with isolated sample data.'
                  : 'Preview mode enabled — sign in normally or explore sample data.'}
              </span>
            </div>

            {inDemoSession && (
              <div className="demo-strip-actions">
                {role !== 'customer' && (
                  <button
                    type="button"
                    className="demo-switch-link"
                    onClick={() => handleDemoRoleSwitch('customer')}
                  >
                    Switch to Demo Customer
                  </button>
                )}
                {role !== 'agent' && (
                  <button
                    type="button"
                    className="demo-switch-link"
                    onClick={() => handleDemoRoleSwitch('agent')}
                  >
                    Switch to Demo Agent
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <header className="navbar">
        <div className="navbar-inner">
          <Link to={token ? '/my-parcels' : '/'} className="brand" onClick={closeMenu}>
            <span className="brand-mark" aria-hidden="true">
              <Truck size={22} strokeWidth={2.2} />
            </span>
            <span className="brand-text">
              <span className="brand-name">SwiftParcel</span>
              <span className="brand-sub">Logistics Cloud</span>
            </span>
          </Link>

          <div className="nav-desktop">
            <nav className="nav-links-bar" aria-label="Main navigation">
              {!token ? (
                <Link to="/" className={`nav-link ${pathname === '/' ? 'active' : ''}`}>
                  Sign In
                </Link>
              ) : (
                <>
                  <Link
                    to="/my-parcels"
                    className={`nav-link ${pathname === '/my-parcels' ? 'active' : ''}`}
                  >
                    <Package size={18} />
                    My Parcels
                  </Link>
                  <Link to="/book" className={`nav-link ${pathname === '/book' ? 'active' : ''}`}>
                    <PackagePlus size={18} />
                    Book Parcel
                  </Link>
                  {role === 'agent' && (
                    <Link
                      to="/agent"
                      className={`nav-link ${pathname === '/agent' ? 'active' : ''}`}
                    >
                      <ShieldCheck size={18} />
                      Agent Panel
                    </Link>
                  )}
                </>
              )}
            </nav>

            {token && (
              <div className="nav-user-group">
                <div className="user-profile-box">
                  <span className="user-avatar" aria-hidden="true">
                    {initials}
                  </span>
                  <div className="user-meta">
                    <span className="user-name">{customer?.name || customer?.email || 'User'}</span>
                    <span className="user-role">{role}</span>
                  </div>
                </div>
                <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="nav-mobile-drawer">
            {!token ? (
              <Link
                to="/"
                className={`nav-link ${pathname === '/' ? 'active' : ''}`}
                onClick={closeMenu}
              >
                Sign In
              </Link>
            ) : (
              <>
                <Link
                  to="/my-parcels"
                  className={`nav-link ${pathname === '/my-parcels' ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  <Package size={18} />
                  My Parcels
                </Link>
                <Link
                  to="/book"
                  className={`nav-link ${pathname === '/book' ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  <PackagePlus size={18} />
                  Book Parcel
                </Link>
                {role === 'agent' && (
                  <Link
                    to="/agent"
                    className={`nav-link ${pathname === '/agent' ? 'active' : ''}`}
                    onClick={closeMenu}
                  >
                    <ShieldCheck size={18} />
                    Agent Panel
                  </Link>
                )}
                <div
                  className="user-profile-box"
                  style={{ justifyContent: 'space-between', marginTop: '0.35rem' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                    <span className="user-avatar">{initials}</span>
                    <div className="user-meta">
                      <span className="user-name">{customer?.name || customer?.email || 'User'}</span>
                      <span className="user-role">{role}</span>
                    </div>
                  </div>
                  <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
                {inDemoSession && (
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                    {role !== 'customer' && (
                      <button
                        type="button"
                        className="btn btn-amber-outline btn-sm"
                        onClick={() => handleDemoRoleSwitch('customer')}
                      >
                        Switch to Demo Customer
                      </button>
                    )}
                    {role !== 'agent' && (
                      <button
                        type="button"
                        className="btn btn-amber-outline btn-sm"
                        onClick={() => handleDemoRoleSwitch('agent')}
                      >
                        Switch to Demo Agent
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </header>
    </>
  );
}

export default NavBar;
