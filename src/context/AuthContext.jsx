import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { getAuthToken, getUserProfile } from '../services/authStorage';
import { wsService } from '../services/websocketService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(getAuthToken());
  const [user, setUser] = useState(getUserProfile());
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Validate or refresh user session on load
  const refreshUser = useCallback(async () => {
    const currentToken = getAuthToken();
    if (!currentToken) {
      setUser(null);
      setToken('');
      setLoading(false);
      return;
    }

    try {
      const me = await authService.getMe();
      setUser(me);
      setToken(currentToken);
    } catch (err) {
      console.warn('Session expired or invalid token:', err);
      authService.logout();
      setUser(null);
      setToken('');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await authService.login({ email, password });
      setToken(res.token);
      setUser(res.user);
      // Connect WebSocket with new credentials
      wsService.connect({ authToken: res.token });
      return res.user;
    } catch (err) {
      setAuthError(err.message || 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async ({ email, password, fullName, role }) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await authService.register({ email, password, fullName, role });
      setToken(res.token);
      setUser(res.user);
      // Connect WebSocket with new credentials
      wsService.connect({ authToken: res.token });
      return res.user;
    } catch (err) {
      setAuthError(err.message || 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setToken('');
    wsService.disconnect();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isTeacher: user?.role === 'TEACHER',
        isStudent: user?.role === 'STUDENT',
        loading,
        authError,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
