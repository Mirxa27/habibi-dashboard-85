import { ApiClient } from '../client';
import { User, UserCreate, UserUpdate } from '../types';

/**
 * Service for handling user operations
 */
export const UserService = {
  /**
   * Get all users with optional filtering
   */
  async getUsers(params: { 
    skip?: number; 
    limit?: number;
    is_active?: boolean;
    is_superuser?: boolean;
    search?: string;
  } = {}): Promise<User[]> {
    return ApiClient.get<User[]>('/users', params);
  },
  
  /**
   * Get user by ID
   */
  async getUser(id: string): Promise<User> {
    return ApiClient.get<User>(`/users/${id}`);
  },
  
  /**
   * Get current user
   */
  async getCurrentUser(): Promise<User> {
    return ApiClient.get<User>('/users/me');
  },
  
  /**
   * Create a new user
   */
  async createUser(user: UserCreate): Promise<User> {
    return ApiClient.post<User>('/users', user);
  },
  
  /**
   * Update user by ID
   */
  async updateUser(id: string, user: UserUpdate): Promise<User> {
    return ApiClient.put<User>(`/users/${id}`, user);
  },
  
  /**
   * Update current user
   */
  async updateCurrentUser(user: UserUpdate): Promise<User> {
    return ApiClient.put<User>('/users/me', user);
  },
  
  /**
   * Delete user by ID
   */
  async deleteUser(id: string): Promise<User> {
    return ApiClient.delete<User>(`/users/${id}`);
  },
  
  /**
   * Activate user
   */
  async activateUser(id: string): Promise<User> {
    return ApiClient.post<User>(`/users/${id}/activate`);
  },
  
  /**
   * Deactivate user
   */
  async deactivateUser(id: string): Promise<User> {
    return ApiClient.post<User>(`/users/${id}/deactivate`);
  },
  
  /**
   * Search users
   */
  async searchUsers(searchTerm: string, params: {
    skip?: number;
    limit?: number;
  } = {}): Promise<User[]> {
    return ApiClient.get<User[]>('/users/search', {
      q: searchTerm,
      ...params
    });
  },
  
  /**
   * Get users by role
   */
  async getUsersByRole(params: {
    is_superuser?: boolean;
    is_active?: boolean;
    skip?: number;
    limit?: number;
  } = {}): Promise<User[]> {
    return ApiClient.get<User[]>('/users/by-role', params);
  },
  
  /**
   * Get user statistics
   */
  async getUserStats(): Promise<{
    total_users: number;
    active_users: number;
    superusers: number;
    recent_users: number;
  }> {
    return ApiClient.get('/users/stats');
  },
  
  /**
   * Bulk activate users
   */
  async bulkActivateUsers(userIds: string[]): Promise<User[]> {
    return ApiClient.post<User[]>('/users/bulk-activate', { user_ids: userIds });
  },
  
  /**
   * Bulk deactivate users
   */
  async bulkDeactivateUsers(userIds: string[]): Promise<User[]> {
    return ApiClient.post<User[]>('/users/bulk-deactivate', { user_ids: userIds });
  },
  
  /**
   * Change password
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
    return ApiClient.post<{ message: string }>('/users/change-password', {
      current_password: currentPassword,
      new_password: newPassword
    });
  },
  
  /**
   * Request password reset
   */
  async requestPasswordReset(email: string): Promise<{ message: string }> {
    return ApiClient.post<{ message: string }>('/users/request-password-reset', {
      email
    });
  },
  
  /**
   * Reset password with token
   */
  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    return ApiClient.post<{ message: string }>('/users/reset-password', {
      token,
      new_password: newPassword
    });
  },
  
  /**
   * Upload profile picture
   */
  async uploadProfilePicture(file: File): Promise<{ profile_picture: string }> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/users/upload-profile-picture`, {
      method: 'POST',
      headers: {
        ...ApiClient['getAuthHeaders'](),
        // Don't set Content-Type for FormData - let browser set it with boundary
      },
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error('Profile picture upload failed');
    }
    
    return response.json();
  }
};

export default UserService;