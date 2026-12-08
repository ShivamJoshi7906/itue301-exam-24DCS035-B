import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Copy,
  Loader2,
  MapPin,
  PackagePlus,
  Scale,
  Truck,
  Zap,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { createDemoParcel, getDemoHubs, isDemoToken } from '../demo/demoData';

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
  const [bookedResult, setBookedResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const inDemoSession = isDemoToken(token);

  useEffect(() => {
    let active = true;

    async function fetchHubs() {
      setHubsLoading(true);
      try {
        const list = inDemoSession
          ? getDemoHubs()
          : await apiRequest('/api/v1/hubs').then((data) =>
              Array.isArray(data) ? data : data.hubs || []
            );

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
  }, [inDemoSession]);

  // Derived directly during render from controlled form state (never stored in useState)
  const parsedWeight = Number.parseFloat(weightKg);
  const validWeight = Number.isFinite(parsedWeight) && parsedWeight > 0 ? parsedWeight : 0;
  const basePlusWeight = validWeight > 0 ? 50 + 20 * validWeight : 0;
  const estimatedCharge =
    validWeight > 0
      ? Math.round(basePlusWeight * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  const selectedHub = hubs.find((h) => h._id === originHubId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedResult(null);
    setCopied(false);
    setSubmitting(true);

    try {
      let created;
      if (inDemoSession) {
        created = createDemoParcel({
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: Number(weightKg),
          serviceType,
        });
      } else {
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
        created = data.parcel || data;
      }

      setBookedResult({
        trackingId: created.trackingId,
        charge: created.charge,
      });
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Unable to book parcel. Please verify your shipment details.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyTracking = async () => {
    if (!bookedResult?.trackingId || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(bookedResult.trackingId);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="page-section">
      <div className="page-header-bar">
        <div className="page-title-wrap">
          <span className="page-eyebrow">
            <PackagePlus size={16} />
            Create Shipment {inDemoSession ? '· DEMO MODE' : ''}
          </span>
          <h1>Book a Parcel</h1>
          <p className="muted">
            Select an operational dispatch hub, destination city, and service tier to generate a
            tracking ID.
          </p>
        </div>
        <Link to="/my-parcels" className="btn btn-outline">
          View My Parcels
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{error}</span>
        </div>
      )}

      {bookedResult && (
        <div className="booking-success-card" role="status">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <CheckCircle2 size={26} color="#15803d" />
            <div>
              <div style={{ fontWeight: 700, color: '#14532d', fontSize: '17px' }}>
                Shipment booked and queued for dispatch
              </div>
              <div className="supporting-text" style={{ color: '#166534' }}>
                Confirmed server charge: <strong>₹{bookedResult.charge}</strong>
              </div>
            </div>
            <span className="tracking-code-pill">{bookedResult.trackingId}</span>
          </div>
          <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleCopyTracking}>
              <Copy size={16} />
              {copied ? 'Copied' : 'Copy ID'}
            </button>
            <Link to="/my-parcels" className="btn btn-primary btn-sm">
              Track Shipment
            </Link>
          </div>
        </div>
      )}

      <div className="booking-grid">
        <div className="card">
          <h2 style={{ marginBottom: '1.35rem' }}>Shipment Configuration</h2>
          <form onSubmit={handleSubmit} className="stack-form">
            <label className="field">
              <span className="field-label">Origin Hub</span>
              <div className="input-wrap">
                <Building2 size={19} className="input-icon" />
                <select
                  className="input-control with-icon"
                  value={originHubId}
                  onChange={(e) => setOriginHubId(e.target.value)}
                  disabled={hubsLoading || hubs.length === 0}
                  required
                >
                  {hubsLoading && <option value="">Loading operational hubs...</option>}
                  {!hubsLoading && hubs.length === 0 && <option value="">No hubs available</option>}
                  {hubs.map((hub) => (
                    <option key={hub._id} value={hub._id}>
                      {hub.name} — {hub.city} ({hub.pincode}){hub.isOperational ? '' : ' [Inactive]'}
                    </option>
                  ))}
                </select>
              </div>
              {selectedHub && !selectedHub.isOperational && (
                <span className="supporting-text" style={{ color: '#b91c1c', fontWeight: 600 }}>
                  This hub is currently inactive and cannot accept new bookings.
                </span>
              )}
            </label>

            <div className="two-col">
              <label className="field">
                <span className="field-label">Destination City</span>
                <div className="input-wrap">
                  <MapPin size={19} className="input-icon" />
                  <input
                    type="text"
                    className="input-control with-icon"
                    value={destinationCity}
                    onChange={(e) => setDestinationCity(e.target.value)}
                    placeholder="e.g. Ahmedabad"
                    required
                  />
                </div>
              </label>

              <label className="field">
                <span className="field-label">Weight (kg)</span>
                <div className="input-wrap">
                  <Scale size={19} className="input-icon" />
                  <input
                    type="number"
                    className="input-control with-icon"
                    min="0.1"
                    max="30"
                    step="0.1"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    required
                  />
                </div>
              </label>
            </div>

            <div className="field">
              <span className="field-label">Service Type</span>
              <div className="service-toggle-grid">
                <button
                  type="button"
                  className={`service-option-card ${
                    serviceType === 'standard' ? 'selected-standard' : ''
                  }`}
                  onClick={() => setServiceType('standard')}
                >
                  <span className="service-option-title">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                      <Truck size={19} />
                      Standard
                    </span>
                    <span style={{ fontSize: '14.5px', color: '#2563eb' }}>1.0x Rate</span>
                  </span>
                  <span className="service-option-desc">
                    Economical regional transit across SwiftParcel hubs.
                  </span>
                </button>

                <button
                  type="button"
                  className={`service-option-card ${
                    serviceType === 'express' ? 'selected-express' : ''
                  }`}
                  onClick={() => setServiceType('express')}
                >
                  <span className="service-option-title">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                      <Zap size={19} color="#d97706" />
                      Express
                    </span>
                    <span className="express-tag">1.5x Priority</span>
                  </span>
                  <span className="service-option-desc">
                    Priority line-haul dispatch and expedited hub sorting.
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={submitting || hubsLoading}
            >
              {submitting && <Loader2 size={19} className="spin" />}
              {submitting ? 'Confirming Booking...' : 'Confirm & Book Parcel'}
            </button>
          </form>
        </div>

        <aside
          className={`estimate-summary-card ${serviceType === 'express' ? 'is-express' : ''}`}
          aria-live="polite"
        >
          <div className="estimate-header">
            <span className="estimate-title">Fare Summary</span>
            {serviceType === 'express' ? (
              <span className="express-tag">
                <Zap size={14} />
                EXPRESS
              </span>
            ) : (
              <span
                style={{
                  fontSize: '13.5px',
                  fontWeight: 700,
                  background: 'rgba(255,255,255,0.16)',
                  padding: '0.3rem 0.8rem',
                  borderRadius: '8px',
                }}
              >
                STANDARD
              </span>
            )}
          </div>

          <div className="estimate-rows">
            <div className="estimate-row">
              <span>Base Handling Fee</span>
              <strong>₹50</strong>
            </div>
            <div className="estimate-row">
              <span>Weight Charge ({validWeight || 0} kg × ₹20)</span>
              <strong>₹{Math.round(validWeight * 20)}</strong>
            </div>
            <div className="estimate-row">
              <span>Service Multiplier</span>
              <strong>{serviceType === 'express' ? '1.5× (Express)' : '1.0× (Standard)'}</strong>
            </div>
          </div>

          <div className="estimate-total-box">
            <span className="estimate-total-label">Live Fare Calculation</span>
            <span className="estimate-total-amount">Estimated charge: ₹{estimatedCharge}</span>
          </div>

          <div style={{ fontSize: '15px', color: 'rgba(226, 232, 240, 0.92)', lineHeight: 1.55 }}>
            Final charge is verified on the server upon booking confirmation. Allowed parcel weight
            is 0.1 kg – 30 kg.
          </div>
        </aside>
      </div>
    </section>
  );
}

export default BookParcelPage;
