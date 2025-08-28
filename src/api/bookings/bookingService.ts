import { ApiClient } from '../client';
import { 
  Booking, 
  BookingCreate, 
  BookingUpdate, 
  BookingFilter,
  AvailabilityCheck,
  AvailabilityResponse
} from '../types';

/**
 * Service for handling booking operations
 */
export const BookingService = {
  /**
   * Get all bookings with optional filtering
   */
  async getBookings(params: BookingFilter & { 
    skip?: number; 
    limit?: number;
  } = {}): Promise<Booking[]> {
    return ApiClient.get<Booking[]>('/bookings', params);
  },
  
  /**
   * Get booking by ID
   */
  async getBooking(id: string): Promise<Booking> {
    return ApiClient.get<Booking>(`/bookings/${id}`);
  },
  
  /**
   * Create a new booking
   */
  async createBooking(booking: BookingCreate): Promise<Booking> {
    return ApiClient.post<Booking>('/bookings', booking);
  },
  
  /**
   * Update booking by ID
   */
  async updateBooking(id: string, booking: BookingUpdate): Promise<Booking> {
    return ApiClient.put<Booking>(`/bookings/${id}`, booking);
  },
  
  /**
   * Cancel booking by ID
   */
  async cancelBooking(id: string, reason?: string): Promise<Booking> {
    return ApiClient.post<Booking>(`/bookings/${id}/cancel`, { reason });
  },
  
  /**
   * Confirm booking by ID
   */
  async confirmBooking(id: string): Promise<Booking> {
    return ApiClient.post<Booking>(`/bookings/${id}/confirm`);
  },
  
  /**
   * Complete booking (after checkout)
   */
  async completeBooking(id: string): Promise<Booking> {
    return ApiClient.post<Booking>(`/bookings/${id}/complete`);
  },
  
  /**
   * Check availability for a property and date range
   */
  async checkAvailability(params: AvailabilityCheck): Promise<AvailabilityResponse> {
    return ApiClient.post<AvailabilityResponse>('/bookings/check-availability', params);
  },
  
  /**
   * Get user's bookings
   */
  async getUserBookings(userId: string, params: { 
    skip?: number; 
    limit?: number;
    status?: string;
  } = {}): Promise<Booking[]> {
    return ApiClient.get<Booking[]>(`/users/${userId}/bookings`, params);
  },
  
  /**
   * Get property's bookings
   */
  async getPropertyBookings(propertyId: string, params: { 
    skip?: number; 
    limit?: number;
    status?: string;
    date_from?: string;
    date_to?: string;
  } = {}): Promise<Booking[]> {
    return ApiClient.get<Booking[]>(`/properties/${propertyId}/bookings`, params);
  },
  
  /**
   * Get upcoming bookings
   */
  async getUpcomingBookings(params: { 
    days_ahead?: number;
    skip?: number; 
    limit?: number;
  } = {}): Promise<Booking[]> {
    return ApiClient.get<Booking[]>('/bookings/upcoming', params);
  },
  
  /**
   * Get bookings checking in today
   */
  async getCheckingInToday(): Promise<Booking[]> {
    return ApiClient.get<Booking[]>('/bookings/checking-in-today');
  },
  
  /**
   * Get bookings checking out today
   */
  async getCheckingOutToday(): Promise<Booking[]> {
    return ApiClient.get<Booking[]>('/bookings/checking-out-today');
  },
  
  /**
   * Get calendar data for a property
   */
  async getCalendarData(propertyId: string, year: number, month: number): Promise<any> {
    return ApiClient.get<any>(`/properties/${propertyId}/calendar`, {
      year,
      month
    });
  },
  
  /**
   * Calculate booking price
   */
  async calculatePrice(params: {
    property_id: string;
    check_in_date: string;
    check_out_date: string;
    number_of_guests: number;
  }): Promise<{ total_price: number; breakdown: any }> {
    return ApiClient.post<{ total_price: number; breakdown: any }>('/bookings/calculate-price', params);
  }
};

export default BookingService;