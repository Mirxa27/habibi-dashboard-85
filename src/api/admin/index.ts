import { apiClient } from '../client';

export interface DashboardStats {
  users: {
    total: number;
    active: number;
    verified: number;
  };
  properties: {
    total: number;
    active: number;
  };
  bookings: {
    total: number;
    active: number;
  };
  financials: {
    total_revenue: number;
  };
  maintenance: {
    open_requests: number;
  };
}

export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  resource_type?: string;
  resource_id?: string;
  old_values?: any;
  new_values?: any;
  ip_address?: string;
  created_at: string;
}

export interface SystemSetting {
  id: string;
  category: string;
  key: string;
  value: any;
  description?: string;
  is_public: boolean;
  updated_by?: string;
  created_at: string;
  updated_at: string;
}

class AdminAPI {
  // Dashboard
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await apiClient.get('/admin/dashboard/stats');
    return response.data;
  }

  async getRecentActivity(limit: number = 20): Promise<AuditLog[]> {
    const response = await apiClient.get('/admin/dashboard/recent-activity', {
      params: { limit }
    });
    return response.data;
  }

  // User Management
  async getUsers(params?: {
    skip?: number;
    limit?: number;
    search?: string;
    role?: string;
    is_active?: boolean;
  }) {
    const response = await apiClient.get('/admin/users', { params });
    return response.data;
  }

  async assignUserRole(userId: string, roleName: string) {
    const response = await apiClient.post(`/admin/users/${userId}/assign-role`, {
      role_name: roleName
    });
    return response.data;
  }

  async deleteUser(userId: string) {
    const response = await apiClient.delete(`/admin/users/${userId}`);
    return response.data;
  }

  // Role Management
  async getRoles() {
    const response = await apiClient.get('/admin/roles');
    return response.data;
  }

  async createRole(data: { name: string; description?: string }) {
    const response = await apiClient.post('/admin/roles', data);
    return response.data;
  }

  async assignRolePermissions(roleId: string, permissionIds: string[]) {
    const response = await apiClient.post(`/admin/roles/${roleId}/permissions`, {
      permission_ids: permissionIds
    });
    return response.data;
  }

  // System Settings
  async getSettings(category?: string) {
    const response = await apiClient.get('/admin/settings', {
      params: { category }
    });
    return response.data;
  }

  async updateSettings(settings: Record<string, Record<string, any>>) {
    const response = await apiClient.put('/admin/settings', settings);
    return response.data;
  }

  // Property Management
  async getAllProperties(params?: {
    skip?: number;
    limit?: number;
    status?: string;
    property_type?: string;
  }) {
    const response = await apiClient.get('/admin/properties', { params });
    return response.data;
  }

  async updatePropertyStatus(propertyId: string, status: string) {
    const response = await apiClient.put(`/admin/properties/${propertyId}/status`, {
      status
    });
    return response.data;
  }

  // Transaction Management
  async getAllTransactions(params?: {
    skip?: number;
    limit?: number;
    status?: string;
    transaction_type?: string;
    start_date?: string;
    end_date?: string;
  }) {
    const response = await apiClient.get('/admin/transactions', { params });
    return response.data;
  }

  async refundTransaction(transactionId: string, amount?: number, reason?: string) {
    const response = await apiClient.post(`/admin/transactions/${transactionId}/refund`, {
      amount,
      reason
    });
    return response.data;
  }

  // Maintenance Management
  async getAllMaintenanceRequests(params?: {
    status?: string;
    priority?: string;
  }) {
    const response = await apiClient.get('/admin/maintenance', { params });
    return response.data;
  }

  async assignMaintenanceRequest(requestId: string, assigneeId: string) {
    const response = await apiClient.put(`/admin/maintenance/${requestId}/assign`, {
      assignee_id: assigneeId
    });
    return response.data;
  }

  // Audit Logs
  async getAuditLogs(params?: {
    user_id?: string;
    action?: string;
    resource_type?: string;
    start_date?: string;
    end_date?: string;
    skip?: number;
    limit?: number;
  }) {
    const response = await apiClient.get('/admin/audit-logs', { params });
    return response.data;
  }

  // System Health
  async checkDatabaseHealth() {
    const response = await apiClient.get('/admin/health/database');
    return response.data;
  }

  async triggerBackup() {
    const response = await apiClient.post('/admin/backup/trigger');
    return response.data;
  }
}

export const adminApi = new AdminAPI();