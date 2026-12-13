export interface GetServicePartnersRequest {
  pageNumber: number;
  pageSize: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  serviceTypeId?: number | null;
  minJobsCompleted?: number | null;
  maxJobsCompleted?: number | null;
  status?: "Active" | "Inactive" | "Pending" | "Rejected" | null | undefined;
}

export interface ServicePartnerListItem extends Record<string, unknown> {
  id: number;
  fullName: string;
  mobile: string;
  email: string;
  permanentAddress: string;
  serviceType: string;
  jobsCompleted: number;
  status: "Active" | "Inactive" | "Pending" | "Rejected";
  statusDisplay?: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}
