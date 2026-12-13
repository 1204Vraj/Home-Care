export interface AssignedServiceItem {
  bookingId: number;
  serviceName: string;
  customerName: string;
  slotDate: string;
  slotTime: string;
  serviceAddress: string;
  bookingStatus: string;
}

export interface AssignedServicesRequest {
  pageNumber: number;
  pageSize: number;
  sortBy?: string | null;
  sortDirection?: string | null;
  date?: string | null;       // yyyy-MM-dd
  time?: string | null;       // HH:mm  (one of the 4 fixed slots)
  bookingStatus?: number | null; // 0=Pending 1=Confirmed 2=Completed 3=Cancelled
}

export interface AssignedServicesPagedResult {
  items: AssignedServiceItem[];
  totalCount: number;
}
