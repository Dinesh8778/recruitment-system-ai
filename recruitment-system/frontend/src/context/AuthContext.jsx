import React, { createContext, useState, useEffect, useContext } from 'react';
import { 
  loginHR, 
  getMeHR, 
  registerHR, 
  loginCandidate, 
  registerCandidate, 
  getMeCandidate 
} from '../api/auth.api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null); // 'HR' or 'CANDIDATE'
  const [isLoading, setIsLoading] = useState(true);

  // Validate session on app initialization
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');
      const savedRole = localStorage.getItem('role');

      if (token && savedUser && savedRole) {
        try {
          setUser(JSON.parse(savedUser));
          setRole(savedRole);

          // Refresh user context from verification endpoint
          if (savedRole === 'HR') {
            const res = await getMeHR();
            if (res.success) {
              setUser(res.data);
              localStorage.setItem('user', JSON.stringify(res.data));
            }
          } else if (savedRole === 'CANDIDATE') {
            const res = await getMeCandidate();
            if (res.success) {
              setUser(res.data);
              localStorage.setItem('user', JSON.stringify(res.data));
            }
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

  const handleLoginHR = async (email, password) => {
    setIsLoading(true);
    try {
      const res = await loginHR(email, password);
      if (res.success && res.token && res.data) {
        localStorage.setItem('token', res.token);
        localStorage.setItem('role', 'HR');
        localStorage.setItem('user', JSON.stringify(res.data));
        setUser(res.data);
        setRole('HR');
        return res.data;
      }
      throw new Error(res.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterHR = async (name, email, password) => {
    setIsLoading(true);
    try {
      const res = await registerHR(name, email, password);
      if (res.success) {
        return res.data;
      }
      throw new Error(res.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginCandidate = async (email, password) => {
    setIsLoading(true);
    try {
      const res = await loginCandidate(email, password);
      if (res.success && res.token && res.data) {
        localStorage.setItem('token', res.token);
        localStorage.setItem('role', 'CANDIDATE');
        localStorage.setItem('user', JSON.stringify(res.data));
        setUser(res.data);
        setRole('CANDIDATE');
        return res.data;
      }
      throw new Error(res.error || res.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterCandidate = async (name, email, password) => {
    setIsLoading(true);
    try {
      const res = await registerCandidate(name, email, password);
      if (res.success) {
        return res.data;
      }
      throw new Error(res.error || res.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('user');
    localStorage.removeItem('hr'); // cleanup legacy entries if any
    setUser(null);
    setRole(null);
    window.location.href = '/login';
  };

  // Provide state mapping to support existing code expecting "hr"
  return (
    <AuthContext.Provider value={{ 
      user, 
      role, 
      hr: role === 'HR' ? user : null, 
      candidate: role === 'CANDIDATE' ? user : null,
      login: handleLoginHR, // alias for backwards compatibility
      loginHR: handleLoginHR,
      registerHR: handleRegisterHR,
      loginCandidate: handleLoginCandidate,
      registerCandidate: handleRegisterCandidate,
      logout, 
      isLoading 
    }}>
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
