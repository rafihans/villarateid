import React, { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const UserAuthContext = createContext(null);

export function UserAuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('spk_user_data');
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('spk_user_token'));

  function simpanSesi(data) {
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('spk_user_token', data.token);
    localStorage.setItem('spk_user_data', JSON.stringify(data.user));
  }

  async function login(identifier, password) {
    const res = await api.post('/user/login', { identifier, password });
    simpanSesi(res.data);
    return res.data.user;
  }

  async function register(nama, username, email, password) {
    const res = await api.post('/user/register', { nama, username, email, password });
    simpanSesi(res.data);
    return res.data.user;
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem('spk_user_token');
    localStorage.removeItem('spk_user_data');
  }

  return (
    <UserAuthContext.Provider value={{ user, token, isLoggedIn: !!token, login, register, logout }}>
      {children}
    </UserAuthContext.Provider>
  );
}

export function useUserAuth() {
  return useContext(UserAuthContext);
}