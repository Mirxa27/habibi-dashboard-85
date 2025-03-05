import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { ApiError } from '@/api/client';

interface QueryProviderProps {
  children: React.ReactNode;
}

/**
 * Query provider component for React Query
 * Configures the QueryClient with error handling and other settings
 */
export const QueryProvider: React.FC<QueryProviderProps> = ({ children }) => {
  const { toast } = useToast();

  // Create a query client with custom error handling
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          // Don't retry on 401, 403, 404 errors
          if (error instanceof ApiError) {
            if ([401, 403, 404].includes(error.status)) {
              return false;
            }
          }
          
          // Retry up to 2 times for other errors
          return failureCount < 2;
        },
        onError: (error: unknown) => {
          // Display toast for API errors
          if (error instanceof ApiError) {
            toast({
              title: 'Error',
              description: error.message || 'An error occurred while fetching data',
              variant: 'destructive',
            });
          } else if (error instanceof Error) {
            toast({
              title: 'Error',
              description: error.message || 'An unknown error occurred',
              variant: 'destructive',
            });
          }
        }
      },
      mutations: {
        onError: (error: unknown) => {
          // Display toast for API errors
          if (error instanceof ApiError) {
            toast({
              title: 'Operation Failed',
              description: error.message || 'An error occurred while performing this operation',
              variant: 'destructive',
            });
          } else if (error instanceof Error) {
            toast({
              title: 'Operation Failed',
              description: error.message || 'An unknown error occurred',
              variant: 'destructive',
            });
          }
        }
      }
    }
  });

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

export default QueryProvider;