import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../components/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({
    today: 0,
    pending: 0,
    confirmed: 0,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDoctorAppointments = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/api/v1/appointments');
      // Filter appointments that match this doctor's name
      const filtered = res.data.filter(
        (appt) => appt.doctorName.toLowerCase() === user.name.toLowerCase()
      );
      
      setAppointments(filtered);
      
      // Calculate Stats
      const todayStr = new Date().toISOString().split('T')[0];
      const todayAppts = filtered.filter(appt => appt.date.startsWith(todayStr)).length;
      const pendingAppts = filtered.filter(appt => appt.status === 'pending').length;
      const confirmedAppts = filtered.filter(appt => appt.status === 'confirmed').length;

      setStats({
        today: todayAppts,
        pending: pendingAppts,
        confirmed: confirmedAppts,
        total: filtered.length
      });
    } catch (err) {
      setError('Failed to fetch doctor appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchDoctorAppointments();
    }
  }, [user]);

  // Update Status in backend
  const updateStatus = async (idx, newStatus) => {
    try {
      // In a real database we would use IDs, but since backend for Task 3 uses an in-memory array,
      // we can call a patch endpoint on the backend.
      await axios.patch(`http://localhost:5000/api/v1/appointments-status`, {
        doctorName: user.name,
        index: idx,
        status: newStatus
      });
      fetchDoctorAppointments();
    } catch (err) {
      alert('Failed to update status.');
    }
  };

  return (
    <div className="container">
      <h2 style={{ color: '#28a745' }}>Doctor Dashboard</h2>
      <p style={{ color: '#666', marginBottom: '24px' }}>Welcome, Dr. {user.name}. Here is a summary of your schedules.</p>

      {/* Stats Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: '#e2f0d9', padding: '20px', borderRadius: '8px', borderLeft: '5px solid #28a745' }}>
          <h4 style={{ margin: 0, color: '#1e4620' }}>Today's Consults</h4>
          <p style={{ fontSize: '2rem', margin: '8px 0 0 0', fontWeight: 'bold' }}>{stats.today}</p>
        </div>
        <div style={{ background: '#fff3cd', padding: '20px', borderRadius: '8px', borderLeft: '5px solid #ffc107' }}>
          <h4 style={{ margin: 0, color: '#856404' }}>Pending Invites</h4>
          <p style={{ fontSize: '2rem', margin: '8px 0 0 0', fontWeight: 'bold' }}>{stats.pending}</p>
        </div>
        <div style={{ background: '#d1ecf1', padding: '20px', borderRadius: '8px', borderLeft: '5px solid #17a2b8' }}>
          <h4 style={{ margin: 0, color: '#0c5460' }}>Confirmed slots</h4>
          <p style={{ fontSize: '2rem', margin: '8px 0 0 0', fontWeight: 'bold' }}>{stats.confirmed}</p>
        </div>
        <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '8px', borderLeft: '5px solid #64748b' }}>
          <h4 style={{ margin: 0, color: '#334155' }}>Total Scheduled</h4>
          <p style={{ fontSize: '2rem', margin: '8px 0 0 0', fontWeight: 'bold' }}>{stats.total}</p>
        </div>
      </div>

      <h3>Patient Appointments</h3>
      {loading && <p>Loading lists...</p>}
      {error && <p style={{ color: '#dc2626' }}>{error}</p>}

      {!loading && !error && appointments.length === 0 && (
        <p style={{ color: '#64748b' }}>You have no registered appointments at this time.</p>
      )}

      {!loading && !error && appointments.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
          {appointments.map((appt, idx) => (
            <div key={idx} style={{ background: '#fff', border: '1px solid #e2e8f0', padding: '16px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <AppointmentCard
                patientName={appt.patientName}
                doctorName={appt.doctorName}
                date={appt.date}
                timeSlot={appt.timeSlot}
                status={appt.status}
              />
              <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                <button
                  onClick={() => updateStatus(idx, 'confirmed')}
                  disabled={appt.status === 'confirmed'}
                  style={{ flex: 1, padding: '8px', background: '#28a745', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  Confirm
                </button>
                <button
                  onClick={() => updateStatus(idx, 'cancelled')}
                  disabled={appt.status === 'cancelled'}
                  style={{ flex: 1, padding: '8px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
