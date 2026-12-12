import type { Product } from '@/types/models';
import type { APIResponse, PaginatedResponse } from '@/types/api';
import { api } from './api';

export interface ProductListParams {
  search?: string | undefined;
  categoryId?: string | undefined;
  isAvailable?: boolean | undefined;
  page?: number;
  limit?: number;
  sort?: 'name' | 'createdAt' | 'currentPrice';
  order?: 'asc' | 'desc';
}

export interface ProductCreateInput {
  name: string;
  description?: string;
  categoryId: string;
  currentPrice: string;
  isAvailable?: boolean;
}

export const productService = {
  async list(params: ProductListParams): Promise<PaginatedResponse<Product>> {
    const { data } = await api.get<PaginatedResponse<Product>>('/products', {
      params: {
        ...params,
        isAvailable: params.isAvailable,
      },
    });
    return data;
  },
  async get(id: string): Promise<Product> {
    const { data } = await api.get<APIResponse<Product>>(`/products/${id}`);
    return data.data;
  },
  async getByItemNumber(itemNumber: string): Promise<Product> {
    const { data } = await api.get<APIResponse<Product>>(`/products/item/${encodeURIComponent(itemNumber)}`);
    return data.data;
  },
  async create(input: ProductCreateInput): Promise<Product> {
    const { data } = await api.post<APIResponse<Product>>('/products', input);
    return data.data;
  },
  async update(id: string, input: { name?: string; description?: string | null; categoryId?: string }): Promise<Product> {
    const { data } = await api.put<APIResponse<Product>>(`/products/${id}`, input);
    return data.data;
  },
  async updatePrice(id: string, currentPrice: string): Promise<Product> {
    const { data } = await api.patch<APIResponse<Product>>(`/products/${id}/price`, { currentPrice });
    return data.data;
  },
  async updateAvailability(id: string, isAvailable: boolean): Promise<Product> {
    const { data } = await api.patch<APIResponse<Product>>(`/products/${id}/availability`, { isAvailable });
    return data.data;
  },
  async delete(id: string): Promise<void> {
    await api.delete(`/products/${id}`);
  },
};
