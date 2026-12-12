export interface APIResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: unknown[];
  pagination?: Pagination;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> extends APIResponse<T[]> {
  pagination: Pagination;
}
