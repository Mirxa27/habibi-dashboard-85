import { ApiClient } from '../client';
import { 
  Property, 
  PropertyCreate, 
  PropertyUpdate, 
  PropertyFilter,
  UnavailableDate,
  UnavailableDateCreate
} from '../types';

/**
 * Service for handling property operations
 */
export const PropertyService = {
  /**
   * Get all properties with optional filtering by owner
   */
  async getProperties(params: { 
    skip?: number; 
    limit?: number;
    owner_id?: string;
  } = {}): Promise<Property[]> {
    return ApiClient.get<Property[]>('/properties', params);
  },
  
  /**
   * Get property by ID
   */
  async getProperty(id: string): Promise<Property> {
    return ApiClient.get<Property>(`/properties/${id}`);
  },
  
  /**
   * Create a new property
   */
  async createProperty(property: PropertyCreate): Promise<Property> {
    return ApiClient.post<Property>('/properties', property);
  },
  
  /**
   * Update property by ID
   */
  async updateProperty(id: string, property: PropertyUpdate): Promise<Property> {
    return ApiClient.put<Property>(`/properties/${id}`, property);
  },
  
  /**
   * Delete property by ID
   */
  async deleteProperty(id: string): Promise<Property> {
    return ApiClient.delete<Property>(`/properties/${id}`);
  },
  
  /**
   * Search properties with filters
   */
  async searchProperties(
    filters: PropertyFilter,
    params: { skip?: number; limit?: number } = {}
  ): Promise<Property[]> {
    return ApiClient.post<Property[]>('/properties/search', {
      ...filters,
      ...params,
    });
  },
  
  /**
   * Get featured properties
   */
  async getFeaturedProperties(limit: number = 6): Promise<Property[]> {
    return ApiClient.get<Property[]>('/properties/featured', { limit });
  },
  
  /**
   * Create an unavailable date range for a property
   */
  async createUnavailableDate(data: UnavailableDateCreate): Promise<UnavailableDate> {
    return ApiClient.post<UnavailableDate>('/properties/unavailable-dates', data);
  },
  
  /**
   * Delete an unavailable date range
   */
  async deleteUnavailableDate(id: string): Promise<UnavailableDate> {
    return ApiClient.delete<UnavailableDate>(`/properties/unavailable-dates/${id}`);
  }
};

export default PropertyService;