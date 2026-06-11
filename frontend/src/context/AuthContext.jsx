import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch((err) => {
        console.warn('[AuthContext] /auth/me failed:', err.message, err.response?.status);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('accessToken', data.accessToken);
    setUser(data.user);
    return data.user;
  };

  const signup = async (email, password) => {
    const { data } = await api.post('/auth/signup', { email, password });
    localStorage.setItem('accessToken', data.accessToken);
    const { data: meData } = await api.get('/auth/me');
    setUser(meData.user);
    return meData.user;
  };

  const logout = async () => {
    await api.post('/auth/logout').catch(() => {});
    localStorage.removeItem('accessToken');
    setUser(null);
  };

  const loginWithGoogle   = () => { window.location.href = 'https://localhost:5000/auth/google'; };
  const loginWithGithub   = () => { window.location.href = 'https://localhost:5000/auth/github'; };
  const loginWithKeycloak = () => { window.location.href = 'https://localhost:5000/auth/keycloak'; };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, loginWithGoogle, loginWithGithub, loginWithKeycloak }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
