import { ApiClient } from '../client';
import { 
  Investment, 
  InvestmentCreate, 
  InvestmentUpdate,
  InvestmentWithDetails,
  InvestmentStatus,
  InvestmentType
} from '../types';

export interface InvestmentReturns {
  investment_amount: number;
  days_invested: number;
  years_invested: number;
  total_return: number;
  roi_percentage: number;
  annualized_roi: number;
  status: string;
  investment_type: string;
}

export interface PortfolioSummary {
  total_investments: number;
  total_invested: number;
  active_investments: number;
  active_amount: number;
  total_returns: number;
  overall_roi: number;
  type_distribution: Record<string, { count: number; amount: number }>;
  status_distribution: Record<string, { count: number; amount: number }>;
}

export interface OwnershipBreakdown {
  property_id: string;
  total_ownership_allocated: number;
  available_ownership: number;
  ownership_breakdown: Array<{
    investor_id: string;
    investment_id: string;
    ownership_percentage: number;
    investment_amount: number;
    start_date: string;
  }>;
  total_investors: number;
}

/**
 * Service for handling investment operations
 */
export const InvestmentService = {
  /**
   * Get all investments with optional filtering
   */
  async getInvestments(params: { 
    skip?: number; 
    limit?: number;
    property_id?: string;
    investor_id?: string;
    status?: InvestmentStatus;
    investment_type?: InvestmentType;
  } = {}): Promise<Investment[]> {
    return ApiClient.get<Investment[]>('/investments', params);
  },
  
  /**
   * Get investment by ID
   */
  async getInvestment(id: string): Promise<Investment> {
    return ApiClient.get<Investment>(`/investments/${id}`);
  },
  
  /**
   * Create a new investment
   */
  async createInvestment(investment: InvestmentCreate): Promise<Investment> {
    return ApiClient.post<Investment>('/investments', investment);
  },
  
  /**
   * Update investment by ID
   */
  async updateInvestment(id: string, investment: InvestmentUpdate): Promise<Investment> {
    return ApiClient.put<Investment>(`/investments/${id}`, investment);
  },
  
  /**
   * Delete investment by ID
   */
  async deleteInvestment(id: string): Promise<Investment> {
    return ApiClient.delete<Investment>(`/investments/${id}`);
  },
  
  /**
   * Get investments for a specific property
   */
  async getPropertyInvestments(propertyId: string, params: {
    status?: InvestmentStatus;
    skip?: number;
    limit?: number;
  } = {}): Promise<Investment[]> {
    return ApiClient.get<Investment[]>(`/properties/${propertyId}/investments`, params);
  },
  
  /**
   * Get investments for a specific investor
   */
  async getInvestorInvestments(investorId: string, params: {
    status?: InvestmentStatus;
    skip?: number;
    limit?: number;
  } = {}): Promise<Investment[]> {
    return ApiClient.get<Investment[]>(`/users/${investorId}/investments`, params);
  },
  
  /**
   * Approve a pending investment
   */
  async approveInvestment(investmentId: string): Promise<Investment> {
    return ApiClient.post<Investment>(`/investments/${investmentId}/approve`);
  },
  
  /**
   * Close an investment
   */
  async closeInvestment(investmentId: string, params: {
    final_return?: number;
    notes?: string;
  } = {}): Promise<Investment> {
    return ApiClient.post<Investment>(`/investments/${investmentId}/close`, params);
  },
  
  /**
   * Calculate investment returns
   */
  async calculateReturns(investmentId: string, params: {
    current_property_value?: number;
  } = {}): Promise<InvestmentReturns> {
    return ApiClient.post<InvestmentReturns>(`/investments/${investmentId}/calculate-returns`, params);
  },
  
  /**
   * Get investment portfolio summary for an investor
   */
  async getPortfolioSummary(investorId: string): Promise<PortfolioSummary> {
    return ApiClient.get<PortfolioSummary>(`/users/${investorId}/portfolio-summary`);
  },
  
  /**
   * Get property ownership breakdown
   */
  async getPropertyOwnership(propertyId: string): Promise<OwnershipBreakdown> {
    return ApiClient.get<OwnershipBreakdown>(`/properties/${propertyId}/ownership`);
  },
  
  /**
   * Get investment statistics
   */
  async getInvestmentStats(): Promise<{
    total_investments: number;
    total_amount_invested: number;
    status_breakdown: Record<string, number>;
    type_breakdown: Record<string, number>;
    average_investment: number;
    recent_investments: number;
  }> {
    return ApiClient.get('/investments/stats');
  },
  
  /**
   * Get investments with detailed information
   */
  async getInvestmentsWithDetails(params: { 
    skip?: number; 
    limit?: number;
    property_id?: string;
    investor_id?: string;
    status?: InvestmentStatus;
  } = {}): Promise<InvestmentWithDetails[]> {
    return ApiClient.get<InvestmentWithDetails[]>('/investments/with-details', params);
  },
  
  /**
   * Export investment data
   */
  async exportInvestmentData(params: {
    format: 'csv' | 'xlsx' | 'pdf';
    investor_id?: string;
    property_id?: string;
    status?: InvestmentStatus;
    date_from?: string;
    date_to?: string;
  }): Promise<Blob> {
    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/investments/export`, {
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

export default InvestmentService;