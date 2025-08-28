// Export API client and types
export { ApiClient, ApiError } from './client';
export * from './types';

// Export all services
export { AuthService } from './auth/authService';
export { PropertyService } from './properties/propertyService';
export { BookingService } from './bookings/bookingService';
export { FinancialService } from './financial/financialService';
export { InvestmentService } from './investments/investmentService';
export { OwnerService } from './owners/ownerService';
export { UserService } from './users/userService';
export { PaymentService } from './payments/paymentService';
export { SaraService } from './sara/saraService';
export { AdminService } from './admin/adminService';

// Export API configuration
export * from './config';