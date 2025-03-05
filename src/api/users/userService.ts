import { ApiClient } from '../client';
import { User, UserCreate, UserUpdate } from '../types';

/**
 * Service for handling user operations
 */
export const UserService = {
  /**
   * Get all users (admin only)
   */
  async getUsers(params: { skip?: number; limit?: number } = {}): Promise<User[]> {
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
   * Create a new user (admin only)
   */
  async createUser(user: UserCreate): Promise<User> {
    return ApiClient.post<User>('/users', user);
  },
  
  /**
   * Update current user
   */
  async updateCurrentUser(user: UserUpdate): Promise<User> {
    return ApiClient.put<User>('/users/me', user);
  },
  
  /**
   * Update user by ID (admin only)
   */
  async updateUser(id: string, user: UserUpdate): Promise<User> {
    return ApiClient.put<User>(`/users/${id}`, user);
  },
  
  /**
   * Delete user by ID (admin only)
   */
  async deleteUser(id: string): Promise<User> {
    return ApiClient.delete<User>(`/users/${id}`);
  }
};

export default UserService;