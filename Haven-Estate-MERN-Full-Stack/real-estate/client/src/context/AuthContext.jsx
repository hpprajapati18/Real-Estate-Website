import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('haven_token')));

  const clearSession = useCallback(() => {
    localStorage.removeItem('haven_token');
    setUser(null);
    setLoading(false);
  }, []);

  const fetchMe = useCallback(async () => {
    if (!localStorage.getItem('haven_token')) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      clearSession();
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    fetchMe();
    window.addEventListener('haven-auth-expired', clearSession);
    return () => window.removeEventListener('haven-auth-expired', clearSession);
  }, [clearSession, fetchMe]);

  const completeAuth = ({ token, user: nextUser }) => {
    localStorage.setItem('haven_token', token);
    setUser(nextUser);
  };

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    completeAuth(data);
    return data.user;
  };

  const register = async (details) => {
    const { data } = await api.post('/auth/register', details);
    completeAuth(data);
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      clearSession();
    }
  };

  const updateProfile = async (details) => {
    const { data } = await api.patch('/auth/profile', details);
    setUser(data.user);
    return data.user;
  };

  const favoriteIds = useMemo(
    () => (user?.favorites || []).map((item) => (typeof item === 'string' ? item : item._id)),
    [user]
  );

  const toggleFavorite = async (propertyId) => {
    if (!user) throw new Error('Please log in to save properties');
    const isSaved = favoriteIds.includes(propertyId);
    if (isSaved) await api.delete(`/favorites/${propertyId}`);
    else await api.post(`/favorites/${propertyId}`);

    setUser((current) => ({
      ...current,
      favorites: isSaved
        ? current.favorites.filter((item) => (typeof item === 'string' ? item : item._id) !== propertyId)
        : [...(current.favorites || []), propertyId],
    }));
    return !isSaved;
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    favoriteIds,
    login,
    register,
    logout,
    updateProfile,
    toggleFavorite,
    refreshUser: fetchMe,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
