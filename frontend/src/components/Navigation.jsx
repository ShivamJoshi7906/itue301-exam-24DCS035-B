import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import './Navigation.css';

const Navigation = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="nav-container">
      <div className="nav-logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
        MedCare Plus
      </div>
      
      {user ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <ul className="nav-links">
            {/* Patient Links */}
            {user.role === 'Patient' && (
              <>
                <li><Link to="/">Home</Link></li>
                <li><Link to="/doctors">Doctors</Link></li>
                <li><Link to="/booking">Book Appointment</Link></li>
                <li><Link to="/my-appointments">My Appointments</Link></li>
              </>
            )}

            {/* Doctor Links */}
            {user.role === 'Doctor' && (
              <>
                <li><Link to="/doctor/dashboard">Dashboard</Link></li>
                <li><Link to="/doctor/appointments">Appointments</Link></li>
              </>
            )}

            {/* Admin Links */}
            {user.role === 'Admin' && (
              <>
                <li><Link to="/admin/dashboard">Dashboard</Link></li>
                <li><Link to="/admin/doctors">Doctors</Link></li>
                <li><Link to="/admin/patients">Patients</Link></li>
                <li><Link to="/admin/appointments">Appointments</Link></li>
              </>
            )}
          </ul>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderLeft: '1px solid rgba(255,255,255,0.3)', paddingLeft: '20px' }}>
            <span style={{ fontWeight: '500', fontSize: '0.9rem' }}>
              {user.name} ({user.role})
            </span>
            <button
              onClick={handleLogout}
              style={{
                background: 'rgba(255,255,255,0.15)',
                border: 'none',
                color: 'white',
                padding: '6px 12px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: '500',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.25)'}
              onMouseLeave={(e) => e.target.style.background = 'rgba(255,255,255,0.15)'}
            >
              Logout
            </button>
          </div>
        </div>
      ) : (
        <Link to="/login" style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}>Sign In</Link>
      )}
    </nav>
  );
};

export default Navigation;
