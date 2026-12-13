export interface Category {
  id: number;
  name: string;
  serviceCount?: number;
  serviceTypeId: number;
  isActive: boolean;
  isDeleted?: boolean;
}