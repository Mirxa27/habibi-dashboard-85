import { ApiClient } from '../client';
import { Owner, OwnerCreate, OwnerUpdate } from '../types';

export const OwnerService = {
  async getOwners(params: { skip?: number; limit?: number } = {}): Promise<Owner[]> {
    return ApiClient.get<Owner[]>('/owners', params);
  },

  async getOwner(id: string): Promise<Owner> {
    return ApiClient.get<Owner>(`/owners/${id}`);
  },

  async createOwner(payload: OwnerCreate): Promise<Owner> {
    return ApiClient.post<Owner>('/owners', payload);
  },

  async updateOwner(id: string, payload: OwnerUpdate): Promise<Owner> {
    return ApiClient.put<Owner>(`/owners/${id}`, payload);
  },

  async deleteOwner(id: string): Promise<Owner> {
    return ApiClient.delete<Owner>(`/owners/${id}`);
  },
};

export default OwnerService;

