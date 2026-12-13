export interface ServiceType {
  id: number;
  name: string;
  imageUrl: string | null;
  isActive: boolean;
  isDeleted?: boolean;
  createdAt?: string;    
  updatedAt?: string | null;  
}