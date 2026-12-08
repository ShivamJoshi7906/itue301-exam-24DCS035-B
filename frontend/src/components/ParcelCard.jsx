import { MapPin, Package, Scale, Truck, XCircle, Zap } from 'lucide-react';

const STATUS_COLOR_MAP = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8' },
  'in-transit': { backgroundColor: '#ffedd5', color: '#c2410c' },
  'out-for-delivery': { backgroundColor: '#f3e8ff', color: '#7e22ce' },
  delivered: { backgroundColor: '#dcfce7', color: '#15803d' },
  cancelled: { backgroundColor: '#f1f5f9', color: '#475569' },
};

const PROGRESS_STEPS = [
  { key: 'booked', label: 'Booked' },
  { key: 'in-transit', label: 'In Transit' },
  { key: 'out-for-delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

const PROGRESS_INDEX = {
  booked: 1,
  'in-transit': 2,
  'out-for-delivery': 3,
  delivered: 4,
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;
  const isExpress = serviceType === 'express';
  const progressStep = PROGRESS_INDEX[status] || 0;

  return (
    <article className={`parcel-card ${isExpress ? 'express-card' : ''}`}>
      <div className="parcel-card-header">
        <div className="parcel-id-group">
          <span className="parcel-icon-badge" aria-hidden="true">
            <Package size={22} />
          </span>
          <div>
            <span className="parcel-tracking-label">Tracking ID</span>
            <h3 className="parcel-tracking-id">{trackingId}</h3>
          </div>
        </div>

        <div className="parcel-badges">
          {isExpress && (
            <span className="express-tag">
              <Zap size={14} strokeWidth={2.5} />
              EXPRESS
            </span>
          )}
          <span className="status-pill" style={badgeStyle}>
            {status}
          </span>
        </div>
      </div>

      <dl className="parcel-details">
        <div>
          <dt>
            <MapPin size={15} />
            Destination City
          </dt>
          <dd>{destinationCity}</dd>
        </div>
        <div>
          <dt>
            <Scale size={15} />
            Weight
          </dt>
          <dd>{weightKg} kg</dd>
        </div>
        <div>
          <dt>
            <Truck size={15} />
            Service Type
          </dt>
          <dd style={{ textTransform: 'capitalize' }}>{serviceType}</dd>
        </div>
        <div>
          <dt>Total Charge</dt>
          <dd className="parcel-price-value">₹{charge}</dd>
        </div>
      </dl>

      {status !== 'cancelled' && (
        <div className="parcel-progress-wrap" aria-label={`Shipment progress: ${status}`}>
          <div className="parcel-progress-track">
            {PROGRESS_STEPS.map((step, idx) => (
              <span
                key={step.key}
                className={`progress-step-bar ${
                  idx + 1 <= progressStep
                    ? status === 'delivered'
                      ? 'delivered'
                      : 'filled'
                    : ''
                }`}
              />
            ))}
          </div>
          <div className="parcel-progress-labels">
            {PROGRESS_STEPS.map((step, idx) => (
              <span key={step.key} className={idx + 1 <= progressStep ? 'done' : ''}>
                {step.label}
              </span>
            ))}
          </div>
        </div>
      )}

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn btn-danger-soft btn-sm"
            onClick={() => onCancel && onCancel(trackingId)}
          >
            <XCircle size={17} />
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}

export default ParcelCard;
