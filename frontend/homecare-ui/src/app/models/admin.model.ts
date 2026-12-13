export interface AdminUser {
    id: number;
    name: string;
    email: string;
    mobileNumber: string;
    isActive: boolean;
  }
  
  export interface AdminListResponse {
    id: number;
    name: string;
    email: string;
    isActive: boolean;
    [key: string]: unknown;
  }
  
  export interface CreateAdminRequest {
    name: string;
    mobileNumber: string;
    email: string;
    password: string;
    confirmPassword: string;
  }
  
  export interface UpdateAdminRequest {
    name: string;
    mobileNumber: string;
    email: string;
  }
  
  export interface PagedResult<T> {
    items: T[];
    totalCount: number;
  }
  
  export interface ApiResponse<T> {
    success: boolean;
    statusCode: number;
    message: string;
    data: T;
  }
  
  export interface AdminFilterRequest {
    pageNumber: number;
    pageSize: number;
    sortBy?: string;
    sortDirection?: string;
    isActive?: boolean | null;
  }