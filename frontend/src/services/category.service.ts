import type { Category } from '@/types/models';
import type { APIResponse } from '@/types/api';
import { api } from './api';

export interface CategoryInput {
  name: string;
  description?: string;
  sticker: string;
}

export const categoryService = {
  async list(): Promise<Category[]> {
    const { data } = await api.get<APIResponse<Category[]>>('/categories');
    return data.data;
  },
  async create(input: CategoryInput): Promise<Category> {
    const { data } = await api.post<APIResponse<Category>>('/categories', input);
    return data.data;
  },
  async update(id: string, input: Partial<CategoryInput>): Promise<Category> {
    const { data } = await api.put<APIResponse<Category>>(`/categories/${id}`, input);
    return data.data;
  },
  async delete(id: string): Promise<void> {
    await api.delete(`/categories/${id}`);
  },
};
