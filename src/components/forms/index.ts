// Export all form components
export { PropertyForm } from './PropertyForm';
export { UserForm } from './UserForm';
export { BookingManagementForm } from './BookingManagementForm';

// Re-export common validation utilities
export { z } from 'zod';

// Common validation patterns
export const commonValidation = {
  email: z.string().email('Please enter a valid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
  phone: z.string()
    .regex(/^[+]?[\d\s\-()]{10,}$/, 'Please enter a valid phone number'),
  positiveNumber: z.number().min(0, 'Must be a positive number'),
  requiredString: (fieldName: string) => 
    z.string().min(1, `${fieldName} is required`),
  optionalString: z.string().optional(),
  dateRange: (field1: string, field2: string) => 
    z.object({
      [field1]: z.date(),
      [field2]: z.date(),
    }).refine((data) => data[field2] > data[field1], {
      message: `${field2} must be after ${field1}`,
      path: [field2],
    }),
};