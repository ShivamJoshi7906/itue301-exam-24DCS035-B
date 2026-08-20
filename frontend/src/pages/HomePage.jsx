import React from 'react';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section" style={{ textAlign: 'center', padding: '60px 20px', background: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)', borderRadius: '12px', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', color: '#0369a1', marginBottom: '16px', fontWeight: '850' }}>
          Your Health, Our Priority
        </h1>
        <p style={{ fontSize: '1.2rem', color: '#0e7490', maxWidth: '600px', margin: '0 auto 32px auto', lineHeight: '1.6' }}>
          Welcome to MedCare Plus. Easily schedule, cancel, and manage appointments with the best local medical practitioners.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate('/booking')}
            style={{ padding: '12px 24px', fontSize: '1rem', background: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 4px 6px rgba(2,132,199,0.25)' }}
          >
            Book an Appointment
          </button>
          <button
            onClick={() => navigate('/doctors')}
            style={{ padding: '12px 24px', fontSize: '1rem', background: '#fff', color: '#0284c7', border: '2px solid #0284c7', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            Find a Doctor
          </button>
        </div>
      </section>

      {/* Grid: Why Choose MedCare Plus */}
      <section style={{ marginBottom: '40px' }}>
        <h2 style={{ textAlign: 'center', color: '#0369a1', marginBottom: '24px' }}>Why Choose MedCare Plus?</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
          <div style={{ background: '#fff', padding: '24px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', textAlign: 'center', border: '1px solid #f0fdf4' }}>
            <h3 style={{ color: '#0284c7' }}>Experienced Doctors</h3>
            <p style={{ color: '#666', fontSize: '0.95rem' }}>Access top-rated, certified specialists across various departments.</p>
          </div>
          <div style={{ background: '#fff', padding: '24px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', textAlign: 'center', border: '1px solid #f0fdf4' }}>
            <h3 style={{ color: '#0284c7' }}>Easy Booking</h3>
            <p style={{ color: '#666', fontSize: '0.95rem' }}>Reserve slots and manage appointments in just a few clicks.</p>
          </div>
          <div style={{ background: '#fff', padding: '24px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', textAlign: 'center', border: '1px solid #f0fdf4' }}>
            <h3 style={{ color: '#0284c7' }}>Trusted Healthcare</h3>
            <p style={{ color: '#666', fontSize: '0.95rem' }}>Committed to clinical excellence and patient safety rules.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
