import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('sm_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('sm_token')));

  useEffect(() => {
    const token = localStorage.getItem('sm_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data.user);
        localStorage.setItem('sm_user', JSON.stringify(res.data.user));
      })
      .catch(() => {
        localStorage.removeItem('sm_token');
        localStorage.removeItem('sm_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('sm_token', res.data.token);
    localStorage.setItem('sm_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    localStorage.setItem('sm_token', res.data.token);
    localStorage.setItem('sm_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('sm_token');
    localStorage.removeItem('sm_user');
    setUser(null);
  };

  const refreshProfile = async () => {
    const res = await api.get('/auth/me');
    setUser(res.data.user);
    localStorage.setItem('sm_user', JSON.stringify(res.data.user));
    return res.data.user;
  };

  const toggleWishlist = async (productId) => {
    if (!user) return false;
    const res = await api.post(`/auth/wishlist/${productId}`);
    const updated = { ...user, wishlist: res.data.wishlist };
    setUser(updated);
    localStorage.setItem('sm_user', JSON.stringify(updated));
    return res.data.added;
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refreshProfile, toggleWishlist }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
