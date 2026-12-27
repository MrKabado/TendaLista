import type { ProductListParams } from '@/services/product.service';

export const queryKeys = {
  catalogProducts: (params: { search: string; categoryId?: string; page: number; limit: number }) =>
    ['products', 'catalog', params] as const,
  productVersion: ['products', 'version'] as const,
  adminProducts: (params: ProductListParams) => ['products', 'admin', params] as const,
  categories: (search = '') => ['categories', 'list', search] as const,
  storeSettings: ['settings', 'store'] as const,
  dashboardSummary: ['dashboard', 'summary'] as const,
};
