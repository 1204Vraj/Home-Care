export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}
export interface ServiceImage {
  id: number;
  imageUrl: string;
}

export interface ServiceModel {
  id: number;
  serviceName: string;
  serviceSubCategoryId: number;
  serviceSubCategoryName?: string;
  subCategoryName: string;
  durationMinutes: number;
  price: number;
  commission: number;
  isActive: boolean;
  serviceIncludes: string[];
  serviceExcludes: string[];
  serviceImages: ServiceImage[];
  categoryName: string;
  serviceTypeName: string;
    categoryId: number; 
}

// Response shape from POST /api/Services/list
export interface PagedServiceResult {
  items: ServiceModel[];
  totalCount: number;
}

// Request body for POST /api/Services/list
export interface ServiceListRequest {
  pageNumber?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: string;
  search?: string;
  // Broadest scope filter — maps to the new backend ServiceTypeId filter.
  // When set, count and results are scoped to this service type only.
  serviceTypeId?: number;
  subCategoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  isActive?: boolean;
  commission?: number;
}
