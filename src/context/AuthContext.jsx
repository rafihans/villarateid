import React, { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('spk_villa_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('spk_villa_token'));

  async function login(username, password) {
    const res = await api.post('/auth/login', { username, password });
    setToken(res.data.token);
    setUser(res.data.user);
    localStorage.setItem('spk_villa_token', res.data.token);
    localStorage.setItem('spk_villa_user', JSON.stringify(res.data.user));
    return res.data.user;
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem('spk_villa_token');
    localStorage.removeItem('spk_villa_user');
  }

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
