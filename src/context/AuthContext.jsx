import { createContext, useContext, useState, useEffect } from 'react';
import { apiMe } from '../api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('ros_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    apiMe(token)
      .then(u => setUser(u))
      .catch(() => { localStorage.removeItem('ros_token'); setToken(null); })
      .finally(() => setLoading(false));
  }, [token]);

  const login = (tokenStr, userData) => {
    localStorage.setItem('ros_token', tokenStr);
    setToken(tokenStr);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('ros_token');
    setToken(null);
    setUser(null);
  };

  const isMod = user?.role === 'moderator' || user?.role === 'auctioneer';
  const isCaptain = user?.role === 'captain';

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, isMod, isCaptain }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
