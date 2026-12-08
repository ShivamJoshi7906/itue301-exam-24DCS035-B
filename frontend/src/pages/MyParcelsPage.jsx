import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Package,
  PackagePlus,
  RefreshCw,
  Search,
  Truck,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';
import { cancelDemoParcel, getDemoParcels, isDemoToken } from '../demo/demoData';

const STATUS_OPTIONS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

function MyParcelsPage() {
  const { customer, token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionError, setActionError] = useState('');

  const inDemoSession = isDemoToken(token);

  const fetchParcels = useCallback(
    async (isMountedCheck = () => true) => {
      setLoading(true);
      setError('');
      try {
        const list = inDemoSession
          ? getDemoParcels()
          : await apiRequest('/api/v1/parcels/my', { token }).then((data) =>
              Array.isArray(data) ? data : data.parcels || []
            );

        if (isMountedCheck()) {
          setParcels(list);
        }
      } catch (err) {
        if (!isMountedCheck()) return;
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        if (isMountedCheck()) {
          setLoading(false);
        }
      }
    },
    [inDemoSession, token, logout, navigate]
  );

  useEffect(() => {
    let active = true;
    fetchParcels(() => active);
    return () => {
      active = false;
    };
  }, [fetchParcels]);

  const handleCancel = async (trackingId) => {
    setActionError('');
    const target = parcels.find((p) => p.trackingId === trackingId);
    const parcelId = target?._id || trackingId;

    try {
      let updated;
      if (inDemoSession) {
        updated = cancelDemoParcel(parcelId);
      } else {
        const data = await apiRequest(`/api/v1/parcels/${parcelId}/cancel`, {
          method: 'PATCH',
          token,
        });
        updated = data.parcel || data;
      }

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

  // Derived summary metrics & filtered list at render time
  const totalCount = parcels.length;
  const bookedCount = parcels.filter((p) => p.status === 'booked').length;
  const inTransitCount = parcels.filter(
    (p) => p.status === 'in-transit' || p.status === 'out-for-delivery'
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredParcels = parcels.filter((parcel) => {
    const matchesStatus = statusFilter === 'All' || parcel.status === statusFilter;
    const matchesSearch =
      !normalizedQuery ||
      parcel.trackingId?.toLowerCase().includes(normalizedQuery) ||
      parcel.destinationCity?.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesSearch;
  });

  return (
    <section className="page-section">
      <div className="page-header-bar">
        <div className="page-title-wrap">
          <span className="page-eyebrow">
            <Package size={16} />
            Customer Dashboard {inDemoSession ? '· DEMO MODE' : ''}
          </span>
          <h1>My Parcels</h1>
          <p className="muted">
            Monitor shipment progress, filter by status, or cancel bookings before dispatch.
          </p>
          {customer && (
            <p className="supporting-text" style={{ margin: 0 }}>
              Account: <strong>{customer.name || 'Customer'}</strong>
              {customer.email ? ` (${customer.email})` : ''}
            </p>
          )}
        </div>

        <Link to="/book" className="btn btn-primary btn-lg">
          <PackagePlus size={19} />
          Book New Parcel
        </Link>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card kpi-highlight">
          <div>
            <div className="kpi-label">Total Parcels</div>
            <div className="kpi-value">{totalCount}</div>
          </div>
          <span className="kpi-icon-box" aria-hidden="true">
            <Package size={24} />
          </span>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Booked</div>
            <div className="kpi-value">{bookedCount}</div>
          </div>
          <span className="kpi-icon-box" aria-hidden="true">
            <Clock size={24} />
          </span>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">In Transit</div>
            <div className="kpi-value">{inTransitCount}</div>
          </div>
          <span className="kpi-icon-box amber" aria-hidden="true">
            <Truck size={24} />
          </span>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Delivered</div>
            <div className="kpi-value">{deliveredCount}</div>
          </div>
          <span className="kpi-icon-box green" aria-hidden="true">
            <CheckCircle2 size={24} />
          </span>
        </div>
      </div>

      <div className="toolbar-card">
        <div className="input-wrap search-box">
          <Search size={19} className="input-icon" />
          <input
            type="search"
            className="input-control with-icon"
            placeholder="Search by tracking ID or destination city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search parcels"
          />
        </div>

        <div className="toolbar-right">
          {!loading && !error && (
            <span className="results-count">
              Showing {filteredParcels.length} of {parcels.length} shipments
            </span>
          )}
          <div className="filter-select-wrap">
            <label htmlFor="parcel-status-filter">Status</label>
            <select
              id="parcel-status-filter"
              className="input-control"
              style={{ width: 'auto', minWidth: '195px' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {actionError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{actionError}</span>
        </div>
      )}

      {loading && (
        <div className="parcel-grid" aria-busy="true" aria-label="Loading parcels">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="skeleton-card">
              <div className="skeleton-line lg" />
              <div className="skeleton-line sm" />
              <div className="skeleton-box" />
              <div className="skeleton-line" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="state-panel" role="alert">
          <span className="state-icon-circle" style={{ background: '#fef2f2', color: '#dc2626' }}>
            <AlertCircle size={28} />
          </span>
          <h2>{error}</h2>
          <button type="button" className="btn btn-outline" onClick={() => fetchParcels()}>
            <RefreshCw size={17} />
            Retry
          </button>
        </div>
      )}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="state-panel">
          <span className="state-icon-circle">
            <Package size={28} />
          </span>
          <h2>
            {parcels.length === 0 ? 'No parcels booked yet' : 'No matching shipments found'}
          </h2>
          <p className="muted">
            {parcels.length === 0
              ? 'Create your first SwiftParcel shipment to start tracking deliveries.'
              : 'Try clearing your search term or selecting "All" in the status filter.'}
          </p>
          {parcels.length === 0 && (
            <Link to="/book" className="btn btn-primary">
              <PackagePlus size={18} />
              Book a Parcel
            </Link>
          )}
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
