import React, { useState } from 'react';
import { useAuth } from '../components/AuthContext';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState('roles'); // 'roles', 'patient-select', 'doctor-select'

  const patients = ['Marshal', 'Dhruvi', 'Aryan', 'Arth', 'Heer', 'Ved', 'Vishesh', 'Udit'];

  const doctors = [
    { name: 'Shivam Joshi', specialisation: 'Cardiologist' },
    { name: 'Shreya Adroja', specialisation: 'Dermatologist' },
    { name: 'Mayur Patel', specialisation: 'Orthopedic Specialist' }
  ];

  const handleRoleSelect = (role, name) => {
    login(role, name);
    if (role === 'Patient') navigate('/');
    if (role === 'Doctor') navigate('/doctor/dashboard');
    if (role === 'Admin') navigate('/admin/dashboard');
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', padding: '20px' }}>
      <div className="login-card" style={{
        background: '#ffffff',
        padding: '40px 32px',
        borderRadius: '16px',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.06)',
        width: '100%',
        maxWidth: '480px',
        textAlign: 'center',
        border: '1px solid #f1f5f9'
      }}>
        <h1 style={{ color: '#0284c7', margin: '0 0 8px 0', fontSize: '2.2rem', fontWeight: '800', letterSpacing: '-0.5px' }}>
          MedCare Plus
        </h1>
        <p style={{ color: '#64748b', fontSize: '1rem', fontStyle: 'italic', margin: '0 0 32px 0' }}>
          "Your Health, Our Priority"
        </p>

        {activeStep === 'roles' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <button
              onClick={() => setActiveStep('patient-select')}
              className="btn btn-primary"
              style={{
                padding: '16px',
                fontSize: '1.05rem',
                background: '#0284c7',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(2, 132, 199, 0.15)',
                transition: 'transform 0.2s, background 0.2s'
              }}
            >
              Sign In as Patient
            </button>

            <button
              onClick={() => setActiveStep('doctor-select')}
              className="btn btn-secondary"
              style={{
                padding: '16px',
                fontSize: '1.05rem',
                background: '#16a34a',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(22, 163, 74, 0.15)',
                transition: 'transform 0.2s, background 0.2s'
              }}
            >
              Sign In as Doctor
            </button>

            <button
              onClick={() => handleRoleSelect('Admin', 'System Admin')}
              className="btn"
              style={{
                padding: '16px',
                fontSize: '1.05rem',
                background: '#475569',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(71, 85, 105, 0.15)',
                transition: 'transform 0.2s, background 0.2s'
              }}
            >
              Sign In as Administrator
            </button>
          </div>
        )}

        {activeStep === 'patient-select' && (
          <div>
            <h3 style={{ color: '#1e293b', marginBottom: '8px', fontSize: '1.2rem' }}>Select Demo Patient</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '24px' }}>Choose an Indian patient profile to continue:</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
              {patients.map((pat) => (
                <button
                  key={pat}
                  onClick={() => handleRoleSelect('Patient', pat)}
                  style={{
                    padding: '12px',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontWeight: '600',
                    color: '#334155',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => { e.target.style.background = '#e0f2fe'; e.target.style.borderColor = '#0284c7'; }}
                  onMouseLeave={(e) => { e.target.style.background = '#f8fafc'; e.target.style.borderColor = '#e2e8f0'; }}
                >
                  {pat}
                </button>
              ))}
            </div>
            <button
              onClick={() => setActiveStep('roles')}
              style={{ background: 'transparent', border: 'none', color: '#64748b', textDecoration: 'underline', cursor: 'pointer', fontSize: '0.9rem' }}
            >
              Back to Roles
            </button>
          </div>
        )}

        {activeStep === 'doctor-select' && (
          <div>
            <h3 style={{ color: '#1e293b', marginBottom: '8px', fontSize: '1.2rem' }}>Select Demo Doctor</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '24px' }}>Choose a specialist profile to continue:</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
              {doctors.map((doc) => (
                <button
                  key={doc.name}
                  onClick={() => handleRoleSelect('Doctor', doc.name)}
                  style={{
                    padding: '14px',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = '#f0fdf4'; e.currentTarget.style.borderColor = '#16a34a'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
                >
                  <div style={{ fontWeight: '700', color: '#1e293b' }}>Dr. {doc.name}</div>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{doc.specialisation}</div>
                </button>
              ))}
            </div>
            <button
              onClick={() => setActiveStep('roles')}
              style={{ background: 'transparent', border: 'none', color: '#64748b', textDecoration: 'underline', cursor: 'pointer', fontSize: '0.9rem' }}
            >
              Back to Roles
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default LoginPage;
