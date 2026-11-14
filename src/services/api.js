import axios from 'axios';
import { getAuthToken } from './authStorage';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Authorization Bearer token to all outgoing requests if present
apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

/**
 * Standardize API error responses into clean user-friendly messages.
 */
export const normalizeError = (error) => {
  if (error.response) {
    const status = error.response.status;
    const data = error.response.data;

    // Backend ApiError shape: { timestamp, status, error, message, path, details }
    const message = data?.message || data?.error || 'An unexpected error occurred.';
    
    return {
      status,
      message,
      details: data?.details || null,
      raw: data,
    };
  } else if (error.request) {
    return {
      status: 0,
      message: 'Unable to reach the server. Please check your internet connection or backend status.',
      raw: error,
    };
  } else {
    return {
      status: -1,
      message: error.message || 'An error occurred setting up the request.',
      raw: error,
    };
  }
};
