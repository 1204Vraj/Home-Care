export interface AdminCustomerDetail {
    id: number;
    name: string;
    email: string;
    contactNumber: string;
    status: 'Active' | 'Inactive' | 'Blocked';
    createdAt: string;
    totalBookings: number;
    pendingBookings: number;
  }
  
  export interface AssignedExpert {
    id: number;
    name: string | null;
    profileImageUrl: string | null;
    isVerified: boolean;
    contactNumber: string | null;
  }
  
  export interface AdminBookingGridItem {
    id: number;
    serviceId: number;
    serviceName: string | null;
    serviceType: string;
    assignedExpert: AssignedExpert | null;
    address: string;
    date: string;
    time: string;
    dateTime: string | null;
    amount: number;
    paymentMethod: string | null;
    bookingStatus: string | null;
    status: string | null;
    isExpertAssigned: boolean;
    canTakeAction: boolean;
    bookingStatusValue: number;
    paymentMethodValue: number | null;
  }
  
  export interface BookingFilterRequest {
    pageNumber: number;
    pageSize: number;
    sortColumn?: string;
    sortDirection?: string;
    serviceType?: string;
    date?: string;
    time?: string;
    fromAmount?: number;
    toAmount?: number;
    paymentMethod?: string;
    status?: string;
  }
  
  export interface CustomerBookingFilter {
    serviceType?: string;
    date?: string;
    time?: string;
    fromAmount?: number;
    toAmount?: number;
    paymentMethod?: string;
    status?: string;
  }
  
  export interface AvailableExpert {
    id: number;
    fullName: string;
    profileImageUrl: string | null;
    serviceType: string | null;
    isVerified: boolean;
    phoneNumber: string | null;
  }

  export interface ApiPagedResponse<T> {
    items: T[];
    totalCount: number;
  }