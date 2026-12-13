export interface SubCategory {
  id: number;
  name: string;
  categoryId: number;
  isActive: boolean;
  isDeleted?: boolean;
}