import { ApiClient } from '../client';
import { Booking, BookingStatus, PaymentStatus } from '../types';

export interface BookingCreate {
  property_id: string;
  check_in_date: string;
  check_out_date: string;
  number_of_guests: number;
  guest_name: string;
  guest_email: string;
  guest_phone?: string;
  special_requests?: string;
  channel?: string;
  external_id?: string;
}

export interface BookingUpdate {
  status?: BookingStatus;
  payment_status?: PaymentStatus;
  payment_details?: Record<string, any>;
}

export interface BookingFilter {
  property_id?: string;
  user_id?: string;
  status?: BookingStatus;
  payment_status?: PaymentStatus;
  date_from?: string;
  date_to?: string;
  channel?: string;
}

export const BookingService = {
  async getBookings(params: { skip?: number; limit?: number } = {}): Promise<Booking[]> {
    return ApiClient.get<Booking[]>('/bookings', params);
  },

  async getBooking(id: string): Promise<Booking> {
    return ApiClient.get<Booking>(`/bookings/${id}`);
  },

  async createBooking(payload: BookingCreate): Promise<Booking> {
    return ApiClient.post<Booking>('/bookings', payload);
  },

  async updateBooking(id: string, payload: BookingUpdate): Promise<Booking> {
    return ApiClient.put<Booking>(`/bookings/${id}`, payload);
  },

  async deleteBooking(id: string): Promise<Booking> {
    return ApiClient.delete<Booking>(`/bookings/${id}`);
  },

  async search(payload: BookingFilter & { skip?: number; limit?: number }): Promise<Booking[]> {
    return ApiClient.post<Booking[]>('/bookings/search', payload);
  },
};

export default BookingService;

