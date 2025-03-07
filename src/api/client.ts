import { API_BASE_URL, DEFAULT_TIMEOUT, getAuthHeaders, getRefreshToken, setAuthToken, setRefreshToken, logout } from './config';

// Support for Hostinger Cloud deployment
const HOSTINGER_API_URL = process.env.REACT_APP_API_URL || API_BASE_URL;

/**
 * API error class to handle errors from the API
 */
export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

/**
 * Base API client for making HTTP requests to the API
 */
export class ApiClient {
  /**
   * Perform a GET request
   */
  static async get<T>(endpoint: string, params: Record<string, string | number | boolean> = {}): Promise<T> {
    const url = new URL(`${HOSTINGER_API_URL}${endpoint}`);

    // Add query parameters
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null) {
        url.searchParams.append(key, params[key].toString());
      }
    });

    const response = await this.fetchWithAuth(url.toString(), {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    return this.handleResponse<T>(response);
  }

  /**
   * Perform a POST request
   */
  static async post<T>(endpoint: string, data?: unknown): Promise<T> {
    const response = await this.fetchWithAuth(`${HOSTINGER_API_URL}${endpoint}`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    });

    return this.handleResponse<T>(response);
  }

  /**
   * Perform a PUT request
   */
  static async put<T>(endpoint: string, data?: unknown): Promise<T> {
    const response = await this.fetchWithAuth(`${HOSTINGER_API_URL}${endpoint}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    });

    return this.handleResponse<T>(response);
  }

  /**
   * Perform a PATCH request
   */
  static async patch<T>(endpoint: string, data?: unknown): Promise<T> {
    const response = await this.fetchWithAuth(`${HOSTINGER_API_URL}${endpoint}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    });

    return this.handleResponse<T>(response);
  }

  /**
   * Perform a DELETE request
   */
  static async delete<T>(endpoint: string): Promise<T> {
    const response = await this.fetchWithAuth(`${HOSTINGER_API_URL}${endpoint}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    return this.handleResponse<T>(response);
  }

  /**
   * Handle API response and parse JSON data
   */
  private static async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      // Try to parse error response
      let errorData;
      try {
        errorData = await response.json() as Record<string, unknown>;
      } catch (e) {
        errorData = { detail: 'Unknown error occurred' };
      }

      const errorMessage = (typeof errorData.detail === 'string' ? errorData.detail : `Request failed with status ${response.status}`);
      throw new ApiError(response.status, errorMessage, errorData);
    }

    // Check if response is empty
    const text = await response.text();
    if (!text) {
      return undefined as T;
    }

    // Parse JSON response
    try {
      return JSON.parse(text) as T;
    } catch (e) {
      throw new ApiError(500, 'Failed to parse response', { text, cause: e });
    }
  }

  /**
   * Fetch with authentication and token refresh
   */
  private static async fetchWithAuth(url: string, options: RequestInit): Promise<Response> {
    try {
      // Add timeout to fetch
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT);

      // Perform request
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // If unauthorized, try to refresh token
      if (response.status === 401) {
        const refreshToken = getRefreshToken();

        // If we have a refresh token, try to get a new access token
        if (refreshToken) {
          try {
            const refreshResponse = await fetch(`${HOSTINGER_API_URL}/auth/refresh`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ refresh_token: refreshToken }),
            });

            if (refreshResponse.ok) {
              const tokenData = await refreshResponse.json();

              // Save new tokens
              setAuthToken(tokenData.access_token);
              setRefreshToken(tokenData.refresh_token);

              // Retry original request with new token
              return await fetch(url, {
                ...options,
                headers: {
                  ...options.headers,
                  'Authorization': `Bearer ${tokenData.access_token}`,
                },
              });
            }
          } catch (error) {
            console.error('Token refresh failed:', error);
          }
        }

        // If token refresh failed or no refresh token, logout
        logout();
      }

      return response;
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new ApiError(408, 'Request timeout', { cause: error });
      }
      throw error;
    }
  }
}
