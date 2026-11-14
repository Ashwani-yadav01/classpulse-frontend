import { apiClient, normalizeError } from './api';

export const sessionService = {
  /**
   * Create a new classroom session.
   * @param {{ title: string, durationHours?: number }} payload
   * @param {string} [teacherKey]
   */
  async createSession(payload, teacherKey) {
    try {
      const headers = {};
      if (teacherKey) {
        headers['X-Teacher-Key'] = teacherKey;
      }
      const response = await apiClient.post('/sessions', payload, { headers });
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Get sessions opened/created in the last 24 hours for teacher.
   * @param {{ teacherKey?: string }} [auth]
   */
  async getRecentSessions({ teacherKey } = {}) {
    try {
      const headers = {};
      if (teacherKey) headers['X-Teacher-Key'] = teacherKey;
      const response = await apiClient.get('/sessions', { headers });
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Get session details for teacher.
   * @param {string} sessionId
   * @param {{ teacherToken?: string, teacherKey?: string }} auth
   */
  async getSession(sessionId, { teacherToken, teacherKey } = {}) {
    try {
      const headers = {};
      if (teacherToken) headers['X-Teacher-Token'] = teacherToken;
      if (teacherKey) headers['X-Teacher-Key'] = teacherKey;
      const response = await apiClient.get(`/sessions/${sessionId}`, { headers });
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Close a session.
   * @param {string} sessionId
   * @param {{ teacherToken?: string, teacherKey?: string }} auth
   */
  async closeSession(sessionId, { teacherToken, teacherKey } = {}) {
    try {
      const headers = {};
      if (teacherToken) headers['X-Teacher-Token'] = teacherToken;
      if (teacherKey) headers['X-Teacher-Key'] = teacherKey;
      const response = await apiClient.post(`/sessions/${sessionId}/close`, {}, { headers });
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Delete a session.
   * @param {string} sessionId
   * @param {{ teacherToken?: string, teacherKey?: string }} auth
   */
  async deleteSession(sessionId, { teacherToken, teacherKey } = {}) {
    try {
      const headers = {};
      if (teacherToken) headers['X-Teacher-Token'] = teacherToken;
      if (teacherKey) headers['X-Teacher-Key'] = teacherKey;
      await apiClient.delete(`/sessions/${sessionId}`, { headers });
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Public info for students joining via code.
   * @param {string} joinCode
   */
  async getPublicSessionInfo(joinCode) {
    try {
      const response = await apiClient.get(`/sessions/code/${encodeURIComponent(joinCode)}`);
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Fetch QR Code as Blob and return an object URL.
   * @param {string} sessionId
   * @param {number} width
   * @param {number} height
   */
  async getSessionQrBlobUrl(sessionId, width = 300, height = 300) {
    try {
      const response = await apiClient.get(`/sessions/${sessionId}/qr`, {
        params: { width, height },
        responseType: 'blob',
      });
      return URL.createObjectURL(response.data);
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Reuse / duplicate an existing session and all its activities into a new active session.
   * @param {string} sessionId
   * @param {string} [title]
   * @param {{ teacherToken?: string, teacherKey?: string }} [auth]
   */
  async reuseSession(sessionId, title, { teacherToken, teacherKey } = {}) {
    try {
      const headers = {};
      if (teacherToken) headers['X-Teacher-Token'] = teacherToken;
      if (teacherKey) headers['X-Teacher-Key'] = teacherKey;
      const params = {};
      if (title) params.title = title;
      const response = await apiClient.post(`/sessions/${sessionId}/reuse`, {}, { headers, params });
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },
};
