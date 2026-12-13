export interface Service {
  imageUrl?: any;
  description?: any;
  id: number;
  serviceName: string;
  durationMinutes: number;
  price: number;
  commission: number;
  serviceIncludes: string[] | null;
  serviceExcludes: string[] | null;
  subCategoryId: number;
  subCategoryName: string;
  isActive: boolean;
  isDeleted: boolean;
  serviceSubCategoryId?: number | string;
}