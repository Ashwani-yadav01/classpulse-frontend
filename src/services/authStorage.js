/**
 * Storage utilities for account credentials, teacher tokens, and student session tokens.
 */

const AUTH_TOKEN_KEY = 'classpulse_auth_token';
const USER_PROFILE_KEY = 'classpulse_user_profile';
const TEACHER_TOKEN_KEY = 'classpulse_teacher_token';
const TEACHER_MASTER_KEY = 'classpulse_teacher_master_key';
const CURRENT_TEACHER_SESSION_ID = 'classpulse_current_teacher_session_id';
const DEFAULT_TEACHER_MASTER_KEY = import.meta.env.VITE_TEACHER_MASTER_KEY || '';

// User Account Storage
export const getAuthToken = () => {
  return localStorage.getItem(AUTH_TOKEN_KEY) || sessionStorage.getItem(AUTH_TOKEN_KEY) || '';
};

export const setAuthToken = (token, persist = true) => {
  if (token) {
    if (persist) {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    }
    sessionStorage.setItem(AUTH_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
  }
};

export const getUserProfile = () => {
  const raw = localStorage.getItem(USER_PROFILE_KEY) || sessionStorage.getItem(USER_PROFILE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
};

export const setUserProfile = (user, persist = true) => {
  if (user) {
    const serialized = JSON.stringify(user);
    if (persist) {
      localStorage.setItem(USER_PROFILE_KEY, serialized);
    }
    sessionStorage.setItem(USER_PROFILE_KEY, serialized);
  } else {
    localStorage.removeItem(USER_PROFILE_KEY);
    sessionStorage.removeItem(USER_PROFILE_KEY);
  }
};

export const clearAuth = () => {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  sessionStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(USER_PROFILE_KEY);
  sessionStorage.removeItem(USER_PROFILE_KEY);
};

// Teacher Storage
export const getTeacherToken = (sessionId = null) => {
  if (sessionId) {
    const sessionSpecific = sessionStorage.getItem(`classpulse_teacher_token_${sessionId}`) || localStorage.getItem(`classpulse_teacher_token_${sessionId}`);
    if (sessionSpecific) return sessionSpecific;
  }
  return sessionStorage.getItem(TEACHER_TOKEN_KEY) || localStorage.getItem(TEACHER_TOKEN_KEY) || '';
};

export const setTeacherToken = (token, persist = true, sessionId = null) => {
  if (token) {
    sessionStorage.setItem(TEACHER_TOKEN_KEY, token);
    if (persist) {
      localStorage.setItem(TEACHER_TOKEN_KEY, token);
    }
    if (sessionId) {
      sessionStorage.setItem(`classpulse_teacher_token_${sessionId}`, token);
      if (persist) {
        localStorage.setItem(`classpulse_teacher_token_${sessionId}`, token);
      }
    }
  } else {
    sessionStorage.removeItem(TEACHER_TOKEN_KEY);
    localStorage.removeItem(TEACHER_TOKEN_KEY);
    if (sessionId) {
      sessionStorage.removeItem(`classpulse_teacher_token_${sessionId}`);
      localStorage.removeItem(`classpulse_teacher_token_${sessionId}`);
    }
  }
};

export const getTeacherMasterKey = () => {
  return sessionStorage.getItem(TEACHER_MASTER_KEY) || localStorage.getItem(TEACHER_MASTER_KEY) || DEFAULT_TEACHER_MASTER_KEY;
};

export const setTeacherMasterKey = (key, persist = true) => {
  if (key) {
    sessionStorage.setItem(TEACHER_MASTER_KEY, key);
    if (persist) {
      localStorage.setItem(TEACHER_MASTER_KEY, key);
    }
  } else {
    sessionStorage.removeItem(TEACHER_MASTER_KEY);
    localStorage.removeItem(TEACHER_MASTER_KEY);
  }
};

export const getCurrentTeacherSessionId = () => {
  return sessionStorage.getItem(CURRENT_TEACHER_SESSION_ID) || '';
};

export const setCurrentTeacherSessionId = (sessionId) => {
  if (sessionId) {
    sessionStorage.setItem(CURRENT_TEACHER_SESSION_ID, sessionId);
  } else {
    sessionStorage.removeItem(CURRENT_TEACHER_SESSION_ID);
  }
};

export const clearTeacherSession = () => {
  sessionStorage.removeItem(TEACHER_TOKEN_KEY);
  localStorage.removeItem(TEACHER_TOKEN_KEY);
  sessionStorage.removeItem(CURRENT_TEACHER_SESSION_ID);
};

// Student / Participant Storage (Session-scoped)
const participantStorageKey = (sessionId) => `classpulse_participant_${sessionId}`;

export const getParticipantSessionData = (sessionId) => {
  if (!sessionId) return null;
  const raw = sessionStorage.getItem(participantStorageKey(sessionId))
    || localStorage.getItem(participantStorageKey(sessionId));
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to parse participant data', err);
    return null;
  }
};

export const setParticipantSessionData = (sessionId, data) => {
  if (!sessionId || !data) return;
  const serialized = JSON.stringify(data);
  sessionStorage.setItem(participantStorageKey(sessionId), serialized);
  localStorage.setItem(participantStorageKey(sessionId), serialized);
};

export const clearParticipantSessionData = (sessionId) => {
  if (!sessionId) return;
  sessionStorage.removeItem(participantStorageKey(sessionId));
  localStorage.removeItem(participantStorageKey(sessionId));
};
