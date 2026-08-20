import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const DoctorsPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null); // Detail modal state
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await axios.get('http://localhost:5000/api/v1/doctors');
        setData(response.data);
      } catch (err) {
        setError(err.message || 'Something went wrong while fetching doctors.');
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  return (
    <div className="container">
      <h2 style={{ color: '#0284c7', marginBottom: '8px' }}>Meet Our Specialists</h2>
      <p style={{ color: '#666', marginBottom: '24px' }}>Browse experienced medical practitioners and view details to schedule an appointment.</p>
      
      {loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {[1, 2, 3].map((n) => (
            <div key={n} style={{ border: '1px solid #e2e8f0', padding: '20px', borderRadius: '12px', background: '#f8fafc', height: '180px' }} className="skeleton">
              <div style={{ height: '20px', width: '70%', background: '#cbd5e1', borderRadius: '4px', marginBottom: '16px' }}></div>
              <div style={{ height: '14px', width: '50%', background: '#e2e8f0', borderRadius: '4px', marginBottom: '8px' }}></div>
              <div style={{ height: '14px', width: '40%', background: '#e2e8f0', borderRadius: '4px' }}></div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fee2e2', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
          <p style={{ color: '#b91c1c', fontWeight: '500', marginBottom: '12px' }}>Error loading doctors: {error}</p>
          <button onClick={() => window.location.reload()} className="btn btn-primary" style={{ background: '#dc2626' }}>
            Retry Loading
          </button>
        </div>
      )}
      
      {!loading && !error && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
          {data.map((doctor, idx) => (
            <div
              key={idx}
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                padding: '24px',
                borderRadius: '12px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#e0f2fe', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#0284c7', fontSize: '1.2rem', fontWeight: 'bold' }}>
                    {doctor.name.replace('Dr. ', '').charAt(0)}
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#1e293b' }}>{doctor.name}</h3>
                    <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem' }}>{doctor.specialisation}</p>
                  </div>
                </div>

                <p style={{ fontSize: '0.9rem', color: '#64748b', margin: '8px 0' }}>
                  <strong>Experience:</strong> {doctor.experience || '8+ Years'}
                </p>

                <p style={{ fontSize: '0.9rem', margin: '8px 0 20px 0' }}>
                  <strong>Availability:</strong>{' '}
                  <span style={{ color: doctor.available ? '#16a34a' : '#dc2626', fontWeight: '600' }}>
                    {doctor.available ? '● Available' : '○ Not Available'}
                  </span>
                </p>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => setSelectedDoctor(doctor)}
                  style={{ flex: 1, padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', background: '#fff', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '500' }}
                >
                  View Details
                </button>
                <button
                  onClick={() => navigate('/booking', { state: { doctorName: doctor.name } })}
                  disabled={!doctor.available}
                  style={{ flex: 1, padding: '8px 12px', border: 'none', borderRadius: '6px', background: '#0284c7', color: '#fff', cursor: doctor.available ? 'pointer' : 'not-allowed', fontSize: '0.85rem', fontWeight: 'bold', opacity: doctor.available ? 1 : 0.6 }}
                >
                  Book
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal */}
      {selectedDoctor && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', padding: '32px', borderRadius: '16px', maxWidth: '500px', width: '90%', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginTop: 0, color: '#1e293b' }}>{selectedDoctor.name}</h3>
            <p style={{ color: '#0284c7', fontWeight: '600', marginTop: '-8px' }}>{selectedDoctor.specialisation}</p>
            
            <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '16px 0' }} />

            <p><strong>Email:</strong> {selectedDoctor.email || 'contact@medcare.com'}</p>
            <p><strong>Experience:</strong> {selectedDoctor.experience || '8+ Years'}</p>
            <p><strong>Availability:</strong> {selectedDoctor.available ? 'Available (Mon - Fri)' : 'Not Available'}</p>
            <p style={{ color: '#64748b', fontSize: '0.95rem', lineHeight: '1.5' }}>
              Specialised in advanced clinical diagnostic procedures with outstanding track record in patient recovery and consultation solutions.
            </p>

            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <button
                onClick={() => setSelectedDoctor(null)}
                style={{ flex: 1, padding: '10px', border: '1px solid #cbd5e1', borderRadius: '6px', background: '#fff', cursor: 'pointer' }}
              >
                Close
              </button>
              <button
                onClick={() => {
                  setSelectedDoctor(null);
                  navigate('/booking', { state: { doctorName: selectedDoctor.name } });
                }}
                disabled={!selectedDoctor.available}
                style={{ flex: 1, padding: '10px', border: 'none', borderRadius: '6px', background: '#0284c7', color: '#fff', cursor: selectedDoctor.available ? 'pointer' : 'not-allowed', fontWeight: 'bold', opacity: selectedDoctor.available ? 1 : 0.6 }}
              >
                Book Appointment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorsPage;
