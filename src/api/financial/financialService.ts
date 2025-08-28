import { ApiClient } from '../client';
import { 
  Transaction, 
  TransactionCreate, 
  TransactionUpdate,
  FinancialReport,
  FinancialReportCreate,
  FinancialAnalyticsParams,
  FinancialAnalyticsResponse
} from '../types';

/**
 * Service for handling financial operations
 */
export const FinancialService = {
  /**
   * Get all transactions with optional filtering
   */
  async getTransactions(params: { 
    skip?: number; 
    limit?: number;
    property_id?: string;
    transaction_type?: string;
    is_income?: boolean;
    date_from?: string;
    date_to?: string;
  } = {}): Promise<Transaction[]> {
    return ApiClient.get<Transaction[]>('/transactions', params);
  },
  
  /**
   * Get transaction by ID
   */
  async getTransaction(id: string): Promise<Transaction> {
    return ApiClient.get<Transaction>(`/transactions/${id}`);
  },
  
  /**
   * Create a new transaction
   */
  async createTransaction(transaction: TransactionCreate): Promise<Transaction> {
    return ApiClient.post<Transaction>('/transactions', transaction);
  },
  
  /**
   * Update transaction by ID
   */
  async updateTransaction(id: string, transaction: TransactionUpdate): Promise<Transaction> {
    return ApiClient.put<Transaction>(`/transactions/${id}`, transaction);
  },
  
  /**
   * Delete transaction by ID
   */
  async deleteTransaction(id: string): Promise<Transaction> {
    return ApiClient.delete<Transaction>(`/transactions/${id}`);
  },
  
  /**
   * Get income summary
   */
  async getIncomeSummary(params: {
    property_id?: string;
    date_from?: string;
    date_to?: string;
  } = {}): Promise<Record<string, number>> {
    return ApiClient.get<Record<string, number>>('/financial/income-summary', params);
  },
  
  /**
   * Get expense summary
   */
  async getExpenseSummary(params: {
    property_id?: string;
    date_from?: string;
    date_to?: string;
  } = {}): Promise<Record<string, number>> {
    return ApiClient.get<Record<string, number>>('/financial/expense-summary', params);
  },
  
  /**
   * Get monthly cash flow
   */
  async getMonthlyCashFlow(params: {
    property_id?: string;
    year: number;
    month: number;
  }): Promise<any> {
    return ApiClient.get<any>('/financial/monthly-cash-flow', params);
  },
  
  /**
   * Get all financial reports
   */
  async getFinancialReports(params: { 
    skip?: number; 
    limit?: number;
    property_id?: string;
    period?: string;
  } = {}): Promise<FinancialReport[]> {
    return ApiClient.get<FinancialReport[]>('/financial/reports', params);
  },
  
  /**
   * Get financial report by ID
   */
  async getFinancialReport(id: string): Promise<FinancialReport> {
    return ApiClient.get<FinancialReport>(`/financial/reports/${id}`);
  },
  
  /**
   * Generate monthly financial report
   */
  async generateMonthlyReport(params: {
    property_id?: string;
    year: number;
    month: number;
    finalize?: boolean;
  }): Promise<FinancialReport> {
    return ApiClient.post<FinancialReport>('/financial/reports/generate-monthly', params);
  },
  
  /**
   * Generate yearly financial report
   */
  async generateYearlyReport(params: {
    property_id?: string;
    year: number;
    finalize?: boolean;
  }): Promise<FinancialReport> {
    return ApiClient.post<FinancialReport>('/financial/reports/generate-yearly', params);
  },
  
  /**
   * Get property performance trends
   */
  async getPropertyPerformanceTrends(propertyId: string, months: number = 12): Promise<any[]> {
    return ApiClient.get<any[]>(`/financial/property/${propertyId}/trends`, { months });
  },
  
  /**
   * Calculate ROI metrics
   */
  async calculateROI(params: {
    property_id: string;
    annual_net_income: number;
    property_purchase_price?: number;
    annual_cash_invested?: number;
  }): Promise<any> {
    return ApiClient.post<any>('/financial/calculate-roi', params);
  },
  
  /**
   * Get financial analytics
   */
  async getAnalytics(params: FinancialAnalyticsParams): Promise<FinancialAnalyticsResponse> {
    return ApiClient.post<FinancialAnalyticsResponse>('/financial/analytics', params);
  },
  
  /**
   * Export financial data
   */
  async exportData(params: {
    format: 'csv' | 'xlsx' | 'pdf';
    property_id?: string;
    date_from?: string;
    date_to?: string;
    include_transactions?: boolean;
    include_reports?: boolean;
  }): Promise<Blob> {
    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/financial/export`, {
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

export default FinancialService;