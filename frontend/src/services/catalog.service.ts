import type { Category, Product, ProductListVersion } from '@/types/models';
import type { PaginatedResponse } from '@/types/api';
import { api } from './api';

export interface CatalogProductSnapshot extends PaginatedResponse<Product> {
  productVersion: ProductListVersion;
}

export const catalogService = {
  async listCategories(): Promise<Category[]> {
    const { data } = await api.get<{ data: Category[] }>('/categories');
    return data.data;
  },
  async listProducts(params: {
    search?: string | undefined;
    categoryId?: string | undefined;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Product>> {
    const { data } = await api.get<PaginatedResponse<Product>>('/products', {
      params: {
        search: params.search || undefined,
        categoryId: params.categoryId || undefined,
        page: params.page || 1,
        limit: params.limit || 20,
      },
    });
    return data;
  },
  async getProductVersion(): Promise<ProductListVersion> {
    const { data } = await api.get<{ data: ProductListVersion }>('/products/version');
    return data.data;
  },
  async listProductsSnapshot(params: {
    search?: string | undefined;
    categoryId?: string | undefined;
    page?: number;
    limit?: number;
  }): Promise<CatalogProductSnapshot> {
    const productVersion = await this.getProductVersion();
    const products = await this.listProducts(params);
    return { ...products, productVersion };
  },
};
