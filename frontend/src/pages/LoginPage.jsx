import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  FlaskConical,
  Loader2,
  Lock,
  Mail,
  PackageCheck,
  Phone,
  ShieldCheck,
  Truck,
  User,
  Zap,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { DEMO_TOKENS, DEMO_USERS, IS_DEMO_MODE } from '../demo/demoData';

function LoginPage() {
  const { token, role, customer, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleDemoCustomerLogin = () => {
    if (!IS_DEMO_MODE) return;
    login({
      customer: DEMO_USERS.customer,
      token: DEMO_TOKENS.customer,
      role: 'customer',
    });
    navigate('/my-parcels');
  };

  const handleDemoAgentLogin = () => {
    if (!IS_DEMO_MODE) return;
    login({
      customer: DEMO_USERS.agent,
      token: DEMO_TOKENS.agent,
      role: 'agent',
    });
    navigate('/agent');
  };

  if (token) {
    return (
      <section className="card auth-logged-in-card">
        <div className="page-eyebrow">
          <ShieldCheck size={17} />
          Active Session
        </div>
        <h1>Welcome back, {customer?.name || 'Customer'}</h1>
        <p className="muted">
          You are signed in as <strong>{role}</strong>. Jump straight into your shipments or create
          a new courier booking.
        </p>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate(role === 'agent' ? '/agent' : '/my-parcels')}
          >
            {role === 'agent' ? 'Open Agent Panel' : 'Go to My Parcels'}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/book')}>
            Book a Parcel
          </button>
        </div>
      </section>
    );
  }

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    if (mode === 'register' && !name.trim()) {
      setError('Please enter your full name to create an account.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        await apiRequest('/api/v1/auth/register', {
          method: 'POST',
          body: {
            name: name.trim(),
            email: email.trim(),
            password,
            phone: phone.trim(),
          },
        });
        setSuccessMsg('Account created successfully. Sign in with your credentials below.');
        setMode('login');
        setPassword('');
      } else {
        const data = await apiRequest('/api/v1/auth/login', {
          method: 'POST',
          body: { email: email.trim(), password },
        });
        const loggedCustomer = data.customer || data.user || { email: email.trim() };
        const userRole = data.role || loggedCustomer.role || 'customer';
        login({ customer: loggedCustomer, token: data.token, role: userRole });
        navigate(userRole === 'agent' ? '/agent' : '/my-parcels');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-split-shell">
      <div className="auth-form-pane">
        <div>
          <div className="auth-brand-row">
            <span className="brand-mark" aria-hidden="true">
              <Truck size={22} strokeWidth={2.2} />
            </span>
            <span className="page-eyebrow">SwiftParcel Enterprise</span>
          </div>
          <h1 style={{ marginTop: '0.85rem' }}>
            {mode === 'login' ? 'Sign in to SwiftParcel' : 'Create your account'}
          </h1>
          <p className="muted" style={{ marginTop: '0.45rem' }}>
            {mode === 'login'
              ? 'Manage regional bookings, track live deliveries, and dispatch shipments.'
              : 'Register a SwiftParcel customer account to start booking shipments.'}
          </p>
        </div>

        <div className="mode-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => switchMode('register')}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="alert alert-success" role="status">
            <CheckCircle2 size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="stack-form" noValidate>
          {mode === 'register' && (
            <label className="field">
              <span className="field-label">Full Name</span>
              <div className="input-wrap">
                <User size={19} className="input-icon" />
                <input
                  type="text"
                  className="input-control with-icon"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Patel"
                  required
                />
              </div>
            </label>
          )}

          <label className="field">
            <span className="field-label">Email Address</span>
            <div className="input-wrap">
              <Mail size={19} className="input-icon" />
              <input
                type="email"
                className="input-control with-icon"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                autoComplete="email"
                required
              />
            </div>
          </label>

          <label className="field">
            <span className="field-label">Password</span>
            <div className="input-wrap">
              <Lock size={19} className="input-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                className="input-control with-icon with-action"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                minLength={6}
                required
              />
              <button
                type="button"
                className="input-action-btn"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </label>

          {mode === 'register' && (
            <label className="field">
              <span className="field-label">Phone Number</span>
              <div className="input-wrap">
                <Phone size={19} className="input-icon" />
                <input
                  type="tel"
                  className="input-control with-icon"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                />
              </div>
            </label>
          )}

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading && <Loader2 size={19} className="spin" />}
            {loading
              ? mode === 'login'
                ? 'Signing in...'
                : 'Creating account...'
              : mode === 'login'
                ? 'Sign In to SwiftParcel'
                : 'Create Customer Account'}
          </button>
        </form>

        {IS_DEMO_MODE && (
          <div className="demo-preview-box">
            <div className="demo-preview-title">
              <FlaskConical size={18} />
              <span>Development Demo Preview</span>
            </div>
            <p className="supporting-text" style={{ margin: 0, color: '#78350f' }}>
              Explore the dashboard and agent console using isolated sample data.
            </p>
            <div className="demo-preview-actions">
              <button
                type="button"
                className="btn btn-amber-outline"
                onClick={handleDemoCustomerLogin}
              >
                Explore Demo Dashboard
              </button>
              <button type="button" className="btn btn-navy" onClick={handleDemoAgentLogin}>
                Explore Demo Agent Panel
              </button>
            </div>
          </div>
        )}
      </div>

      <aside className="auth-hero-pane" aria-label="SwiftParcel Platform Highlights">
        <div>
          <span className="auth-hero-badge">
            <Zap size={16} />
            Regional Express Network
          </span>
          <h2 className="auth-hero-title">
            Precision Courier Dispatch, Built for Modern Logistics.
          </h2>
          <p className="auth-hero-copy">
            Book shipments across operational hubs, calculate transparent fares in real time, and
            track every delivery milestone from origin hub to doorstep.
          </p>
        </div>

        <div className="hero-telemetry-card" aria-hidden="true">
          <div className="hero-telemetry-top">
            <span>Live Dispatch Telemetry</span>
            <span className="hero-live-pill">In Transit</span>
          </div>
          <div className="hero-route-line">
            <span>Vadodara Hub</span>
            <span className="hero-route-dots" />
            <span>Ahmedabad</span>
          </div>
          <div className="hero-metrics-row">
            <div>
              <div className="hero-metric-val">2.0 kg</div>
              <div className="hero-metric-lbl">Express Priority</div>
            </div>
            <div>
              <div className="hero-metric-val">₹135</div>
              <div className="hero-metric-lbl">Verified Fare</div>
            </div>
            <div>
              <div className="hero-metric-val">99.4%</div>
              <div className="hero-metric-lbl">On-Time Hub SLA</div>
            </div>
          </div>
        </div>

        <div className="hero-feature-list">
          <div className="hero-feature-item">
            <PackageCheck size={20} />
            <span>Instant tracking IDs &amp; asynchronous dispatch notifications</span>
          </div>
          <div className="hero-feature-item">
            <ShieldCheck size={20} />
            <span>Role-based access for customers and delivery operations agents</span>
          </div>
          <div className="hero-feature-item">
            <Truck size={20} />
            <span>High-speed cached hub directory with live operational status</span>
          </div>
        </div>
      </aside>
    </section>
  );
}

export default LoginPage;
