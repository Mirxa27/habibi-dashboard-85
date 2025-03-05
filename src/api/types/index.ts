// Types for User
export interface User {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  profile_picture?: string;
  is_active: boolean;
  is_superuser: boolean;
}

export interface UserCreate {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  profile_picture?: string;
  is_active?: boolean;
  is_superuser?: boolean;
}

export interface UserUpdate {
  email?: string;
  password?: string;
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  profile_picture?: string;
  is_active?: boolean;
  is_superuser?: boolean;
}

// Types for Authentication
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

// Types for Property
export interface Property {
  id: string;
  name: string;
  description?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zip_code: string;
  property_type: string;
  bedrooms: number;
  bathrooms: number;
  max_guests: number;
  size_sqft?: number;
  amenities?: string[];
  images?: string[];
  main_image?: string;
  base_price: number;
  cleaning_fee?: number;
  security_deposit?: number;
  min_nights: number;
  max_nights?: number;
  is_active: boolean;
  is_featured: boolean;
  external_ids?: Record<string, string>;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface PropertyCreate {
  name: string;
  description?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zip_code: string;
  property_type: string;
  bedrooms: number;
  bathrooms: number;
  max_guests?: number;
  size_sqft?: number;
  amenities?: string[];
  images?: string[];
  main_image?: string;
  base_price: number;
  cleaning_fee?: number;
  security_deposit?: number;
  min_nights?: number;
  max_nights?: number;
  is_active?: boolean;
  is_featured?: boolean;
  external_ids?: Record<string, string>;
}

export interface PropertyUpdate {
  name?: string;
  description?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zip_code?: string;
  property_type?: string;
  bedrooms?: number;
  bathrooms?: number;
  max_guests?: number;
  size_sqft?: number;
  amenities?: string[];
  images?: string[];
  main_image?: string;
  base_price?: number;
  cleaning_fee?: number;
  security_deposit?: number;
  min_nights?: number;
  max_nights?: number;
  is_active?: boolean;
  is_featured?: boolean;
  external_ids?: Record<string, string>;
}

export interface PropertyFilter {
  city?: string;
  state?: string;
  country?: string;
  property_type?: string;
  min_bedrooms?: number;
  min_bathrooms?: number;
  min_guests?: number;
  max_price?: number;
  min_price?: number;
  amenities?: string[];
  available_from?: string;
  available_to?: string;
}

export interface UnavailableDate {
  id: string;
  property_id: string;
  date_from: string;
  date_to: string;
  reason?: string;
}

export interface UnavailableDateCreate {
  property_id: string;
  date_from: string;
  date_to: string;
  reason?: string;
}

// Types for Booking
export enum BookingStatus {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  CANCELLED = "cancelled",
  COMPLETED = "completed",
  NO_SHOW = "no_show"
}

export enum PaymentStatus {
  PENDING = "pending",
  PAID = "paid",
  PARTIALLY_PAID = "partially_paid",
  REFUNDED = "refunded",
  FAILED = "failed"
}

export interface Booking {
  id: string;
  property_id: string;
  user_id: string;
  check_in_date: string;
  check_out_date: string;
  number_of_guests: number;
  status: BookingStatus;
  total_price: number;
  payment_status: PaymentStatus;
  guest_name: string;
  guest_email: string;
  guest_phone?: string;
  special_requests?: string;
  channel?: string;
  external_id?: string;
  created_at: string;
  updated_at: string;
  property?: Property;
}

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
  check_in_date?: string;
  check_out_date?: string;
  number_of_guests?: number;
  status?: BookingStatus;
  payment_status?: PaymentStatus;
  payment_details?: Record<string, any>;
  guest_name?: string;
  guest_email?: string;
  guest_phone?: string;
  special_requests?: string;
  channel?: string;
  external_id?: string;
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

export interface AvailabilityCheck {
  property_id: string;
  check_in_date: string;
  check_out_date: string;
}

export interface AvailabilityResponse {
  is_available: boolean;
  unavailable_reason?: string;
  total_price?: number;
}

// Types for Financial
export enum TransactionType {
  BOOKING_PAYMENT = "booking_payment",
  REFUND = "refund",
  MAINTENANCE = "maintenance",
  CLEANING = "cleaning",
  SUPPLIES = "supplies",
  TAXES = "taxes",
  UTILITIES = "utilities",
  INSURANCE = "insurance",
  MORTGAGE = "mortgage",
  COMMISSION = "commission",
  OTHER = "other"
}

export interface Transaction {
  id: string;
  amount: number;
  transaction_type: TransactionType;
  description?: string;
  date: string;
  reference?: string;
  is_income: boolean;
  property_id?: string;
  booking_id?: string;
  investment_id?: string;
  external_id?: string;
  payment_details?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface TransactionCreate {
  amount: number;
  transaction_type: TransactionType;
  description?: string;
  date: string;
  reference?: string;
  is_income?: boolean;
  property_id?: string;
  booking_id?: string;
  investment_id?: string;
  external_id?: string;
  payment_details?: Record<string, any>;
}

export interface TransactionUpdate {
  amount?: number;
  transaction_type?: TransactionType;
  description?: string;
  date?: string;
  reference?: string;
  is_income?: boolean;
  property_id?: string;
  booking_id?: string;
  investment_id?: string;
  external_id?: string;
  payment_details?: Record<string, any>;
}

export interface FinancialReport {
  id: string;
  property_id?: string;
  period: string;
  start_date: string;
  end_date: string;
  total_revenue: number;
  total_expenses: number;
  net_income: number;
  occupancy_rate?: number;
  average_daily_rate?: number;
  revenue_per_available_room?: number;
  revenue_breakdown?: Record<string, any>;
  expense_breakdown?: Record<string, any>;
  roi?: number;
  cash_on_cash_return?: number;
  cap_rate?: number;
  is_final: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface FinancialReportCreate {
  property_id: string;
  period: string;
  start_date: string;
  end_date: string;
  total_revenue?: number;
  total_expenses?: number;
  net_income?: number;
  occupancy_rate?: number;
  average_daily_rate?: number;
  revenue_per_available_room?: number;
  revenue_breakdown?: Record<string, any>;
  expense_breakdown?: Record<string, any>;
  roi?: number;
  cash_on_cash_return?: number;
  cap_rate?: number;
  is_final?: boolean;
  notes?: string;
}

export interface FinancialAnalyticsParams {
  property_ids?: string[];
  start_date?: string;
  end_date?: string;
  group_by?: string;
}

export interface FinancialAnalyticsResponse {
  data: Record<string, any>;
  metrics: Record<string, number>;
}

// Types for Owner
export interface Owner {
  id: string;
  user_id: string;
  company_name?: string;
  tax_id?: string;
  primary_address?: string;
  city?: string;
  state?: string;
  country?: string;
  zip_code?: string;
  bank_details?: Record<string, any>;
  preferred_communication?: string;
  notification_preferences?: Record<string, any>;
  documents?: string[];
  notes?: string;
  is_active: boolean;
  has_signed_agreement: boolean;
  agreement_date?: string;
  payment_schedule?: string;
  commission_rate?: number;
  created_at: string;
  updated_at: string;
}

export interface OwnerCreate {
  user_id: string;
  company_name?: string;
  tax_id?: string;
  primary_address?: string;
  city?: string;
  state?: string;
  country?: string;
  zip_code?: string;
  bank_details?: Record<string, any>;
  preferred_communication?: string;
  notification_preferences?: Record<string, any>;
  documents?: string[];
  notes?: string;
  is_active?: boolean;
  has_signed_agreement?: boolean;
  agreement_date?: string;
  payment_schedule?: string;
  commission_rate?: number;
}

export interface OwnerUpdate {
  company_name?: string;
  tax_id?: string;
  primary_address?: string;
  city?: string;
  state?: string;
  country?: string;
  zip_code?: string;
  bank_details?: Record<string, any>;
  preferred_communication?: string;
  notification_preferences?: Record<string, any>;
  documents?: string[];
  notes?: string;
  is_active?: boolean;
  has_signed_agreement?: boolean;
  agreement_date?: string;
  payment_schedule?: string;
  commission_rate?: number;
}

export interface OwnerWithDetails extends Owner {
  properties_count: number;
  total_revenue: number;
  pending_payments: number;
}

// Types for Investment
export enum InvestmentStatus {
  ACTIVE = "active",
  PENDING = "pending",
  CLOSED = "closed",
  CANCELLED = "cancelled"
}

export enum InvestmentType {
  FULL_OWNERSHIP = "full_ownership",
  PARTIAL_OWNERSHIP = "partial_ownership",
  LOAN = "loan",
  EQUITY = "equity",
  OTHER = "other"
}

export interface Investment {
  id: string;
  property_id: string;
  investor_id: string;
  investment_type: InvestmentType;
  status: InvestmentStatus;
  amount: number;
  ownership_percentage?: number;
  expected_return_rate?: number;
  start_date: string;
  end_date?: string;
  terms?: string;
  payment_schedule?: string;
  documents?: string[];
  actual_return?: number;
  roi?: number;
  notes?: string;
  custom_data?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface InvestmentCreate {
  property_id: string;
  investor_id: string;
  investment_type: InvestmentType;
  amount: number;
  ownership_percentage?: number;
  expected_return_rate?: number;
  start_date: string;
  end_date?: string;
  terms?: string;
  payment_schedule?: string;
  documents?: string[];
  notes?: string;
  custom_data?: Record<string, any>;
}

export interface InvestmentUpdate {
  investment_type?: InvestmentType;
  status?: InvestmentStatus;
  amount?: number;
  ownership_percentage?: number;
  expected_return_rate?: number;
  start_date?: string;
  end_date?: string;
  terms?: string;
  payment_schedule?: string;
  documents?: string[];
  actual_return?: number;
  roi?: number;
  notes?: string;
  custom_data?: Record<string, any>;
}

export interface InvestmentWithDetails extends Investment {
  property_name: string;
  property_address: string;
  investor_name: string;
  investor_email: string;
  current_value: number;
  current_roi: number;
}

// Types for Sara AI assistant
export interface Message {
  role: string;
  content: string;
  created_at?: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title?: string;
  messages: Message[];
  created_at: string;
  updated_at: string;
}

export interface ConversationCreate {
  title?: string;
  initial_message: string;
}

export interface ConversationUpdate {
  title?: string;
}

export interface MessageCreate {
  content: string;
}

export interface SaraResponse {
  message: Message;
  context?: Record<string, any>;
  suggested_actions?: string[];
}

export interface SaraContextQuery {
  user_id: string;
  query: string;
  context_type?: string;
}