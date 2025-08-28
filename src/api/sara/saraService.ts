import { ApiClient } from '../client';
import { 
  Conversation, 
  ConversationCreate, 
  ConversationUpdate,
  Message,
  MessageCreate,
  SaraResponse,
  SaraContextQuery
} from '../types';

/**
 * Service for handling Sara AI assistant operations
 */
export const SaraService = {
  /**
   * Get all conversations for a user
   */
  async getConversations(params: { 
    skip?: number; 
    limit?: number;
  } = {}): Promise<Conversation[]> {
    return ApiClient.get<Conversation[]>('/sara/conversations', params);
  },
  
  /**
   * Get conversation by ID
   */
  async getConversation(id: string): Promise<Conversation> {
    return ApiClient.get<Conversation>(`/sara/conversations/${id}`);
  },
  
  /**
   * Create a new conversation
   */
  async createConversation(conversation: ConversationCreate): Promise<Conversation> {
    return ApiClient.post<Conversation>('/sara/conversations', conversation);
  },
  
  /**
   * Update conversation by ID
   */
  async updateConversation(id: string, conversation: ConversationUpdate): Promise<Conversation> {
    return ApiClient.put<Conversation>(`/sara/conversations/${id}`, conversation);
  },
  
  /**
   * Delete conversation by ID
   */
  async deleteConversation(id: string): Promise<{ message: string; conversation_id: string }> {
    return ApiClient.delete<{ message: string; conversation_id: string }>(`/sara/conversations/${id}`);
  },
  
  /**
   * Send message to Sara AI
   */
  async sendMessage(conversationId: string, message: MessageCreate): Promise<SaraResponse> {
    return ApiClient.post<SaraResponse>(`/sara/conversations/${conversationId}/messages`, message);
  },
  
  /**
   * Get chat completion from Sara AI (single message)
   */
  async getChatCompletion(message: string, context?: Record<string, any>): Promise<SaraResponse> {
    return ApiClient.post<SaraResponse>('/sara/chat', {
      message,
      context
    });
  },
  
  /**
   * Query Sara with specific context
   */
  async queryWithContext(query: SaraContextQuery): Promise<SaraResponse> {
    return ApiClient.post<SaraResponse>('/sara/query', query);
  },
  
  /**
   * Get property insights from Sara
   */
  async getPropertyInsights(propertyId: string, query?: string): Promise<SaraResponse> {
    return ApiClient.post<SaraResponse>(`/sara/property-insights/${propertyId}`, {
      query: query || "What insights can you provide about this property?"
    });
  },
  
  /**
   * Get booking insights from Sara
   */
  async getBookingInsights(bookingId: string, query?: string): Promise<SaraResponse> {
    return ApiClient.post<SaraResponse>(`/sara/booking-insights/${bookingId}`, {
      query: query || "What insights can you provide about this booking?"
    });
  },
  
  /**
   * Get financial insights from Sara
   */
  async getFinancialInsights(params: {
    property_id?: string;
    period?: string;
    query?: string;
  } = {}): Promise<SaraResponse> {
    return ApiClient.post<SaraResponse>('/sara/financial-insights', {
      ...params,
      query: params.query || "What are the key financial insights?"
    });
  },
  
  /**
   * Get market analysis from Sara
   */
  async getMarketAnalysis(params: {
    location?: string;
    property_type?: string;
    query?: string;
  } = {}): Promise<SaraResponse> {
    return ApiClient.post<SaraResponse>('/sara/market-analysis', {
      ...params,
      query: params.query || "What is the market analysis for this area?"
    });
  },
  
  /**
   * Get investment recommendations from Sara
   */
  async getInvestmentRecommendations(params: {
    budget?: number;
    risk_tolerance?: string;
    preferred_location?: string;
    query?: string;
  } = {}): Promise<SaraResponse> {
    return ApiClient.post<SaraResponse>('/sara/investment-recommendations', {
      ...params,
      query: params.query || "What investment recommendations do you have?"
    });
  },
  
  /**
   * Get personalized dashboard insights
   */
  async getDashboardInsights(): Promise<SaraResponse> {
    return ApiClient.get<SaraResponse>('/sara/dashboard-insights');
  },
  
  /**
   * Get optimization suggestions from Sara
   */
  async getOptimizationSuggestions(params: {
    type: 'pricing' | 'operations' | 'marketing' | 'general';
    property_id?: string;
    query?: string;
  }): Promise<SaraResponse> {
    return ApiClient.post<SaraResponse>('/sara/optimization-suggestions', params);
  },
  
  /**
   * Generate report with Sara's analysis
   */
  async generateReport(params: {
    report_type: 'property' | 'financial' | 'market' | 'investment';
    property_id?: string;
    period?: string;
    format?: 'text' | 'markdown' | 'html';
    include_charts?: boolean;
  }): Promise<{
    report_content: string;
    format: string;
    generated_at: string;
    metadata: Record<string, any>;
  }> {
    return ApiClient.post('/sara/generate-report', params);
  },
  
  /**
   * Get conversation statistics
   */
  async getConversationStats(): Promise<{
    total_conversations: number;
    total_messages: number;
    recent_conversations: number;
    popular_topics: Array<{
      topic: string;
      count: number;
    }>;
  }> {
    return ApiClient.get('/sara/stats');
  }
};

export default SaraService;