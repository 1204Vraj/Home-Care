import { CustomerStatusType, SortOrderType } from '../shared/constants/customer.constants';

export interface GetCustomersRequest {
  pageNumber: number;
  pageSize: number;
  sortBy?: string;
  sortDirection?: SortOrderType;
  minBookings?: number | null;
  maxBookings?: number | null;
  status?: CustomerStatusType | null;
}

export interface CustomerListItem extends Record<string, unknown> {
  id: number;
  name: string;
  contactNumber: string;
  email: string;
  pendingBookings: number;
  totalBookings: number;
  status: CustomerStatusType;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}
