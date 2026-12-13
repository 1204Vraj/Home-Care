export interface CreateServiceRequest {
  serviceName: string;
  serviceSubCategoryId: number;
  durationMinutes: number;
  price: number;
  commission: number;
  isActive: boolean;
  serviceIncludes: string[];
  serviceExcludes: string[];
}