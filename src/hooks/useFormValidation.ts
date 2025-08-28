import { useForm, UseFormProps, FieldValues, UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from '@/components/ui/use-toast';

interface UseFormValidationOptions<T extends FieldValues> extends UseFormProps<T> {
  schema: z.ZodSchema<T>;
  onSubmit: (data: T) => Promise<void>;
  successMessage?: string;
  errorMessage?: string;
}

interface UseFormValidationReturn<T extends FieldValues> extends UseFormReturn<T> {
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  isSubmitting: boolean;
}

export function useFormValidation<T extends FieldValues>({
  schema,
  onSubmit,
  successMessage,
  errorMessage,
  ...formOptions
}: UseFormValidationOptions<T>): UseFormValidationReturn<T> {
  const form = useForm<T>({
    resolver: zodResolver(schema),
    ...formOptions,
  });

  const handleSubmit = async (data: T) => {
    try {
      await onSubmit(data);
      
      if (successMessage) {
        toast({
          title: 'Success',
          description: successMessage,
        });
      }
      
      // Reset form on successful submission if defaultValues are provided
      if (formOptions.defaultValues) {
        form.reset(formOptions.defaultValues);
      }
    } catch (error) {
      console.error('Form submission error:', error);
      
      toast({
        title: 'Error',
        description: errorMessage || 'An error occurred. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return {
    ...form,
    onSubmit: form.handleSubmit(handleSubmit),
    isSubmitting: form.formState.isSubmitting,
  };
}

// Utility function to create async form handlers with loading states
export function createAsyncFormHandler<T extends FieldValues>(
  handler: (data: T) => Promise<void>,
  options?: {
    successMessage?: string;
    errorMessage?: string;
    onSuccess?: () => void;
    onError?: (error: unknown) => void;
  }
) {
  return async (data: T) => {
    try {
      await handler(data);
      
      if (options?.successMessage) {
        toast({
          title: 'Success',
          description: options.successMessage,
        });
      }
      
      options?.onSuccess?.();
    } catch (error) {
      console.error('Async form handler error:', error);
      
      if (options?.errorMessage) {
        toast({
          title: 'Error',
          description: options.errorMessage,
          variant: 'destructive',
        });
      }
      
      options?.onError?.(error);
      throw error; // Re-throw to allow form to handle loading states
    }
  };
}

// Common form validation schemas
export const formSchemas = {
  email: z.string().email('Please enter a valid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
  phone: z.string()
    .regex(/^[+]?[\d\s\-()]{10,}$/, 'Please enter a valid phone number')
    .optional(),
  requiredString: (minLength = 1, maxLength?: number) => {
    let schema = z.string().min(minLength, `Must be at least ${minLength} characters`);
    if (maxLength) {
      schema = schema.max(maxLength, `Must be no more than ${maxLength} characters`);
    }
    return schema;
  },
  positiveNumber: z.number().min(0, 'Must be a positive number'),
  requiredPositiveNumber: z.number().min(1, 'Must be greater than 0'),
  dateInFuture: z.date().refine((date) => date > new Date(), {
    message: 'Date must be in the future',
  }),
  dateRange: <T extends Record<string, Date>>(
    startField: keyof T,
    endField: keyof T
  ) => z.object({
    [startField]: z.date(),
    [endField]: z.date(),
  } as any).refine((data) => data[endField] > data[startField], {
    message: `End date must be after start date`,
    path: [endField as string],
  }),
};