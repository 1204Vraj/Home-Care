export interface CreateCategoryRequest {
  serviceTypeId: number;
  name: string;
}

export interface CreateSubCategoryRequest {
  categoryId: number;
  name: string;
}

export interface Category {
  id: number;
  name: string;
  serviceTypeId: number;
  isActive: boolean;
}

export interface SubCategory {
  id: number;
  name: string;
  categoryId: number;
  isActive: boolean;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}