import { ApiClient } from '../client';
import { LoginRequest, LoginResponse, RefreshTokenRequest, User } from '../types';
import { setAuthToken, setRefreshToken, getRefreshToken, removeAuthToken, removeRefreshToken } from '../config';

/**
 * Service for handling authentication operations
 */
export const AuthService = {
  /**
   * Login user with email and password
   */
  async login(credentials: LoginRequest): Promise<User> {
    const formData = new FormData();
    formData.append('username', credentials.username);
    formData.append('password', credentials.password);
    
    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/login`, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Login failed');
    }
    
    const data: LoginResponse = await response.json();
    
    // Store tokens
    setAuthToken(data.access_token);
    setRefreshToken(data.refresh_token);
    
    // Get user info
    return this.getCurrentUser();
  },
  
  /**
   * Get current user information
   */
  async getCurrentUser(): Promise<User> {
    return ApiClient.get<User>('/users/me');
  },
  
  /**
   * Refresh access token using refresh token
   */
  async refreshToken(): Promise<void> {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }
    
    const data: RefreshTokenRequest = { refresh_token: refreshToken };
    const response = await ApiClient.post<LoginResponse>('/auth/refresh', data);
    
    setAuthToken(response.access_token);
    if (response.refresh_token) {
      setRefreshToken(response.refresh_token);
    }
  },
  
  /**
   * Logout user
   */
  logout(): void {
    removeAuthToken();
    removeRefreshToken();
  },
  
  /**
   * Check if user is logged in
   */
  isLoggedIn(): boolean {
    return !!localStorage.getItem('authToken');
  }
};

export default AuthService;