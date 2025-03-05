import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import PropertyService from '@/api/properties/propertyService';
import { Property, PropertyCreate, PropertyUpdate, PropertyFilter, UnavailableDateCreate } from '@/api/types';

/**
 * Custom hook for property-related queries and mutations
 */
export const useProperties = () => {
  const queryClient = useQueryClient();

  // Get all properties
  const useGetProperties = (params?: { skip?: number; limit?: number; owner_id?: string }) => {
    return useQuery({
      queryKey: ['properties', params],
      queryFn: () => PropertyService.getProperties(params || {}),
    });
  };

  // Get property by ID
  const useGetProperty = (id: string) => {
    return useQuery({
      queryKey: ['property', id],
      queryFn: () => PropertyService.getProperty(id),
      enabled: !!id,
    });
  };

  // Create property
  const useCreateProperty = () => {
    return useMutation({
      mutationFn: (property: PropertyCreate) => PropertyService.createProperty(property),
      onSuccess: () => {
        // Invalidate properties query to refetch
        queryClient.invalidateQueries({
          queryKey: ['properties'],
        });
      },
    });
  };

  // Update property
  const useUpdateProperty = () => {
    return useMutation({
      mutationFn: ({ id, property }: { id: string; property: PropertyUpdate }) => 
        PropertyService.updateProperty(id, property),
      onSuccess: (updatedProperty) => {
        // Update property in cache
        queryClient.setQueryData(['property', updatedProperty.id], updatedProperty);
        
        // Invalidate properties list
        queryClient.invalidateQueries({
          queryKey: ['properties'],
        });
      },
    });
  };

  // Delete property
  const useDeleteProperty = () => {
    return useMutation({
      mutationFn: (id: string) => PropertyService.deleteProperty(id),
      onSuccess: (deletedProperty) => {
        // Remove property from cache
        queryClient.removeQueries({
          queryKey: ['property', deletedProperty.id],
        });
        
        // Invalidate properties list
        queryClient.invalidateQueries({
          queryKey: ['properties'],
        });
      },
    });
  };

  // Search properties
  const useSearchProperties = (filters: PropertyFilter, params?: { skip?: number; limit?: number }) => {
    return useQuery({
      queryKey: ['properties', 'search', filters, params],
      queryFn: () => PropertyService.searchProperties(filters, params || {}),
    });
  };

  // Get featured properties
  const useGetFeaturedProperties = (limit: number = 6) => {
    return useQuery({
      queryKey: ['properties', 'featured', limit],
      queryFn: () => PropertyService.getFeaturedProperties(limit),
    });
  };

  // Create unavailable date
  const useCreateUnavailableDate = () => {
    return useMutation({
      mutationFn: (data: UnavailableDateCreate) => PropertyService.createUnavailableDate(data),
      onSuccess: (_, variables) => {
        // Invalidate property query to refetch with new unavailable date
        queryClient.invalidateQueries({
          queryKey: ['property', variables.property_id],
        });
      },
    });
  };

  // Delete unavailable date
  const useDeleteUnavailableDate = () => {
    return useMutation({
      mutationFn: ({ id, property_id }: { id: string; property_id: string }) => 
        PropertyService.deleteUnavailableDate(id),
      onSuccess: (_, variables) => {
        // Invalidate property query to refetch without deleted unavailable date
        queryClient.invalidateQueries({
          queryKey: ['property', variables.property_id],
        });
      },
    });
  };

  return {
    useGetProperties,
    useGetProperty,
    useCreateProperty,
    useUpdateProperty,
    useDeleteProperty,
    useSearchProperties,
    useGetFeaturedProperties,
    useCreateUnavailableDate,
    useDeleteUnavailableDate,
  };
};

export default useProperties;