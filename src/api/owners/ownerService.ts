import { ApiClient } from '../client';
import { 
  Owner, 
  OwnerCreate, 
  OwnerUpdate,
  OwnerWithDetails
} from '../types';

export interface OwnerFinancialSummary {
  owner_id: string;
  total_properties: number;
  total_revenue: number;
  total_expenses: number;
  net_income: number;
  period: {
    from: string;
    to: string;
  };
  properties: Array<{
    property_id: string;
    property_name: string;
    property_type: string;
    city: string;
    revenue: number;
    expenses: number;
    net_income: number;
    total_bookings: number;
    income_breakdown: Record<string, number>;
    expense_breakdown: Record<string, number>;
  }>;
}

/**
 * Service for handling owner operations
 */
export const OwnerService = {
  /**
   * Get all owners with optional filtering
   */
  async getOwners(params: { 
    skip?: number; 
    limit?: number;
    is_active?: boolean;
    has_signed_agreement?: boolean;
    search?: string;
  } = {}): Promise<Owner[]> {
    return ApiClient.get<Owner[]>('/owners', params);
  },
  
  /**
   * Get owner by ID
   */
  async getOwner(id: string): Promise<Owner> {
    return ApiClient.get<Owner>(`/owners/${id}`);
  },
  
  /**
   * Get owner by user ID
   */
  async getOwnerByUserId(userId: string): Promise<Owner> {
    return ApiClient.get<Owner>(`/users/${userId}/owner`);
  },
  
  /**
   * Create a new owner profile
   */
  async createOwner(owner: OwnerCreate): Promise<Owner> {
    return ApiClient.post<Owner>('/owners', owner);
  },
  
  /**
   * Update owner by ID
   */
  async updateOwner(id: string, owner: OwnerUpdate): Promise<Owner> {
    return ApiClient.put<Owner>(`/owners/${id}`, owner);
  },
  
  /**
   * Delete owner by ID
   */
  async deleteOwner(id: string): Promise<Owner> {
    return ApiClient.delete<Owner>(`/owners/${id}`);
  },
  
  /**
   * Get owner's properties
   */
  async getOwnerProperties(ownerId: string, params: {
    include_inactive?: boolean;
  } = {}): Promise<any[]> {
    return ApiClient.get<any[]>(`/owners/${ownerId}/properties`, params);
  },
  
  /**
   * Get owner's financial summary
   */
  async getOwnerFinancialSummary(ownerId: string, params: {
    year?: number;
    month?: number;
  } = {}): Promise<OwnerFinancialSummary> {
    return ApiClient.get<OwnerFinancialSummary>(`/owners/${ownerId}/financial-summary`, params);
  },
  
  /**
   * Update owner's commission rate
   */
  async updateCommissionRate(ownerId: string, commissionRate: number): Promise<Owner> {
    return ApiClient.patch<Owner>(`/owners/${ownerId}/commission-rate`, {
      commission_rate: commissionRate
    });
  },
  
  /**
   * Sign owner agreement
   */
  async signAgreement(ownerId: string, agreementDate?: string): Promise<Owner> {
    return ApiClient.post<Owner>(`/owners/${ownerId}/sign-agreement`, {
      agreement_date: agreementDate
    });
  },
  
  /**
   * Update owner's bank details
   */
  async updateBankDetails(ownerId: string, bankDetails: Record<string, any>): Promise<Owner> {
    return ApiClient.patch<Owner>(`/owners/${ownerId}/bank-details`, {
      bank_details: bankDetails
    });
  },
  
  /**
   * Update owner's notification preferences
   */
  async updateNotificationPreferences(ownerId: string, preferences: Record<string, any>): Promise<Owner> {
    return ApiClient.patch<Owner>(`/owners/${ownerId}/notification-preferences`, {
      notification_preferences: preferences
    });
  },
  
  /**
   * Get owner statistics
   */
  async getOwnerStats(): Promise<{
    total_owners: number;
    active_owners: number;
    signed_agreements: number;
    payment_schedule_breakdown: Record<string, number>;
    average_commission_rate: number;
    recent_owners: number;
  }> {
    return ApiClient.get('/owners/stats');
  },
  
  /**
   * Get owners needing attention
   */
  async getOwnersNeedingAttention(): Promise<{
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
  }> {
    return ApiClient.get('/owners/attention-needed');
  },
  
  /**
   * Get owners with detailed information
   */
  async getOwnersWithDetails(params: { 
    skip?: number; 
    limit?: number;
    is_active?: boolean;
  } = {}): Promise<OwnerWithDetails[]> {
    return ApiClient.get<OwnerWithDetails[]>('/owners/with-details', params);
  },
  
  /**
   * Export owner data
   */
  async exportOwnerData(params: {
    format: 'csv' | 'xlsx' | 'pdf';
    owner_id?: string;
    include_financial_data?: boolean;
    date_from?: string;
    date_to?: string;
  }): Promise<Blob> {
    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/owners/export`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...ApiClient['getAuthHeaders'](),
      },
      body: JSON.stringify(params),
    });
    
    if (!response.ok) {
      throw new Error('Export failed');
    }
    
    return response.blob();
  }
};

export default OwnerService;