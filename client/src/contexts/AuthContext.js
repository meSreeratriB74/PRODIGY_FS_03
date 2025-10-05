import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
export const AuthContext = createContext();

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export function AuthProvider({ children }){
  const [user, setUser] = useState(()=> {
    const raw = localStorage.getItem('auth');
    return raw ? JSON.parse(raw).user : null;
  });
  const [token, setToken] = useState(()=> {
    const raw = localStorage.getItem('auth');
    return raw ? JSON.parse(raw).token : null;
  });

  useEffect(()=> {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('auth', JSON.stringify({ token, user }));
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('auth');
    }
  }, [token, user]);

  const login = async (email, password) => {
    const res = await axios.post(`${API}/api/auth/login`, { email, password });
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const register = async (name, email, password) => {
    const res = await axios.post(`${API}/api/auth/register`, { name, email, password });
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const logout = () => { setToken(null); setUser(null); };

  return <AuthContext.Provider value={{ user, token, login, register, logout }}>
    {children}
  </AuthContext.Provider>
}
