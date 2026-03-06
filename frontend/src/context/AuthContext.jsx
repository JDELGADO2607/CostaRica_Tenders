import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('tender_token'));
  const [empresa, setEmpresa] = useState(() => localStorage.getItem('tender_empresa') || '');

  const login = async (mail, password) => {
    const { data } = await api.post('/empresa/login', { mail, password });
    localStorage.setItem('tender_token', data.token);
    localStorage.setItem('tender_empresa', data.empresa.name);
    setToken(data.token);
    setEmpresa(data.empresa.name);
    return data;
  };

  const register = async (name, mail, password) => {
    const { data } = await api.post('/empresa/register', { name, mail, password });
    return data;
  };

  const logout = async () => {
    try {
      await api.post('/empresa/logout');
    } finally {
      localStorage.removeItem('tender_token');
      localStorage.removeItem('tender_empresa');
      setToken(null);
      setEmpresa('');
    }
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider value={{ token, empresa, isAuthenticated, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
