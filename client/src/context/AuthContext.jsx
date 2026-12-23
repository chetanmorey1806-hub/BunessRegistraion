import { createContext, useContext, useState, useCallback } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

function readUser() {
  try { return JSON.parse(localStorage.getItem('rn_user')); } catch { return null; }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);

  const login = useCallback(async (role, email, password) => {
    const { data } = await api.post(`/auth/${role}/login`, { email, password });
    localStorage.setItem('rn_token', data.token);
    localStorage.setItem('rn_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('rn_token');
    localStorage.removeItem('rn_user');
    setUser(null);
  }, []);

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
