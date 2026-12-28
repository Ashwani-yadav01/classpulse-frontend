import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getParticipantSessionData,
  setParticipantSessionData,
  clearParticipantSessionData,
} from '../services/authStorage';
import { participantService } from '../services/participantService';
import { wsService } from '../services/websocketService';

const StudentAuthContext = createContext(null);

export const StudentAuthProvider = ({ children }) => {
  const [currentSessionId, setCurrentSessionId] = useState('');
  const [participantToken, setParticipantToken] = useState('');
  const [participantId, setParticipantId] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [sessionPublicInfo, setSessionPublicInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const initForSession = useCallback(async (sessionId) => {
    if (!sessionId) return false;
    setCurrentSessionId(sessionId);

    // Look for stored participant data for this session
    const stored = getParticipantSessionData(sessionId);
    if (stored && stored.participantToken) {
      setParticipantToken(stored.participantToken);
      setParticipantId(stored.participantId);
      setDisplayName(stored.displayName);

      // Verify token with backend
      try {
        const me = await participantService.getMe(stored.participantToken);
        setDisplayName(me.displayName);
        // Connect WebSocket scoped to participant token
        wsService.connect({ participantToken: stored.participantToken, authToken: '' });
        return true;
      } catch (err) {
        console.warn('Participant session token expired or invalid:', err);
        clearParticipantSessionData(sessionId);
        setParticipantToken('');
        setParticipantId('');
        return false;
      }
    }
    return false;
  }, []);

  const joinSession = async (joinCode, studentName) => {
    setLoading(true);
    setError(null);
    try {
      const response = await participantService.joinSession({
        joinCode: joinCode.trim().toUpperCase(),
        displayName: studentName.trim(),
      });

      const { participantId: pId, sessionId: sId, displayName: name, participantToken: token } = response;
      setCurrentSessionId(sId);
      setParticipantId(pId);
      setDisplayName(name);
      setParticipantToken(token);

      setParticipantSessionData(sId, {
        participantId: pId,
        sessionId: sId,
        displayName: name,
        participantToken: token,
      });

      // Connect WebSocket scoped to participant token
      wsService.connect({ participantToken: token, authToken: '' });
      return response;
    } catch (err) {
      setError(err.message || 'Failed to join session');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const leaveSession = async () => {
    if (participantToken) {
      await participantService.leaveSession(participantToken);
    }
    if (currentSessionId) {
      clearParticipantSessionData(currentSessionId);
    }
    setCurrentSessionId('');
    setParticipantToken('');
    setParticipantId('');
    setDisplayName('');
    setSessionPublicInfo(null);
    wsService.disconnect();
  };

  return (
    <StudentAuthContext.Provider
      value={{
        currentSessionId,
        participantToken,
        participantId,
        displayName,
        sessionPublicInfo,
        setSessionPublicInfo,
        loading,
        error,
        initForSession,
        joinSession,
        leaveSession,
      }}
    >
      {children}
    </StudentAuthContext.Provider>
  );
};

export const useStudentAuth = () => {
  const context = useContext(StudentAuthContext);
  if (!context) {
    throw new Error('useStudentAuth must be used within a StudentAuthProvider');
  }
  return context;
};
