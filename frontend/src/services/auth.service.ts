import { api } from './api';
import type { APIResponse } from '@/types/api';
import type { User } from '@/types/models';

export interface LoginResult { token: string; admin: User }

export const authService = {
  async login(password: string) {
    const { data } = await api.post<APIResponse<LoginResult>>('/auth/login', { password });
    return data.data;
  },
  async me() {
    const { data } = await api.get<APIResponse<User>>('/auth/me');
    return data.data;
  },
  async logout() {
    await api.post('/auth/logout');
  },
};
