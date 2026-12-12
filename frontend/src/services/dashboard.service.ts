import type { DashboardSummary } from '@/types/models';
import type { APIResponse } from '@/types/api';
import { api } from './api';

export const dashboardService = {
  async summary(): Promise<DashboardSummary> {
    const { data } = await api.get<APIResponse<DashboardSummary>>('/dashboard/summary');
    return data.data;
  },
};
