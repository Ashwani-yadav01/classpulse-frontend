import { apiClient, normalizeError } from './api';

export const activityService = {
  /**
   * Teacher: Create an activity in a session.
   * @param {string} sessionId
   * @param {{ type: string, title: string, configJson?: string, options?: Array }} payload
   * @param {{ teacherToken?: string, teacherKey?: string }} auth
   */
  async createActivity(sessionId, payload, { teacherToken, teacherKey } = {}) {
    try {
      const headers = {};
      if (teacherToken) headers['X-Teacher-Token'] = teacherToken;
      if (teacherKey) headers['X-Teacher-Key'] = teacherKey;
      const response = await apiClient.post(`/sessions/${sessionId}/activities`, payload, { headers });
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher: List all activities for a session.
   * @param {string} sessionId
   * @param {{ teacherToken?: string, teacherKey?: string }} auth
   */
  async getActivities(sessionId, { teacherToken, teacherKey } = {}) {
    try {
      const headers = {};
      if (teacherToken) headers['X-Teacher-Token'] = teacherToken;
      if (teacherKey) headers['X-Teacher-Key'] = teacherKey;
      const response = await apiClient.get(`/sessions/${sessionId}/activities`, { headers });
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher: Get an activity by ID.
   * @param {string} sessionId
   * @param {string} activityId
   * @param {{ teacherToken?: string, teacherKey?: string }} auth
   */
  async getActivity(sessionId, activityId, { teacherToken, teacherKey } = {}) {
    try {
      const headers = {};
      if (teacherToken) headers['X-Teacher-Token'] = teacherToken;
      if (teacherKey) headers['X-Teacher-Key'] = teacherKey;
      const response = await apiClient.get(`/sessions/${sessionId}/activities/${activityId}`, { headers });
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Student: Get current active activity for a session.
   * Returns null if 204 No Content.
   * @param {string} sessionId
   * @param {string} participantToken
   */
  async getActiveActivity(sessionId, participantToken) {
    try {
      const response = await apiClient.get(`/sessions/${sessionId}/activities/active`, {
        headers: { 'X-Participant-Token': participantToken },
      });
      if (response.status === 204 || !response.data) {
        return null;
      }
      return response.data;
    } catch (error) {
      if (error.response && error.response.status === 204) {
        return null;
      }
      throw normalizeError(error);
    }
  },

  /**
   * Teacher: Activate an activity.
   * @param {string} sessionId
   * @param {string} activityId
   * @param {{ teacherToken?: string, teacherKey?: string }} auth
   */
  async activateActivity(sessionId, activityId, { teacherToken, teacherKey } = {}) {
    try {
      const headers = {};
      if (teacherToken) headers['X-Teacher-Token'] = teacherToken;
      if (teacherKey) headers['X-Teacher-Key'] = teacherKey;
      const response = await apiClient.post(`/sessions/${sessionId}/activities/${activityId}/activate`, {}, { headers });
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher: Close an activity.
   * @param {string} sessionId
   * @param {string} activityId
   * @param {{ teacherToken?: string, teacherKey?: string }} auth
   */
  async closeActivity(sessionId, activityId, { teacherToken, teacherKey } = {}) {
    try {
      const headers = {};
      if (teacherToken) headers['X-Teacher-Token'] = teacherToken;
      if (teacherKey) headers['X-Teacher-Key'] = teacherKey;
      const response = await apiClient.post(`/sessions/${sessionId}/activities/${activityId}/close`, {}, { headers });
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher: Delete an activity.
   * @param {string} sessionId
   * @param {string} activityId
   * @param {{ teacherToken?: string, teacherKey?: string }} auth
   */
  async deleteActivity(sessionId, activityId, { teacherToken, teacherKey } = {}) {
    try {
      const headers = {};
      if (teacherToken) headers['X-Teacher-Token'] = teacherToken;
      if (teacherKey) headers['X-Teacher-Key'] = teacherKey;
      await apiClient.delete(`/sessions/${sessionId}/activities/${activityId}`, { headers });
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher: Launch the next queued unlaunched activity.
   * @param {string} sessionId
   * @param {{ teacherToken?: string, teacherKey?: string }} auth
   */
  async launchNextActivity(sessionId, { teacherToken, teacherKey } = {}) {
    try {
      const headers = {};
      if (teacherToken) headers['X-Teacher-Token'] = teacherToken;
      if (teacherKey) headers['X-Teacher-Key'] = teacherKey;
      const response = await apiClient.post(`/sessions/${sessionId}/activities/next`, {}, { headers });
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher: Reorder activities in queue.
   * @param {string} sessionId
   * @param {string[]} activityIds
   * @param {{ teacherToken?: string, teacherKey?: string }} auth
   */
  async reorderActivities(sessionId, activityIds, { teacherToken, teacherKey } = {}) {
    try {
      const headers = {};
      if (teacherToken) headers['X-Teacher-Token'] = teacherToken;
      if (teacherKey) headers['X-Teacher-Key'] = teacherKey;
      const response = await apiClient.put(`/sessions/${sessionId}/activities/reorder`, activityIds, { headers });
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },
};
