import { createContext, useContext, useState, useCallback } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

function readUser() {
  try { return JSON.parse(localStorage.getItem('rn_user')); } catch { return null; }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);

  const save = useCallback((data) => {
    localStorage.setItem('rn_token', data.token);
    localStorage.setItem('rn_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }, []);

  const login = useCallback(async (role, email, password) => {
    const { data } = await api.post(`/auth/${role}/login`, { email, password });
    return save(data);
  }, [save]);

  const register = useCallback(async (payload) => {
    const { data } = await api.post('/auth/customer/register', payload);
    return save(data);
  }, [save]);

  const loginWithGoogle = useCallback(async (role, credential) => {
    const { data } = await api.post('/auth/google', { role, credential });
    return save(data);
  }, [save]);

  const updateUser = useCallback((patch) => {
    setUser((u) => {
      const next = { ...u, ...patch };
      localStorage.setItem('rn_user', JSON.stringify(next));
      return next;
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('rn_token');
    localStorage.removeItem('rn_user');
    setUser(null);
  }, []);

  return <AuthContext.Provider value={{ user, login, register, loginWithGoogle, updateUser, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
