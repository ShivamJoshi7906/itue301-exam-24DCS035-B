import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

function AgentPanel() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setUpdating(true);

    try {
      const data = await apiRequest(`/api/v1/parcels/${parcelId.trim()}/status`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus },
      });
      const updated = data.parcel || data;
      setMessage(`Parcel ${updated.trackingId || parcelId} updated to "${updated.status}".`);
      setParcelId('');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Unable to update parcel status.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <section className="card form-card">
      <h1>Agent Panel</h1>
      <p className="muted">
        Delivery agent workspace for advancing parcel statuses along the delivery pipeline.
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <form onSubmit={handleStatusUpdate} className="stack-form">
        <label className="field">
          <span>Parcel ID</span>
          <input
            type="text"
            value={parcelId}
            onChange={(e) => setParcelId(e.target.value)}
            placeholder="Enter MongoDB Parcel _id"
            required
          />
        </label>

        <label className="field">
          <span>Next Status</span>
          <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
            <option value="in-transit">in-transit</option>
            <option value="out-for-delivery">out-for-delivery</option>
            <option value="delivered">delivered</option>
          </select>
        </label>

        <button type="submit" className="btn btn-primary" disabled={updating}>
          {updating ? 'Updating Status...' : 'Advance Parcel Status'}
        </button>
      </form>

      <div className="agent-placeholder">
        <h2>Status Progression Rules</h2>
        <p className="muted">
          Parcels must advance strictly forward: booked → in-transit → out-for-delivery → delivered.
        </p>
      </div>
    </section>
  );
}

export default AgentPanel;
