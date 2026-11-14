import { apiClient, normalizeError } from './api';
import { setAuthToken, setUserProfile, clearAuth } from './authStorage';

export const authService = {
  /**
   * Register a new teacher or student account.
   * @param {{ email: string, password: string, fullName: string, role: 'TEACHER' | 'STUDENT' }} payload
   */
  async register(payload) {
    try {
      const response = await apiClient.post('/auth/register', payload);
      const data = response.data; // { token, user }
      if (data?.token) {
        setAuthToken(data.token, true);
        setUserProfile(data.user, true);
      }
      return data;
    } catch (err) {
      throw normalizeError(err);
    }
  },

  /**
   * Log in with email and password.
   * @param {{ email: string, password: string }} credentials
   */
  async login(credentials) {
    try {
      const response = await apiClient.post('/auth/login', credentials);
      const data = response.data; // { token, user }
      if (data?.token) {
        setAuthToken(data.token, true);
        setUserProfile(data.user, true);
      }
      return data;
    } catch (err) {
      throw normalizeError(err);
    }
  },

  /**
   * Fetch current authenticated user profile.
   */
  async getMe() {
    try {
      const response = await apiClient.get('/auth/me');
      const user = response.data;
      setUserProfile(user, true);
      return user;
    } catch (err) {
      throw normalizeError(err);
    }
  },

  /**
   * Log out and clear stored tokens.
   */
  logout() {
    clearAuth();
  },
};
