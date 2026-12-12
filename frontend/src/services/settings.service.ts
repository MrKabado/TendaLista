import type { StoreSettings } from '@/types/models';
import type { APIResponse } from '@/types/api';
import { api } from './api';

export const settingsService = {
  async get(): Promise<StoreSettings> {
    const { data } = await api.get<APIResponse<StoreSettings>>('/settings');
    return data.data;
  },
  async update(input: StoreSettings): Promise<StoreSettings> {
    const { data } = await api.put<APIResponse<StoreSettings>>('/settings', input);
    return data.data;
  },
};
