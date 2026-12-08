import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchParcels() {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/api/v1/parcels/my', { token });
        const list = Array.isArray(data) ? data : data.parcels || [];
        if (active) {
          setParcels(list);
        }
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchParcels();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    setActionError('');
    const target = parcels.find((p) => p.trackingId === trackingId);
    const parcelId = target?._id || trackingId;

    try {
      const data = await apiRequest(`/api/v1/parcels/${parcelId}/cancel`, {
        method: 'PATCH',
        token,
      });
      const updated = data.parcel || data;
      setParcels((prev) =>
        prev.map((item) => (item.trackingId === trackingId ? { ...item, ...updated } : item))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setActionError(err.message || 'Unable to cancel parcel.');
    }
  };

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>My Parcels</h1>
          <p className="muted">Track your booked courier shipments or cancel pending bookings.</p>
        </div>

        <label className="filter-control">
          <span>Filter by status</span>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>

      {actionError && <div className="alert alert-error">{actionError}</div>}

      {loading && <div className="state-box">Loading your parcels...</div>}

      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="state-box">
          {parcels.length === 0
            ? 'You have not booked any parcels yet.'
            : `No parcels found with status "${statusFilter}".`}
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MyParcelsPage;
