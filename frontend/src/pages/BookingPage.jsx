import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../components/AuthContext';

const BookingPage = () => {
  const { user } = useAuth();
  const location = useLocation();

  // Preset doctor if navigated from Doctor details/cards
  const initialDoctor = location.state?.doctorName || '';

  const [formData, setFormData] = useState({
    patientName: user?.name || '',
    date: '',
    timeSlot: '',
    reason: ''
  });
  const [selectedDoctor, setSelectedDoctor] = useState(initialDoctor);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [doctors, setDoctors] = useState([]);

  // Fetch doctors list for selection options
  useEffect(() => {
    axios
      .get('http://localhost:5000/api/v1/doctors')
      .then((res) => setDoctors(res.data))
      .catch((err) => console.log('Error fetching doctor options', err));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!formData.patientName || !selectedDoctor || !formData.date || !formData.timeSlot) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      const payload = {
        patientName: formData.patientName,
        doctorName: selectedDoctor,
        date: formData.date,
        timeSlot: formData.timeSlot,
        status: 'pending',
        reason: formData.reason
      };

      const response = await axios.post('http://localhost:5000/api/v1/appointments', payload);
      if (response.status === 201) {
        setMessage('Appointment booked successfully!');
        setFormData({
          patientName: user?.name || '',
          date: '',
          timeSlot: '',
          reason: ''
        });
        setSelectedDoctor('');
      }
    } catch (err) {
      setError('Failed to book appointment. Please try again.');
    }
  };

  return (
    <div className="container">
      <h2 style={{ color: '#0284c7', marginBottom: '8px' }}>Schedule Appointment</h2>
      <p style={{ color: '#666', marginBottom: '32px' }}>Fill out the details below to set up an appointment at MedCare Plus.</p>

      {message && <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', padding: '16px', borderRadius: '8px', marginBottom: '24px', fontWeight: '500' }}>{message}</div>}
      {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '16px', borderRadius: '8px', marginBottom: '24px', fontWeight: '500' }}>{error}</div>}

      <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
        {/* Form */}
        <form onSubmit={handleSubmit} style={{ flex: 1.5, minWidth: '320px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500', color: '#475569' }}>Patient Name:</label>
              <input
                type="text"
                name="patientName"
                value={formData.patientName}
                onChange={handleChange}
                placeholder="Patient Full Name"
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500', color: '#475569' }}>Doctor Name:</label>
              <select
                value={selectedDoctor}
                onChange={(e) => setSelectedDoctor(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', height: '42px' }}
                required
              >
                <option value="">Select Doctor</option>
                {doctors.map((doc, idx) => (
                  <option key={idx} value={doc.name}>
                    {doc.name} ({doc.specialisation})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500', color: '#475569' }}>Date:</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500', color: '#475569' }}>Time Slot:</label>
              <input
                type="text"
                name="timeSlot"
                value={formData.timeSlot}
                onChange={handleChange}
                placeholder="e.g. 10:00 AM - 10:30 AM"
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                required
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500', color: '#475569' }}>Reason for Visit (Optional):</label>
            <textarea
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              placeholder="Describe symptoms briefly..."
              maxLength="300"
              rows="3"
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', resize: 'none' }}
            />
            <small style={{ color: '#94a3b8', display: 'block', textAlign: 'right' }}>
              {formData.reason.length}/300 characters
            </small>
          </div>

          <button type="submit" style={{ padding: '12px', background: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' }}>
            Confirm Booking
          </button>
        </form>

        {/* Live Preview (Task 2 Requirement) */}
        <div style={{ flex: 1, minWidth: '300px', background: '#f8fafc', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ color: '#1e293b', margin: 0, fontSize: '1.2rem' }}>Appointment Summary</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.95rem' }}>
            <p style={{ margin: 0 }}><strong>Patient Name (state):</strong> {formData.patientName || <span style={{ color: '#94a3b8' }}>empty</span>}</p>
            <p style={{ margin: 0 }}><strong>Doctor Name (state):</strong> {selectedDoctor || <span style={{ color: '#94a3b8' }}>not chosen</span>}</p>
            <p style={{ margin: 0 }}><strong>Date (state):</strong> {formData.date || <span style={{ color: '#94a3b8' }}>not selected</span>}</p>
            <p style={{ margin: 0 }}><strong>Time Slot (state):</strong> {formData.timeSlot || <span style={{ color: '#94a3b8' }}>not entered</span>}</p>
            <p style={{ margin: 0 }}><strong>Reason (state):</strong> {formData.reason || <span style={{ color: '#94a3b8' }}>not specified</span>}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
