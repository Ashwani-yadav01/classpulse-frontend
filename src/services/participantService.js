import { apiClient, normalizeError } from './api';

export const participantService = {
  /**
   * Join a classroom session.
   * @param {{ joinCode: string, displayName: string }} payload
   */
  async joinSession(payload) {
    try {
      const response = await apiClient.post('/sessions/join', payload);
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Check participant identity and session validity.
   * @param {string} participantToken
   */
  async getMe(participantToken) {
    try {
      const response = await apiClient.get('/participants/me', {
        headers: { 'X-Participant-Token': participantToken },
      });
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Leave the current session and remove this participant from its roster.
   * @param {string} participantToken
   */
  async leaveSession(participantToken) {
    try {
      await apiClient.delete('/participants/me', {
        headers: { 'X-Participant-Token': participantToken },
      });
      return true;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher: List all participants in a session.
   * @param {string} sessionId
   * @param {{ teacherToken?: string, teacherKey?: string }} auth
   */
  async getSessionParticipants(sessionId, { teacherToken, teacherKey } = {}) {
    try {
      const headers = {};
      if (teacherToken) headers['X-Teacher-Token'] = teacherToken;
      if (teacherKey) headers['X-Teacher-Key'] = teacherKey;
      const response = await apiClient.get(`/sessions/${sessionId}/participants`, { headers });
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher: Revoke a participant's access.
   * @param {string} sessionId
   * @param {string} participantId
   * @param {{ teacherToken?: string, teacherKey?: string }} auth
   */
  async revokeParticipant(sessionId, participantId, { teacherToken, teacherKey } = {}) {
    try {
      const headers = {};
      if (teacherToken) headers['X-Teacher-Token'] = teacherToken;
      if (teacherKey) headers['X-Teacher-Key'] = teacherKey;
      await apiClient.delete(`/sessions/${sessionId}/participants/${participantId}`, { headers });
      return true;
    } catch (error) {
      throw normalizeError(error);
    }
  },
};
