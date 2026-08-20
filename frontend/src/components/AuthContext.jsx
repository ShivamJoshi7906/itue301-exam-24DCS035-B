import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('medcare_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = (role, name) => {
    const userData = { role, name, email: `${role.toLowerCase()}@medcare.com` };
    setUser(userData);
    localStorage.setItem('medcare_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('medcare_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
