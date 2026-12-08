import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (token) {
    return (
      <section className="card auth-card">
        <h1>Welcome to SwiftParcel</h1>
        <p className="muted">
          You are currently signed in as <strong>{role}</strong>.
        </p>
        <div className="form-actions">
          <button type="button" className="btn btn-primary" onClick={() => navigate('/my-parcels')}>
            Go to My Parcels
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/book')}>
            Book a Parcel
          </button>
        </div>
      </section>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (mode === 'register') {
        await apiRequest('/api/v1/auth/register', {
          method: 'POST',
          body: { name, email, password, phone },
        });
        setSuccessMsg('Registration successful. Please sign in with your credentials.');
        setMode('login');
        setPassword('');
      } else {
        const data = await apiRequest('/api/v1/auth/login', {
          method: 'POST',
          body: { email, password },
        });
        const customer = data.customer || data.user || { email };
        const userRole = data.role || customer.role || 'customer';
        login({ customer, token: data.token, role: userRole });
        navigate(userRole === 'agent' ? '/agent' : '/my-parcels');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card auth-card">
      <h1>{mode === 'login' ? 'Sign In to SwiftParcel' : 'Create Customer Account'}</h1>
      <p className="muted">
        {mode === 'login'
          ? 'Book and track your regional courier shipments in real time.'
          : 'Register a SwiftParcel customer account to start booking parcels.'}
      </p>

      <div className="mode-tabs" role="tablist">
        <button
          type="button"
          className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
          onClick={() => {
            setMode('login');
            setError('');
            setSuccessMsg('');
          }}
        >
          Login
        </button>
        <button
          type="button"
          className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
          onClick={() => {
            setMode('register');
            setError('');
            setSuccessMsg('');
          }}
        >
          Register
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <form onSubmit={handleSubmit} className="stack-form">
        {mode === 'register' && (
          <label className="field">
            <span>Full Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Patel"
              required
            />
          </label>
        )}

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="aarav@example.com"
            required
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            minLength={6}
          />
        </label>

        {mode === 'register' && (
          <label className="field">
            <span>Phone</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
            />
          </label>
        )}

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
        </button>
      </form>
    </section>
  );
}

export default LoginPage;
