export interface ServiceType {
  id: number;
  name: string;
  imageUrl: string | null;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

export interface CreateServiceTypeRequest {
  name: string;
  image?: File | null;
}

export interface UpdateServiceTypeRequest {
  name: string;
  image?: File | null;
  removeImage?: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}