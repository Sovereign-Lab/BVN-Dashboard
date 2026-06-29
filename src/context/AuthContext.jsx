import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import authService from '../services/authservices';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentUserLoading, setCurrentUserLoading] = useState(Boolean(localStorage.getItem('token')));

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('token');

    if (!token) {
      setCurrentUser(null);
      setCurrentUserLoading(false);
      return null;
    }

    setCurrentUserLoading(true);

    try {
      const user = await authService.userDetails();
      setCurrentUser(user || null);
      return user || null;
    } catch (error) {
      console.error('Unable to load current user', error);
      setCurrentUser(null);
      return null;
    } finally {
      setCurrentUserLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = useCallback(() => {
    authService.logout();
    setCurrentUser(null);
    setCurrentUserLoading(false);
  }, []);

  const value = useMemo(() => ({
    currentUser,
    currentUserLoading,
    refreshUser,
    logout,
  }), [currentUser, currentUserLoading, refreshUser, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};
