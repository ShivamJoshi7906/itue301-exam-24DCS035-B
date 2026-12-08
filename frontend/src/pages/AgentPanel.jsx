import { useCallback, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Loader2,
  Package,
  RefreshCw,
  ShieldCheck,
  Truck,
  Wifi,
  Zap,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  advanceDemoParcelStatus,
  getDemoHubs,
  getDemoParcels,
  isDemoToken,
  toggleDemoHub,
} from '../demo/demoData';

const STATUS_COLOR_MAP = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8' },
  'in-transit': { backgroundColor: '#ffedd5', color: '#c2410c' },
  'out-for-delivery': { backgroundColor: '#f3e8ff', color: '#7e22ce' },
  delivered: { backgroundColor: '#dcfce7', color: '#15803d' },
  cancelled: { backgroundColor: '#f1f5f9', color: '#475569' },
};

const NEXT_STATUS_META = {
  booked: { next: 'in-transit', label: 'Mark In Transit' },
  'in-transit': { next: 'out-for-delivery', label: 'Out for Delivery' },
  'out-for-delivery': { next: 'delivered', label: 'Mark Delivered' },
};

const PIPELINE_STEPS = [
  { key: 'booked', label: 'Booked', desc: 'Shipment registered at origin hub' },
  { key: 'in-transit', label: 'In Transit', desc: 'Dispatched along regional line-haul' },
  { key: 'out-for-delivery', label: 'Out for Delivery', desc: 'Assigned to local courier partner' },
  { key: 'delivered', label: 'Delivered', desc: 'Signed & completed at destination' },
];

function formatDate(dateValue) {
  if (!dateValue) return '—';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function AgentPanel() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [parcelsLoading, setParcelsLoading] = useState(true);
  const [parcelsError, setParcelsError] = useState('');
  const [updatingParcelId, setUpdatingParcelId] = useState('');

  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [togglingHubId, setTogglingHubId] = useState('');

  const inDemoSession = isDemoToken(token);

  const fetchParcels = useCallback(
    async (isMountedCheck = () => true) => {
      setParcelsLoading(true);
      setParcelsError('');
      try {
        const list = inDemoSession
          ? getDemoParcels()
          : await apiRequest('/api/v1/parcels', { token }).then((data) =>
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
        setParcelsError(err.message || 'Unable to load parcels. Please try again.');
      } finally {
        if (isMountedCheck()) {
          setParcelsLoading(false);
        }
      }
    },
    [inDemoSession, token, logout, navigate]
  );

  useEffect(() => {
    let active = true;

    async function loadHubs() {
      setHubsLoading(true);
      try {
        const list = inDemoSession
          ? getDemoHubs()
          : await apiRequest('/api/v1/hubs').then((data) =>
              Array.isArray(data) ? data : data.hubs || []
            );
        if (active) setHubs(list);
      } catch {
        // Hub list is supplementary in AgentPanel
      } finally {
        if (active) setHubsLoading(false);
      }
    }

    if (role === 'agent') {
      fetchParcels(() => active);
      loadHubs();
    }
    return () => {
      active = false;
    };
  }, [role, inDemoSession, fetchParcels]);

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  const handleQuickStatusAdvance = async (targetParcelId, targetStatus) => {
    setMessage('');
    setError('');
    setUpdatingParcelId(targetParcelId);

    try {
      let updated;
      if (inDemoSession) {
        updated = advanceDemoParcelStatus(targetParcelId, targetStatus);
      } else {
        const data = await apiRequest(`/api/v1/parcels/${targetParcelId}/status`, {
          method: 'PATCH',
          token,
          body: { status: targetStatus },
        });
        updated = data.parcel || data;
      }

      setMessage(`Parcel ${updated.trackingId || targetParcelId} updated to "${updated.status}".`);
      await fetchParcels();
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Unable to update parcel status.');
    } finally {
      setUpdatingParcelId('');
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setUpdating(true);

    try {
      let updated;
      if (inDemoSession) {
        updated = advanceDemoParcelStatus(parcelId.trim(), nextStatus);
      } else {
        const data = await apiRequest(`/api/v1/parcels/${parcelId.trim()}/status`, {
          method: 'PATCH',
          token,
          body: { status: nextStatus },
        });
        updated = data.parcel || data;
      }

      setMessage(`Parcel ${updated.trackingId || parcelId} updated to "${updated.status}".`);
      setParcelId('');
      await fetchParcels();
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

  const handleToggleHub = async (hubId) => {
    setTogglingHubId(hubId);
    setError('');
    try {
      const updatedHub = inDemoSession
        ? toggleDemoHub(hubId)
        : await apiRequest(`/api/v1/hubs/${hubId}`, {
            method: 'PATCH',
            token,
          }).then((data) => data.hub || data);

      setHubs((prev) =>
        prev.map((h) => (h._id === hubId ? { ...h, ...updatedHub } : h))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Failed to update hub operational status.');
    } finally {
      setTogglingHubId('');
    }
  };

  const totalParcels = parcels.length;
  const activeParcels = parcels.filter(
    (p) => p.status === 'booked' || p.status === 'in-transit' || p.status === 'out-for-delivery'
  ).length;
  const operationalHubs = hubs.filter((h) => h.isOperational).length;

  return (
    <section className="page-section">
      <div className="page-header-bar">
        <div className="page-title-wrap">
          <span className="page-eyebrow">
            <ShieldCheck size={16} />
            Logistics Operations Console {inDemoSession ? '· DEMO MODE' : ''}
          </span>
          <h1>Agent Panel</h1>
          <p className="muted">
            Monitor incoming customer shipments, advance delivery statuses, and manage regional
            hubs.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline"
          onClick={() => fetchParcels()}
          disabled={parcelsLoading}
        >
          <RefreshCw size={17} className={parcelsLoading ? 'spin' : ''} />
          {parcelsLoading ? 'Refreshing...' : 'Refresh Parcels'}
        </button>
      </div>

      <div className="agent-kpi-grid">
        <div className="kpi-card kpi-highlight">
          <div>
            <div className="kpi-label">Total Parcels</div>
            <div className="kpi-value">{totalParcels}</div>
          </div>
          <span className="kpi-icon-box" aria-hidden="true">
            <Package size={24} />
          </span>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Active Shipments</div>
            <div className="kpi-value">{activeParcels}</div>
          </div>
          <span className="kpi-icon-box amber" aria-hidden="true">
            <Truck size={24} />
          </span>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Operational Hubs</div>
            <div className="kpi-value">
              {operationalHubs} / {hubs.length}
            </div>
          </div>
          <span className="kpi-icon-box green" aria-hidden="true">
            <Wifi size={24} />
          </span>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{error}</span>
        </div>
      )}

      {message && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{message}</span>
        </div>
      )}

      {/* Parcel Management Section */}
      <div className="card">
        <div className="table-header-bar">
          <div>
            <h2>Parcel Management</h2>
            <p className="muted" style={{ marginTop: '0.25rem' }}>
              All customer bookings sorted newest first. Advance eligible parcels to their next
              delivery milestone.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => fetchParcels()}
            disabled={parcelsLoading}
          >
            <RefreshCw size={15} className={parcelsLoading ? 'spin' : ''} />
            Refresh
          </button>
        </div>

        {parcelsLoading && (
          <div className="state-panel" aria-busy="true">
            <Loader2 size={28} className="spin" color="#2563eb" />
            <p className="muted">Loading customer parcels...</p>
          </div>
        )}

        {!parcelsLoading && parcelsError && (
          <div className="state-panel" role="alert">
            <AlertCircle size={28} color="#dc2626" />
            <h3>{parcelsError}</h3>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fetchParcels()}>
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        )}

        {!parcelsLoading && !parcelsError && parcels.length === 0 && (
          <div className="state-panel">
            <Package size={28} color="#2563eb" />
            <h3>No parcels in the system yet</h3>
            <p className="muted">
              New customer bookings will appear here immediately after confirmation.
            </p>
          </div>
        )}

        {!parcelsLoading && !parcelsError && parcels.length > 0 && (
          <div className="table-scroll-wrap">
            <table className="parcel-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Customer</th>
                  <th>Route</th>
                  <th>Weight</th>
                  <th>Service</th>
                  <th>Charge</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>
              <tbody>
                {parcels.map((parcel) => {
                  const badgeStyle = STATUS_COLOR_MAP[parcel.status] || STATUS_COLOR_MAP.cancelled;
                  const nextAction = NEXT_STATUS_META[parcel.status];
                  const isUpdatingRow = updatingParcelId === parcel._id;

                  return (
                    <tr key={parcel._id || parcel.trackingId}>
                      <td>
                        <strong>{parcel.trackingId}</strong>
                        <span className="table-subtext">{formatDate(parcel.createdAt)}</span>
                      </td>
                      <td>
                        <strong>{parcel.customerId?.name || 'Customer'}</strong>
                        <span className="table-subtext">{parcel.customerId?.email || '—'}</span>
                      </td>
                      <td>
                        <strong>{parcel.destinationCity}</strong>
                        <span className="table-subtext">
                          From {parcel.originHubId?.name || parcel.originHubId?.city || 'Hub'}
                        </span>
                      </td>
                      <td>{parcel.weightKg} kg</td>
                      <td>
                        {parcel.serviceType === 'express' ? (
                          <span className="express-tag">
                            <Zap size={12} />
                            EXPRESS
                          </span>
                        ) : (
                          <span style={{ textTransform: 'capitalize' }}>{parcel.serviceType}</span>
                        )}
                      </td>
                      <td>
                        <strong>₹{parcel.charge}</strong>
                      </td>
                      <td>
                        <span className="status-pill" style={badgeStyle}>
                          {parcel.status}
                        </span>
                      </td>
                      <td>
                        {nextAction ? (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={isUpdatingRow}
                            onClick={() =>
                              handleQuickStatusAdvance(parcel._id, nextAction.next)
                            }
                          >
                            {isUpdatingRow ? (
                              <Loader2 size={14} className="spin" />
                            ) : (
                              <ArrowRight size={14} />
                            )}
                            {isUpdatingRow ? 'Updating...' : nextAction.label}
                          </button>
                        ) : (
                          <span className="table-subtext" style={{ textTransform: 'capitalize' }}>
                            {parcel.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="agent-grid">
        <div className="stack-form">
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.45rem' }}>
              <Truck size={22} color="#2563eb" />
              <h2>Manual Parcel Status Update</h2>
            </div>
            <p className="muted" style={{ marginBottom: '1.4rem' }}>
              Alternatively enter a parcel MongoDB ID and select the next sequential stage.
            </p>

            <form onSubmit={handleStatusUpdate} className="stack-form">
              <label className="field">
                <span className="field-label">Parcel ID</span>
                <div className="input-wrap">
                  <Package size={19} className="input-icon" />
                  <input
                    type="text"
                    className="input-control with-icon"
                    value={parcelId}
                    onChange={(e) => setParcelId(e.target.value)}
                    placeholder={
                      inDemoSession
                        ? 'e.g. SP-DEMO-1042 or demo-parcel-1'
                        : 'Enter MongoDB Parcel _id'
                    }
                    required
                  />
                </div>
              </label>

              <label className="field">
                <span className="field-label">Target Status</span>
                <select
                  className="input-control"
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                >
                  <option value="in-transit">in-transit</option>
                  <option value="out-for-delivery">out-for-delivery</option>
                  <option value="delivered">delivered</option>
                </select>
              </label>

              <button type="submit" className="btn btn-primary btn-lg" disabled={updating}>
                {updating ? <Loader2 size={19} className="spin" /> : <ArrowRight size={19} />}
                {updating ? 'Updating Status...' : 'Advance Parcel Status'}
              </button>
            </form>
          </div>

          <div className="card">
            <h2>Forward-Only Delivery Pipeline</h2>
            <p className="muted" style={{ marginTop: '0.35rem' }}>
              Backward or skipped transitions are blocked by server validation rules.
            </p>
            <div className="pipeline-steps">
              {PIPELINE_STEPS.map((step, idx) => (
                <div key={step.key} className="pipeline-step">
                  <span className="pipeline-num">{idx + 1}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '16px', color: '#0f172a' }}>
                      {step.label}
                    </div>
                    <div className="supporting-text">{step.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.35rem' }}>
            <Building2 size={22} color="#2563eb" />
            <h2>Regional Hubs Directory</h2>
          </div>
          <p className="muted">
            Toggle hub availability to control bookings and invalidate the backend cache.
          </p>

          {hubsLoading ? (
            <p className="muted" style={{ marginTop: '1rem' }}>
              Loading regional hubs...
            </p>
          ) : hubs.length === 0 ? (
            <p className="muted" style={{ marginTop: '1rem' }}>
              No hubs loaded yet. Connect the backend API to manage hubs.
            </p>
          ) : (
            <div className="hub-list">
              {hubs.map((hub) => (
                <div key={hub._id} className="hub-row">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div style={{ fontWeight: 700, fontSize: '16px', color: '#0f172a' }}>
                      {hub.name}
                    </div>
                    <div className="supporting-text">
                      {hub.city} · Pincode {hub.pincode}
                    </div>
                    <div>
                      <span
                        className={`hub-status-pill ${hub.isOperational ? 'online' : 'offline'}`}
                      >
                        {hub.isOperational ? 'Operational' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${hub.isOperational ? 'btn-outline' : 'btn-navy'}`}
                    disabled={togglingHubId === hub._id}
                    onClick={() => handleToggleHub(hub._id)}
                  >
                    {togglingHubId === hub._id
                      ? 'Updating...'
                      : hub.isOperational
                        ? 'Disable Hub'
                        : 'Enable Hub'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default AgentPanel;
