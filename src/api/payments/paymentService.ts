import { ApiClient } from '../client';

export interface PaymentIntent {
  processor: string;
  client_secret?: string;
  payment_intent_id?: string;
  payment_id?: string;
  approval_url?: string;
  amount: number;
  currency: string;
  status: string;
  next_action: string;
  redirect_url?: string;
}

export interface PaymentConfirmation {
  success: boolean;
  booking_id: string;
  payment_id: string;
  amount: number;
  currency: string;
  status: string;
  transaction_id: string;
  error?: string;
}

export interface RefundResult {
  success: boolean;
  booking_id: string;
  payment_id: string;
  refund_id: string;
  amount: number;
  currency: string;
  is_full_refund: boolean;
  status: string;
  transaction_id: string;
}

export interface PaymentMethod {
  id: string;
  type: string;
  card?: {
    brand: string;
    last4: string;
    exp_month: number;
    exp_year: number;
  };
  billing_details?: {
    name: string;
  };
  created: number;
}

/**
 * Service for handling payment operations
 */
export const PaymentService = {
  /**
   * Create payment intent for a booking
   */
  async createPaymentIntent(params: {
    booking_id: string;
    amount: number;
    currency?: string;
    processor?: string;
    payment_method_types?: string[];
    metadata?: Record<string, any>;
  }): Promise<PaymentIntent> {
    return ApiClient.post<PaymentIntent>('/payments/create-intent', params);
  },
  
  /**
   * Confirm payment for a booking
   */
  async confirmPayment(params: {
    booking_id: string;
    payment_id: string;
    processor?: string;
    payment_details?: Record<string, any>;
  }): Promise<PaymentConfirmation> {
    return ApiClient.post<PaymentConfirmation>('/payments/confirm', params);
  },
  
  /**
   * Refund payment for a booking
   */
  async refundPayment(params: {
    booking_id: string;
    amount?: number;
    reason?: string;
    processor?: string;
  }): Promise<RefundResult> {
    return ApiClient.post<RefundResult>('/payments/refund', params);
  },
  
  /**
   * Get payment methods for a user
   */
  async getPaymentMethods(userId: string, processor?: string): Promise<{
    object?: string;
    data?: PaymentMethod[];
    payment_methods?: PaymentMethod[];
    has_more?: boolean;
  }> {
    return ApiClient.get(`/payments/users/${userId}/payment-methods`, {
      processor
    });
  },
  
  /**
   * Create payment method for a user
   */
  async createPaymentMethod(params: {
    user_id: string;
    payment_method_data: Record<string, any>;
    processor?: string;
  }): Promise<PaymentMethod> {
    return ApiClient.post<PaymentMethod>('/payments/payment-methods', params);
  },
  
  /**
   * Delete payment method
   */
  async deletePaymentMethod(params: {
    user_id: string;
    payment_method_id: string;
    processor?: string;
  }): Promise<{ success: boolean; message: string; deleted_at: string }> {
    return ApiClient.delete(`/payments/payment-methods/${params.payment_method_id}`, {
      user_id: params.user_id,
      processor: params.processor
    });
  },
  
  /**
   * Process webhook from payment processor
   */
  async processWebhook(params: {
    processor: string;
    event_type: string;
    data: Record<string, any>;
    signature?: string;
  }): Promise<{ success: boolean; message?: string; error?: string }> {
    return ApiClient.post('/payments/webhook', params);
  },
  
  /**
   * Get payment history for a user
   */
  async getPaymentHistory(userId: string, params: {
    skip?: number;
    limit?: number;
    status?: string;
    date_from?: string;
    date_to?: string;
  } = {}): Promise<any[]> {
    return ApiClient.get(`/payments/users/${userId}/history`, params);
  },
  
  /**
   * Get payment details for a booking
   */
  async getBookingPaymentDetails(bookingId: string): Promise<{
    booking_id: string;
    payment_status: string;
    total_amount: number;
    payments: Array<{
      processor: string;
      payment_id: string;
      amount: number;
      status: string;
      created_at: string;
      refunds?: Array<{
        refund_id: string;
        amount: number;
        status: string;
        reason?: string;
        created_at: string;
      }>;
    }>;
  }> {
    return ApiClient.get(`/payments/bookings/${bookingId}/details`);
  },
  
  /**
   * Calculate payment fees
   */
  async calculateFees(params: {
    amount: number;
    currency: string;
    processor: string;
    payment_method_type?: string;
  }): Promise<{
    base_amount: number;
    processor_fee: number;
    platform_fee: number;
    total_fees: number;
    net_amount: number;
  }> {
    return ApiClient.post('/payments/calculate-fees', params);
  }
};

export default PaymentService;