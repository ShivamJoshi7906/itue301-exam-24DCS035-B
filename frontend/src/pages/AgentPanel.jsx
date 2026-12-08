import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Loader2,
  Package,
  ShieldCheck,
  Truck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  advanceDemoParcelStatus,
  getDemoHubs,
  isDemoToken,
  toggleDemoHub,
} from '../demo/demoData';

const PIPELINE_STEPS = [
  { key: 'booked', label: 'Booked', desc: 'Shipment registered at origin hub' },
  { key: 'in-transit', label: 'In Transit', desc: 'Dispatched along regional line-haul' },
  { key: 'out-for-delivery', label: 'Out for Delivery', desc: 'Assigned to local courier partner' },
  { key: 'delivered', label: 'Delivered', desc: 'Signed & completed at destination' },
];

function AgentPanel() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [togglingHubId, setTogglingHubId] = useState('');

  const inDemoSession = isDemoToken(token);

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
      loadHubs();
    }
    return () => {
      active = false;
    };
  }, [role, inDemoSession]);

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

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

  const totalHubs = hubs.length;
  const operationalHubs = hubs.filter((h) => h.isOperational).length;
  const offlineHubs = totalHubs - operationalHubs;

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
            Advance active parcels through the delivery pipeline and control regional hub
            availability.
          </p>
        </div>
      </div>

      <div className="agent-kpi-grid">
        <div className="kpi-card kpi-highlight">
          <div>
            <div className="kpi-label">Registered Hubs</div>
            <div className="kpi-value">{totalHubs}</div>
          </div>
          <span className="kpi-icon-box" aria-hidden="true">
            <Building2 size={24} />
          </span>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Operational Hubs</div>
            <div className="kpi-value">{operationalHubs}</div>
          </div>
          <span className="kpi-icon-box green" aria-hidden="true">
            <Wifi size={24} />
          </span>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Inactive Hubs</div>
            <div className="kpi-value">{offlineHubs}</div>
          </div>
          <span className="kpi-icon-box amber" aria-hidden="true">
            <WifiOff size={24} />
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

      <div className="agent-grid">
        <div className="stack-form">
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.45rem' }}>
              <Truck size={22} color="#2563eb" />
              <h2>Update Parcel Status</h2>
            </div>
            <p className="muted" style={{ marginBottom: '1.4rem' }}>
              Enter a parcel ID and advance it to the next sequential delivery stage.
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
                {inDemoSession && (
                  <span className="supporting-text">
                    Demo sample IDs: <code>SP-DEMO-1042</code> (booked),{' '}
                    <code>SP-DEMO-1039</code> (in-transit), <code>SP-DEMO-1034</code>{' '}
                    (out-for-delivery).
                  </span>
                )}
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
                    <div style={{ fontWeight: 700, fontSize: '17px', color: '#0f172a' }}>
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
                    <div style={{ fontWeight: 700, fontSize: '17px', color: '#0f172a' }}>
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
