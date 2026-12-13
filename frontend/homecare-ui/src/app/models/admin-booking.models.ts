// src/app/models/admin-booking.models.ts

export interface CustomerBookingFilterRequest {
  pageNumber: number;
  pageSize: number;
  sortBy?: string;
  sortDirection?: string;
  serviceType?: string;
  date?: string | null;
  time?: string | null;
  minBookings?: number | null;
  maxBookings?: number | null;
  minAmount?: number | null;
  maxAmount?: number | null;
  paymentMethod?: number | null;
  bookingStatus?: number | null | undefined;
}

export interface CustomerBookingSummaryDto {
  customerId: number;
  customerName: string;
  mobileNumber: string;
  email: string;
  address: string;
  totalBookedServices: number;
  totalBookingAmount: number;
  paymentMethod: string;
}

export interface CustomerBookingDetailDto {
  bookingId: number;
  serviceName: string;
  serviceType: string;
  slotDate: string;
  slotTime: string;
  assignedExpert: string;
  expertPhotoUrl?: string;
  servicePartnerId: number| null;
  bookingStatus: string;
  paymentMethod: string;
  totalAmount: number;
  canTakeAction: boolean;
    contactNumber: string;
}

export interface CustomerBookingSummaryDto extends Record<string, unknown> {
  customerId: number;
  customerName: string;
  mobileNumber: string;
  email: string;
  address: string;
  totalBookedServices: number;
  totalBookingAmount: number;
  paymentMethod: string;
}

export interface AvailablePartnerDto {
  id: number;
  fullName: string;
  profileImageUrl: string | null;
  serviceType: string | null;
}

export const SERVICE_TYPE_FILTER_PAGE_SIZE: number = 5;

export interface NewBookingSignalRPayload {
  customerId: number;
  paymentMethod: string;
  totalAmount: number;
  slotDate: string;
  slotTime: string;
   bookingId: number;       
  serviceType: string;
}

export interface DetailRowState {
  items: CustomerBookingDetailDto[];
  currentPage: number;
  totalCount: number;
  isLoading: boolean;
  isLastPage: boolean;
}
