import { apiClient, normalizeError } from './api';

export const responseService = {
  /**
   * Participant: Submit response for an active activity.
   * @param {string} sessionId
   * @param {string} activityId
   * @param {{ selectedOptionId?: string, textResponse?: string, orderedOptionIds?: string[] }} payload
   * @param {string} participantToken
   */
  async submitResponse(sessionId, activityId, payload, participantToken) {
    try {
      const response = await apiClient.post(
        `/sessions/${sessionId}/activities/${activityId}/responses`,
        payload,
        { headers: { 'X-Participant-Token': participantToken } }
      );
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher: Trigger Random Student Picker round.
   * @param {string} sessionId
   * @param {string} activityId
   * @param {{ teacherToken?: string, teacherKey?: string }} auth
   */
  async pickRandomStudent(sessionId, activityId, { teacherToken, teacherKey } = {}) {
    try {
      const headers = {};
      if (teacherToken) headers['X-Teacher-Token'] = teacherToken;
      if (teacherKey) headers['X-Teacher-Key'] = teacherKey;
      const response = await apiClient.post(
        `/sessions/${sessionId}/activities/${activityId}/random-picker/pick`,
        {},
        { headers }
      );
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher: Update results and correct answer visibility.
   * @param {string} sessionId
   * @param {string} activityId
   * @param {{ showCorrectAnswer?: boolean, resultsVisible?: boolean }} payload
   * @param {{ teacherToken?: string, teacherKey?: string }} auth
   */
  async updateVisibility(sessionId, activityId, payload, { teacherToken, teacherKey } = {}) {
    try {
      const headers = {};
      if (teacherToken) headers['X-Teacher-Token'] = teacherToken;
      if (teacherKey) headers['X-Teacher-Key'] = teacherKey;
      const response = await apiClient.patch(
        `/sessions/${sessionId}/activities/${activityId}/visibility`,
        payload,
        { headers }
      );
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Fetch results for an activity (Teacher or Participant).
   * @param {string} sessionId
   * @param {string} activityId
   * @param {{ teacherToken?: string, teacherKey?: string, participantToken?: string }} auth
   */
  async getResults(sessionId, activityId, { teacherToken, teacherKey, participantToken } = {}) {
    try {
      const headers = {};
      if (teacherToken) headers['X-Teacher-Token'] = teacherToken;
      if (teacherKey) headers['X-Teacher-Key'] = teacherKey;
      if (participantToken) headers['X-Participant-Token'] = participantToken;
      const response = await apiClient.get(
        `/sessions/${sessionId}/activities/${activityId}/results`,
        { headers }
      );
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },
};
