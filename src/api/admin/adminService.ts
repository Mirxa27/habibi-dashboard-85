import { ApiClient } from '../client';
import { User, Property, Booking, FinancialReport } from '../types';

export interface DashboardData {
  user_stats: {
    total_users: number;
    active_users: number;
    superusers: number;
    recent_users: number;
  };
  property_stats: {
    total_properties: number;
    active_properties: number;
    featured_properties: number;
    property_types: Record<string, number>;
    average_price: number;
    recent_properties: number;
  };
  booking_stats: {
    total_bookings: number;
    status_breakdown: Record<string, number>;
    confirmed_revenue: number;
    completed_revenue: number;
    monthly_bookings: number;
    average_booking_value: number;
    recent_nights_booked: number;
  };
  investment_stats: {
    total_investments: number;
    total_amount_invested: number;
    status_breakdown: Record<string, number>;
    type_breakdown: Record<string, number>;
    average_investment: number;
    recent_investments: number;
  };
  owner_stats: {
    total_owners: number;
    active_owners: number;
    signed_agreements: number;
    payment_schedule_breakdown: Record<string, number>;
    average_commission_rate: number;
    recent_owners: number;
  };
  system_health: {
    database_connected: boolean;
    total_tables: number;
    system_uptime: string;
  };
  recent_activity: {
    recent_users: Array<{
      id: string;
      name: string;
      email: string;
      created_at: string;
    }>;
    recent_bookings: Array<{
      id: string;
      guest_name: string;
      check_in_date: string;
      total_price: number;
      status: string;
    }>;
  };
}

export interface UsersResponse {
  users: Array<{
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
    phone_number?: string;
    is_active: boolean;
    is_superuser: boolean;
    created_at: string;
    updated_at: string;
  }>;
  total_count: number;
  skip: number;
  limit: number;
}

export interface PropertiesResponse {
  properties: Array<{
    id: string;
    name: string;
    address: string;
    city: string;
    property_type: string;
    bedrooms: number;
    max_guests: number;
    base_price: number;
    is_active: boolean;
    is_featured: boolean;
    owner_id: string;
    created_at: string;
  }>;
  total_count: number;
  skip: number;
  limit: number;
}

export interface BookingsResponse {
  bookings: Array<{
    id: string;
    property_id: string;
    user_id: string;
    guest_name: string;
    guest_email: string;
    check_in_date: string;
    check_out_date: string;
    number_of_guests: number;
    total_price: number;
    status: string;
    payment_status: string;
    created_at: string;
  }>;
  total_count: number;
  skip: number;
  limit: number;
}

export interface SystemSettings {
  project_name: string;
  backend_cors_origins: string[];
  access_token_expire_minutes: number;
  refresh_token_expire_days: number;
  max_login_attempts: number;
  lockout_duration_minutes: number;
  default_payment_processor: string;
  paypal_sandbox: boolean;
  frontend_url: string;
  smtp_settings: {
    smtp_host?: string;
    smtp_port?: number;
    smtp_tls: boolean;
    emails_from_name?: string;
    emails_from_email?: string;
  };
}

export interface OwnersAttention {
  summary: {
    unsigned_agreements: number;
    missing_bank_details: number;
    missing_commission_rates: number;
  };
  details: {
    unsigned_agreements: Array<{
      owner_id: string;
      user_name: string;
      email: string;
      created_at: string;
    }>;
    missing_bank_details: Array<{
      owner_id: string;
      user_name: string;
      email: string;
      created_at: string;
    }>;
    missing_commission_rates: Array<{
      owner_id: string;
      user_name: string;
      email: string;
      created_at: string;
    }>;
  };
}

export interface AnalyticsOverview {
  key_metrics: {
    total_revenue: number;
    total_properties: number;
    total_bookings: number;
    total_users: number;
    average_booking_value: number;
    revenue_per_property: number;
  };
  growth_metrics: {
    recent_users: number;
    recent_properties: number;
    monthly_bookings: number;
  };
  distribution: {
    property_types: Record<string, number>;
    booking_status: Record<string, number>;
    investment_types: Record<string, number>;
  };
}

/**
 * Service for handling admin operations
 */
export const AdminService = {
  /**
   * Get admin dashboard data
   */
  async getDashboard(): Promise<DashboardData> {
    return ApiClient.get<DashboardData>('/admin/dashboard');
  },
  
  /**
   * Get users for admin management
   */
  async getUsers(params: {
    skip?: number;
    limit?: number;
    search?: string;
    is_active?: boolean;
    is_superuser?: boolean;
  } = {}): Promise<UsersResponse> {
    return ApiClient.get<UsersResponse>('/admin/users', params);
  },
  
  /**
   * Activate user
   */
  async activateUser(userId: string): Promise<{ message: string; user_id: string }> {
    return ApiClient.post<{ message: string; user_id: string }>(`/admin/users/${userId}/activate`);
  },
  
  /**
   * Deactivate user
   */
  async deactivateUser(userId: string): Promise<{ message: string; user_id: string }> {
    return ApiClient.post<{ message: string; user_id: string }>(`/admin/users/${userId}/deactivate`);
  },
  
  /**
   * Bulk activate users
   */
  async bulkActivateUsers(userIds: string[]): Promise<{ message: string; activated_count: number }> {
    return ApiClient.post<{ message: string; activated_count: number }>('/admin/users/bulk-activate', { user_ids: userIds });
  },
  
  /**
   * Bulk deactivate users
   */
  async bulkDeactivateUsers(userIds: string[]): Promise<{ message: string; deactivated_count: number }> {
    return ApiClient.post<{ message: string; deactivated_count: number }>('/admin/users/bulk-deactivate', { user_ids: userIds });
  },
  
  /**
   * Get properties for admin management
   */
  async getProperties(params: {
    skip?: number;
    limit?: number;
    search?: string;
    city?: string;
    property_type?: string;
    is_active?: boolean;
  } = {}): Promise<PropertiesResponse> {
    return ApiClient.get<PropertiesResponse>('/admin/properties', params);
  },
  
  /**
   * Toggle property featured status
   */
  async togglePropertyFeatured(propertyId: string): Promise<{ message: string; property_id: string; is_featured: boolean }> {
    return ApiClient.post<{ message: string; property_id: string; is_featured: boolean }>(`/admin/properties/${propertyId}/toggle-featured`);
  },
  
  /**
   * Bulk update property status
   */
  async bulkUpdatePropertyStatus(propertyIds: string[], isActive: boolean): Promise<{ message: string; updated_count: number }> {
    return ApiClient.post<{ message: string; updated_count: number }>('/admin/properties/bulk-update-status', {
      property_ids: propertyIds,
      is_active: isActive
    });
  },
  
  /**
   * Get bookings for admin management
   */
  async getBookings(params: {
    skip?: number;
    limit?: number;
    status?: string;
    date_from?: string;
    date_to?: string;
  } = {}): Promise<BookingsResponse> {
    return ApiClient.get<BookingsResponse>('/admin/bookings', params);
  },
  
  /**
   * Get financial reports for admin management
   */
  async getFinancialReports(params: {
    skip?: number;
    limit?: number;
    property_id?: string;
    period?: string;
  } = {}): Promise<any> {
    return ApiClient.get<any>('/admin/financial-reports', params);
  },
  
  /**
   * Generate monthly financial report
   */
  async generateMonthlyReport(params: {
    year: number;
    month: number;
    property_id?: string;
    finalize?: boolean;
  }): Promise<any> {
    return ApiClient.post<any>('/admin/financial-reports/generate-monthly', params);
  },
  
  /**
   * Get system settings
   */
  async getSystemSettings(): Promise<SystemSettings> {
    return ApiClient.get<SystemSettings>('/admin/system-settings');
  },
  
  /**
   * Get owners needing attention
   */
  async getOwnersNeedingAttention(): Promise<OwnersAttention> {
    return ApiClient.get<OwnersAttention>('/admin/owners/attention-needed');
  },
  
  /**
   * Update owner commission rate
   */
  async updateOwnerCommissionRate(ownerId: string, commissionRate: number): Promise<{ message: string; owner_id: string; commission_rate: number }> {
    return ApiClient.post<{ message: string; owner_id: string; commission_rate: number }>(`/admin/owners/${ownerId}/commission-rate`, {
      commission_rate: commissionRate
    });
  },
  
  /**
   * Get analytics overview
   */
  async getAnalyticsOverview(): Promise<AnalyticsOverview> {
    return ApiClient.get<AnalyticsOverview>('/admin/analytics/overview');
  }
};

export default AdminService;