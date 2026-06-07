import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

// Axios instance with interceptors
const api = axios.create({ baseURL: API });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('accessify_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('accessify_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export { api };

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState({});

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('accessify_token');
    if (!token) { setLoading(false); return; }
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
      setSettings(res.data.user.currentSettings || {});
    } catch {
      localStorage.removeItem('accessify_token');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUser(); }, [loadUser]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('accessify_token', res.data.token);
    setUser(res.data.user);
    setSettings(res.data.user.currentSettings || {});
    return res.data;
  };

  const register = async (name, email, password, disabilityTypes) => {
    const res = await api.post('/auth/register', { name, email, password, disabilityTypes });
    localStorage.setItem('accessify_token', res.data.token);
    setUser(res.data.user);
    setSettings(res.data.user.currentSettings || {});
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('accessify_token');
    setUser(null);
    setSettings({});
    toast.success('Logged out successfully');
  };

  const updateSettings = async (newSettings) => {
    const merged = { ...settings, ...newSettings };
    setSettings(merged);
    try {
      await api.put('/profile/settings', { settings: merged });
      setUser(prev => ({ ...prev, currentSettings: merged }));
    } catch (err) {
      toast.error('Failed to save settings');
    }
    return merged;
  };

  const applyPreset = async (presetSettings) => {
    await updateSettings(presetSettings);
    toast.success('Preset applied!');
  };

  return (
    <AuthContext.Provider value={{
      user, loading, settings,
      login, register, logout,
      updateSettings, applyPreset,
      setUser, setSettings,
      isAuthenticated: !!user
    }}>
      {children}
    </AuthContext.Provider>
  );
};
