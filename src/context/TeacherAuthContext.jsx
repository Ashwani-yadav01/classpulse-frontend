import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getTeacherToken,
  setTeacherToken as persistTeacherToken,
  getTeacherMasterKey,
  setTeacherMasterKey as persistTeacherMasterKey,
  getCurrentTeacherSessionId,
  setCurrentTeacherSessionId as persistCurrentSessionId,
  clearTeacherSession,
  getAuthToken,
} from '../services/authStorage';
import { sessionService } from '../services/sessionService';
import { wsService } from '../services/websocketService';

const TeacherAuthContext = createContext(null);

export const TeacherAuthProvider = ({ children }) => {
  const [teacherToken, setTeacherTokenState] = useState(getTeacherToken());
  const [teacherMasterKey, setTeacherMasterKeyState] = useState(getTeacherMasterKey());
  const [currentSessionId, setCurrentSessionIdState] = useState(getCurrentTeacherSessionId());
  const [currentSession, setCurrentSession] = useState(null);
  const [recentSessions, setRecentSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const setTeacherToken = (token, sessionId = null) => {
    setTeacherTokenState(token);
    persistTeacherToken(token, true, sessionId);
  };

  const setTeacherMasterKey = (key) => {
    setTeacherMasterKeyState(key);
    persistTeacherMasterKey(key, true);
  };

  const setCurrentSessionId = (id) => {
    setCurrentSessionIdState(id);
    persistCurrentSessionId(id);
  };

  // Load sessions from the last 24 hours
  const loadRecentSessions = useCallback(async () => {
    const authToken = getAuthToken();
    if (!authToken && !teacherMasterKey) return [];

    try {
      const list = await sessionService.getRecentSessions({ teacherKey: teacherMasterKey });
      setRecentSessions(list || []);
      return list;
    } catch (err) {
      console.warn('Failed to load recent teacher sessions:', err);
      return [];
    }
  }, [teacherMasterKey]);

  useEffect(() => {
    loadRecentSessions();
  }, [loadRecentSessions]);

  const loadSession = useCallback(async (sessionId, tokenOverride = null) => {
    const token = tokenOverride || teacherToken || getTeacherToken(sessionId);
    if (!sessionId) return null;

    setLoading(true);
    setError(null);
    try {
      const data = await sessionService.getSession(sessionId, {
        teacherToken: token,
        teacherKey: teacherMasterKey,
      });
      setCurrentSession(data);
      setCurrentSessionId(data.id);
      if (token && !teacherToken) {
        setTeacherTokenState(token);
      }
      return data;
    } catch (err) {
      setError(err.message || 'Failed to load session');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [teacherToken, teacherMasterKey]);

  const createSession = async (payload) => {
    setLoading(true);
    setError(null);
    try {
      const data = await sessionService.createSession(payload, teacherMasterKey);
      setCurrentSession(data);
      setCurrentSessionId(data.id);
      if (data.teacherToken) {
        setTeacherToken(data.teacherToken, data.id);
      }
      // Refresh 24-hour sessions list
      loadRecentSessions();
      return data;
    } catch (err) {
      setError(err.message || 'Failed to create session');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const closeSession = async (sessionId) => {
    const targetId = sessionId || currentSessionId;
    if (!targetId) return;

    setLoading(true);
    try {
      const closed = await sessionService.closeSession(targetId, {
        teacherToken: getTeacherToken(targetId) || teacherToken,
        teacherKey: teacherMasterKey,
      });
      setCurrentSession(closed);
      loadRecentSessions();
      return closed;
    } catch (err) {
      setError(err.message || 'Failed to close session');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteSession = async (sessionId) => {
    const targetId = sessionId || currentSessionId;
    if (!targetId) return;

    setLoading(true);
    setError(null);
    try {
      await sessionService.deleteSession(targetId, {
        teacherToken: getTeacherToken(targetId) || teacherToken,
        teacherKey: teacherMasterKey,
      });
      setRecentSessions((prev) => prev.filter((s) => s.id !== targetId));
      if (currentSessionId === targetId) {
        setCurrentSessionIdState('');
        persistCurrentSessionId('');
        setCurrentSession(null);
      }
      persistTeacherToken('', true, targetId);
    } catch (err) {
      setError(err.message || 'Failed to delete session');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    clearTeacherSession();
    setTeacherTokenState('');
    setCurrentSessionIdState('');
    setCurrentSession(null);
    setRecentSessions([]);
    wsService.disconnect();
  };

  // Connect websocket if we have valid teacher credentials and current session
  useEffect(() => {
    const authToken = getAuthToken();
    if (currentSessionId && (teacherToken || teacherMasterKey || authToken)) {
      wsService.connect({
        authToken,
        teacherToken,
        teacherKey: teacherMasterKey,
      });
    }
  }, [currentSessionId, teacherToken, teacherMasterKey]);

  return (
    <TeacherAuthContext.Provider
      value={{
        teacherToken,
        teacherMasterKey,
        currentSessionId,
        currentSession,
        recentSessions,
        loading,
        error,
        setTeacherToken,
        setTeacherMasterKey,
        setCurrentSessionId,
        loadSession,
        loadRecentSessions,
        createSession,
        closeSession,
        deleteSession,
        logout,
      }}
    >
      {children}
    </TeacherAuthContext.Provider>
  );
};

export const useTeacherAuth = () => {
  const context = useContext(TeacherAuthContext);
  if (!context) {
    throw new Error('useTeacherAuth must be used within a TeacherAuthProvider');
  }
  return context;
};
