import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import { authedClient, extractErrorMessage } from '../utils/api';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

/**
 * Decode the JWT payload (middle segment, base64url) and return its `exp` in
 * seconds — used to avoid keeping expired tokens in localStorage. We never
 * use this for authorization, just for client-side cleanup.
 */
function readTokenExp(token) {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const padded = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = JSON.parse(atob(padded));
    return typeof json.exp === 'number' ? json.exp : null;
  } catch {
    return null;
  }
}

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    const stored = localStorage.getItem('token');
    const exp = readTokenExp(stored);
    if (exp && Date.now() / 1000 > exp) {
      localStorage.removeItem('token');
      return null;
    }
    return stored;
  });
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const client = useMemo(() => authedClient(token), [token]);

  // Whenever the token changes (incl. initial mount), try to load the user.
  useEffect(() => {
    let cancelled = false;

    const loadUser = async () => {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      try {
        const res = await client.get('/api/auth');
        if (!cancelled) setUser(res.data);
      } catch (err) {
        // Token is invalid/expired — clean up.
        console.error('Auth load error', err);
        if (!cancelled) {
          setUser(null);
          setToken(null);
          localStorage.removeItem('token');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadUser();
    return () => {
      cancelled = true;
    };
  }, [token, client]);

  const login = useCallback(async (email, password) => {
    try {
      const res = await axios.post('/api/auth', { email, password });
      const newToken = res.data.token;
      localStorage.setItem('token', newToken);
      setToken(newToken);
      // The /api/auth fetch in the useEffect above will populate `user`.
    } catch (err) {
      throw new Error(extractErrorMessage(err, 'Login failed'));
    }
  }, []);

  const register = useCallback(async (name, email, password) => {
    try {
      const res = await axios.post('/api/users', { name, email, password });
      const newToken = res.data.token;
      localStorage.setItem('token', newToken);
      setToken(newToken);
    } catch (err) {
      throw new Error(extractErrorMessage(err, 'Registration failed'));
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  }, []);

  const value = useMemo(
    () => ({ token, user, login, register, logout, loading, client }),
    [token, user, login, register, logout, loading, client]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
