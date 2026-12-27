export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN';
}

export interface Category {
  id: string;
  name: string;
  description?: string | null;
  sticker: string;
  productCount?: number;
  _count?: { products: number };
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  id: string;
  itemNumber: string;
  name: string;
  description?: string | null;
  categoryId: string;
  category: Category;
  previousPrice?: string | null;
  currentPrice: string;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductListVersion {
  version: number;
  updatedAt: string;
}

export interface StoreSettings {
  id?: number;
  storeName: string;
  description: string;
  contactNumber?: string | null;
  address?: string | null;
}

export interface DashboardSummary {
  totalProducts: number;
  totalCategories: number;
  availableProducts: number;
  unavailableProducts: number;
  recentlyAdded: Product[];
  recentlyUpdated: Product[];
}
