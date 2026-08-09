import React, { createContext, useState, useEffect, useContext } from 'react';
import { loginHR, getMeHR } from '../api/auth.api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [hr, setHr] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Validate session on app initialization
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      const savedHr = localStorage.getItem('hr');

      if (token && savedHr) {
        try {
          setHr(JSON.parse(savedHr));
          // Refresh user context from verification endpoint
          const res = await getMeHR();
          if (res.success) {
            setHr(res.data);
            localStorage.setItem('hr', JSON.stringify(res.data));
          }
        } catch (err) {
          console.error("Session verification failed", err);
          logout();
        }
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const res = await loginHR(email, password);
      if (res.success && res.token && res.data) {
        localStorage.setItem('token', res.token);
        localStorage.setItem('hr', JSON.stringify(res.data));
        setHr(res.data);
        return res.data;
      }
      throw new Error(res.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('hr');
    setHr(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ hr, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
};
export default AuthContext;
