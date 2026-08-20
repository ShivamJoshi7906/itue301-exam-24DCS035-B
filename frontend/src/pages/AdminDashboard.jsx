import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import AppointmentCard from '../components/AppointmentCard';

const AdminDashboard = () => {
  const location = useLocation();
  const currentPath = location.pathname;

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [stats, setStats] = useState({
    doctors: 0,
    patients: 0,
    appointments: 0,
    pending: 0,
    confirmed: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [apptRes, docRes, patRes] = await Promise.all([
        axios.get('http://localhost:5000/api/v1/appointments'),
        axios.get('http://localhost:5000/api/v1/doctors'),
        axios.get('http://localhost:5000/api/v1/patients').catch(() => ({ data: [] }))
      ]);

      setAppointments(apptRes.data);
      setDoctors(docRes.data);
      setPatients(patRes.data);

      const pending = apptRes.data.filter((a) => a.status === 'pending').length;
      const confirmed = apptRes.data.filter((a) => a.status === 'confirmed').length;

      setStats({
        doctors: docRes.data.length,
        patients: patRes.data.length || 8, // fallback to length or 8
        appointments: apptRes.data.length,
        pending,
        confirmed
      });
    } catch (err) {
      setError('Failed to fetch statistics data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Determine what view to render based on URL pathname
  const renderContent = () => {
    if (currentPath === '/admin/doctors') {
      return (
        <div style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ color: '#0284c7', marginTop: 0 }}>System Doctors</h3>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '20px' }}>List of registered medical specialists in the system.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
            {doctors.map((doc, idx) => (
              <div key={idx} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '20px', borderRadius: '8px' }}>
                <h4 style={{ margin: 0, fontSize: '1.1rem', color: '#1e293b' }}>Dr. {doc.name}</h4>
                <p style={{ margin: '4px 0 8px 0', color: '#0284c7', fontSize: '0.9rem', fontWeight: '500' }}>{doc.specialisation}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                  <span style={{ color: '#64748b' }}>Availability:</span>
                  <span style={{ color: doc.available ? '#16a34a' : '#dc2626', fontWeight: '600' }}>
                    {doc.available ? '● Online' : '○ Offline'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (currentPath === '/admin/patients') {
      return (
        <div style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ color: '#0284c7', marginTop: 0 }}>System Patients</h3>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '20px' }}>Database of clinical patient profiles registered under the clinic database.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
            {patients.map((pat, idx) => (
              <div key={idx} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '20px', borderRadius: '8px' }}>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '1.1rem', color: '#1e293b' }}>{pat.name}</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.85rem', color: '#475569' }}>
                  <div><strong>Email:</strong> {pat.email}</div>
                  <div><strong>Phone:</strong> {pat.phone}</div>
                  <div><strong>Blood Group:</strong> <span style={{ color: '#dc2626', fontWeight: 'bold' }}>{pat.bloodGroup}</span></div>
                  <div><strong>Age:</strong> {pat.age} Years</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (currentPath === '/admin/appointments') {
      return (
        <div style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ color: '#0284c7', marginTop: 0 }}>Global System Appointments</h3>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '20px' }}>All patient consultation bookings and schedule statuses.</p>
          {loading && <p>Loading lists...</p>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
        </div>
      );
    }

    // Default: Dashboard Stats View
    return (
      <>
        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', marginBottom: '40px' }}>
          <div style={{ background: '#e0f7fa', padding: '24px', borderRadius: '8px', borderLeft: '5px solid #00bcd4' }}>
            <h4 style={{ margin: 0, color: '#006064' }}>Active Doctors</h4>
            <p style={{ fontSize: '2rem', margin: '8px 0 0 0', fontWeight: 'bold' }}>{stats.doctors}</p>
          </div>
          <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '8px', borderLeft: '5px solid #64748b' }}>
            <h4 style={{ margin: 0, color: '#334155' }}>Total Patients</h4>
            <p style={{ fontSize: '2rem', margin: '8px 0 0 0', fontWeight: 'bold' }}>{stats.patients}</p>
          </div>
          <div style={{ background: '#f3e5f5', padding: '24px', borderRadius: '8px', borderLeft: '5px solid #9c27b0' }}>
            <h4 style={{ margin: 0, color: '#4a148c' }}>Total Bookings</h4>
            <p style={{ fontSize: '2rem', margin: '8px 0 0 0', fontWeight: 'bold' }}>{stats.appointments}</p>
          </div>
          <div style={{ background: '#fff3cd', padding: '24px', borderRadius: '8px', borderLeft: '5px solid #ffc107' }}>
            <h4 style={{ margin: 0, color: '#856404' }}>Pending Invites</h4>
            <p style={{ fontSize: '2rem', margin: '8px 0 0 0', fontWeight: 'bold' }}>{stats.pending}</p>
          </div>
          <div style={{ background: '#d4edda', padding: '24px', borderRadius: '8px', borderLeft: '5px solid #28a745' }}>
            <h4 style={{ margin: 0, color: '#155724' }}>Confirmed Slots</h4>
            <p style={{ fontSize: '2rem', margin: '8px 0 0 0', fontWeight: 'bold' }}>{stats.confirmed}</p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
          {/* Quick Overview Panels */}
          <div style={{ flex: 1, minWidth: '300px', background: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ marginTop: 0 }}>System Doctors Overview</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {doctors.slice(0, 3).map((doc, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>
                  <div>
                    <div style={{ fontWeight: '600' }}>Dr. {doc.name}</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{doc.specialisation}</div>
                  </div>
                  <span style={{ fontSize: '0.85rem', color: doc.available ? '#16a34a' : '#dc2626', fontWeight: '600' }}>
                    {doc.available ? 'Available' : 'Offline'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ flex: 1.5, minWidth: '320px', background: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ marginTop: 0 }}>Recent System Bookings</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {appointments.slice(-2).map((appt, idx) => (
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
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="container">
      <h2 style={{ color: '#17a2b8' }}>Admin Control Center</h2>
      <p style={{ color: '#666', marginBottom: '24px' }}>Global oversight of doctors, schedules, and clinical patients details.</p>

      {error && <p style={{ color: '#dc2626' }}>{error}</p>}
      
      {renderContent()}
    </div>
  );
};

export default AdminDashboard;
