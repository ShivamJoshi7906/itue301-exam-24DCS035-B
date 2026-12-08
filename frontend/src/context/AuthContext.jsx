import { createContext, useContext, useState } from 'react';
import { DEMO_TOKENS, IS_DEMO_MODE } from '../demo/demoData';

const STORAGE_KEY = 'swiftparcel_auth';

function isKnownDemoToken(token) {
  return token === DEMO_TOKENS.customer || token === DEMO_TOKENS.agent;
}

function loadInitialAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { customer: null, token: null, role: null };
    }
    const parsed = JSON.parse(raw);
    const token = parsed.token || null;

    // Never accept a stored demo token when VITE_DEMO_MODE is false or unset
    if (!IS_DEMO_MODE && isKnownDemoToken(token)) {
      localStorage.removeItem(STORAGE_KEY);
      return { customer: null, token: null, role: null };
    }

    return {
      customer: parsed.customer || null,
      token,
      role: parsed.role || parsed.customer?.role || null,
    };
  } catch {
    return { customer: null, token: null, role: null };
  }
}

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadInitialAuth);

  const login = ({ customer, token, role }) => {
    if (!IS_DEMO_MODE && isKnownDemoToken(token)) {
      return;
    }

    const nextAuth = {
      customer: customer || null,
      token: token || null,
      role: role || customer?.role || null,
    };
    setAuth(nextAuth);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
    } catch {
      // Ignore storage quota errors
    }
  };

  const logout = () => {
    const cleared = { customer: null, token: null, role: null };
    setAuth(cleared);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <AuthContext.Provider
      value={{
        customer: auth.customer,
        token: auth.token,
        role: auth.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
