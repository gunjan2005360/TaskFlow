import React, { createContext, useState, useEffect, useContext } from 'react';
import apiClient from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null); // { message, type: 'success' | 'error' }

  // Custom alert trigger
  const triggerAlert = (message, type = 'success') => {
    setAlert({ message, type });
    setTimeout(() => {
      setAlert(null);
    }, 4000);
  };

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('access_token');
      const savedUserStr = localStorage.getItem('user');
      
      if (token && savedUserStr) {
        try {
          setUser(JSON.parse(savedUserStr));
        } catch (e) {
          logout();
        }
      }
      setLoading(false);
    };

    initializeAuth();

    // Force logout event handler
    const handleForceLogout = () => {
      logout();
      triggerAlert('Session expired. Please log in again.', 'error');
    };
    window.addEventListener('auth-logout', handleForceLogout);
    
    return () => {
      window.removeEventListener('auth-logout', handleForceLogout);
    };
  }, []);

  const login = async (email, password) => {
    try {
      const response = await apiClient.post('/auth/login', { email, password });
      
      if (response.data?.success && response.data?.data) {
        const { access_token, refresh_token, user: userData } = response.data.data;
        
        localStorage.setItem('access_token', access_token);
        localStorage.setItem('refresh_token', refresh_token);
        localStorage.setItem('user', JSON.stringify(userData));
        
        setUser(userData);
        triggerAlert('Welcome back! Login successful.', 'success');
        return { success: true };
      }
      return { success: false, error: response.data?.message || 'Login failed' };
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid credentials or connection error';
      triggerAlert(msg, 'error');
      return { success: false, error: msg };
    }
  };

  const register = async (email, password, fullName, role = 'user') => {
    try {
      const response = await apiClient.post('/auth/register', {
        email,
        password,
        full_name: fullName,
        role,
      });
      
      if (response.data?.success) {
        triggerAlert('Account registered successfully! You can now log in.', 'success');
        return { success: true };
      }
      return { success: false, error: response.data?.message || 'Registration failed' };
    } catch (err) {
      const msg = err.response?.data?.message || 'Email already exists or invalid data';
      triggerAlert(msg, 'error');
      return { success: false, error: msg };
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, alert, triggerAlert }}>
      {children}
      {alert && (
        <div className={`custom-alert custom-alert-${alert.type}`} id="global-alert">
          <div className="custom-alert-message">{alert.message}</div>
        </div>
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
