import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../components/AuthContext';

const MyAppointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:5000/api/v1/appointments');
        
        // Filter appointments to show only this user's appointments
        const filtered = response.data.filter(
          (appt) => appt.patientName.toLowerCase() === user.name.toLowerCase()
        );
        setAppointments(filtered);
      } catch (err) {
        setError('Failed to load appointments.');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchAppointments();
    }
  }, [user]);

  return (
    <div className="container">
      <h2 style={{ color: '#0284c7', marginBottom: '8px' }}>My Appointments</h2>
      <p style={{ color: '#666', marginBottom: '24px' }}>Overview of your scheduled clinical consultations.</p>

      {loading && <p>Loading your appointments...</p>}
      {error && <p style={{ color: '#dc2626' }}>{error}</p>}

      {!loading && !error && appointments.length === 0 && (
        <div style={{ padding: '40px', background: '#f8fafc', borderRadius: '12px', textAlign: 'center', border: '1px dashed #cbd5e1' }}>
          <h3 style={{ color: '#475569', marginBottom: '8px' }}>No appointments yet</h3>
          <p style={{ color: '#94a3b8', marginTop: 0 }}>Book an appointment with one of our specialists to get started.</p>
        </div>
      )}

      {!loading && !error && appointments.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {appointments.map((appt, idx) => (
            <AppointmentCard
              key={idx}
              patientName={appt.patientName}
              doctorName={appt.doctorName}
              date={appt.date}
              timeSlot={appt.timeSlot}
              status={appt.status}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
