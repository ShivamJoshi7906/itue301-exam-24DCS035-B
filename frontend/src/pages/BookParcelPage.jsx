import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchHubs() {
      setHubsLoading(true);
      try {
        const data = await apiRequest('/api/v1/hubs');
        const list = Array.isArray(data) ? data : data.hubs || [];
        if (active) {
          setHubs(list);
          const firstOperational = list.find((hub) => hub.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          } else if (list.length > 0) {
            setOriginHubId(list[0]._id);
          }
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load courier hubs.');
        }
      } finally {
        if (active) {
          setHubsLoading(false);
        }
      }
    }

    fetchHubs();
    return () => {
      active = false;
    };
  }, []);

  // Derived directly during render from controlled form state (never stored in useState)
  const parsedWeight = Number.parseFloat(weightKg);
  const estimatedCharge =
    Number.isFinite(parsedWeight) && parsedWeight > 0
      ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const data = await apiRequest('/api/v1/parcels', {
        method: 'POST',
        token,
        body: {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: Number(weightKg),
          serviceType,
        },
      });
      const created = data.parcel || data;
      setBookedTrackingId(created.trackingId);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Unable to book parcel. Please check your input.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card form-card">
      <h1>Book a Parcel</h1>
      <p className="muted">Enter shipment details to calculate your fare and generate a tracking ID.</p>

      {error && <div className="alert alert-error">{error}</div>}
      {bookedTrackingId && (
        <div className="alert alert-success">
          Parcel booked successfully! Tracking ID: <strong>{bookedTrackingId}</strong>
        </div>
      )}

      <form onSubmit={handleSubmit} className="stack-form">
        <label className="field">
          <span>Origin Hub</span>
          <select
            value={originHubId}
            onChange={(e) => setOriginHubId(e.target.value)}
            disabled={hubsLoading || hubs.length === 0}
            required
          >
            {hubsLoading && <option value="">Loading hubs...</option>}
            {!hubsLoading && hubs.length === 0 && <option value="">No hubs available</option>}
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id}>
                {hub.name} — {hub.city} ({hub.pincode}){hub.isOperational ? '' : ' [Inactive]'}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Destination City</span>
          <input
            type="text"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            placeholder="e.g. Ahmedabad"
            required
          />
        </label>

        <div className="two-col">
          <label className="field">
            <span>Weight (kg)</span>
            <input
              type="number"
              min="0.1"
              max="30"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Service Type</span>
            <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
              <option value="standard">Standard</option>
              <option value="express">Express (1.5x)</option>
            </select>
          </label>
        </div>

        <div className="estimate-banner" aria-live="polite">
          Estimated charge: <strong>₹{estimatedCharge}</strong>
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting || hubsLoading}>
          {submitting ? 'Booking Parcel...' : 'Book Parcel'}
        </button>
      </form>
    </section>
  );
}

export default BookParcelPage;
