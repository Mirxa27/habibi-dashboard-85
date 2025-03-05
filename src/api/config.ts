/**
 * API client configuration
 */

// API base URL - use environment variable or default to localhost in dev
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

// Default request timeout in milliseconds
export const DEFAULT_TIMEOUT = 30000;

// Default headers for API requests
export const defaultHeaders = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

// Auth token management
export const getAuthToken = (): string | null => {
  return localStorage.getItem('authToken');
};

export const setAuthToken = (token: string): void => {
  localStorage.setItem('authToken', token);
};

export const removeAuthToken = (): void => {
  localStorage.removeItem('authToken');
};

export const getRefreshToken = (): string | null => {
  return localStorage.getItem('refreshToken');
};

export const setRefreshToken = (token: string): void => {
  localStorage.setItem('refreshToken', token);
};

export const removeRefreshToken = (): void => {
  localStorage.removeItem('refreshToken');
};

// Get authenticated headers with token
export const getAuthHeaders = (): HeadersInit => {
  const token = getAuthToken();
  if (!token) {
    return defaultHeaders;
  }
  
  return {
    ...defaultHeaders,
    'Authorization': `Bearer ${token}`,
  };
};

// Logout function
export const logout = (): void => {
  removeAuthToken();
  removeRefreshToken();
  window.location.href = '/login';
};