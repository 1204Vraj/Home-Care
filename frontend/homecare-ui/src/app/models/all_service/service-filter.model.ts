export interface ServiceFilterModel {
  search?: string;
  pageNumber?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: string;
  subCategoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  isActive?: boolean;
  commission?: number;
}
