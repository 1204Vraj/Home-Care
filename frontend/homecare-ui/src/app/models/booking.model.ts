import { Address } from './address.model';
import { SelectedSlot } from './slot.model';

export enum PaymentMethod {
  Cash = 0,
  Card = 1,
}

export interface CreateBookingRequest {
  serviceId: number;
  addressId: number;
  slotDate: string;
  slotTime: string;
  paymentMethod: PaymentMethod;
  couponCode?: string;
  reservationId: number;
}

export interface BookingResponse {
  durationMinutes: number;
  id: number;
  serviceId: number;
  serviceName: string;
  slotDate: string;
  slotTime: string;
  displaySlot: string;
  addressLine: string;
  houseNumber: string;
  landmark?: string;
  city?: string;
  state?: string;
  servicePrice: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  appliedCouponCode?: string;
  discountPercent?: number;
  bookingStatus: string;
  paymentMethod: string;
  paymentStatus: string;
  paidAmount: number;
  paidAt?: string;
  createdAt: string;

  assignedPartnerName?: string | null;
  assignedPartnerRole?: string | null;
  assignedPartnerProfileImageUrl?: string | null;
  assignedPartnerRating?: number | null;
  assignedPartnerTotalReviews?: number | null;
  assignedPartnerPhone?: string | null;
  assignmentStatusLabel?: string;
}

export interface CheckoutSummary {
  serviceId: number;
  serviceName: string;

  servicePrice: number;

  taxPercent: number;
  taxAmount: number;

  discountAmount: number;
  discountPercent?: number;
  appliedCouponCode?: string | null;

  totalAmount: number;

  availableOffers: Offer[];
}

export interface Offer {
  id: number;
  code: string;
  codeDescription: string;
  discountPercent: number;
  appliedCount: number;
  isActive: boolean;
}

export interface AvailableOffer {
  id: number;
  code: string;
  codeDescription: string;
  isAlreadyUsed: boolean;
  unavailableReason: string | null;
}

export interface ReserveSlotRequest {
  serviceId: number;
  slotDate: string;
  slotTime: string;
}

export interface ReserveSlotResponse {
  reservationId: number;
  expiresAt: string;
}

export interface ReleaseSlotRequest {
  serviceId: number;
  slotDate: string;
  slotTime: string;
}

export interface CheckoutState {
  serviceId: number;
  selectedAddress: Address | null;
  selectedSlot: SelectedSlot | null;
  selectedPaymentValue: number | null;
  appliedCoupon: string | null;
  totalAmount: number;
  selectedPaymentDisplayName: string | null;
}
export interface BookingCountByServiceTypeDto {
    serviceTypeId: number;
    bookingCount: number;
  }
  
export type BookingStatusLabel = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
export type BookingTab = 'upcoming' | 'completed';

// Mirrors MyBookingsResponseDto from backend
export interface BookingDto {
  id: number;
  slotDate: string;        // "YYYY-MM-DD"  (DateOnly serialised as string)
  slotTime: string;        // "HH:MM:SS"    (TimeOnly serialised as string)
  serviceId: number;
  serviceName: string;
  serviceDuration: number;
  servicePrice: number;
  bookingStatus: number;   // 0=Pending 1=Confirmed 2=Completed 3=Cancelled
  bookingStatusLabel: BookingStatusLabel;
  address: string;
  totalAmount: number;
  assignedPartnerId: number | null;
  servicePartnerName: string | null;
  servicePartnerRole: string | null;
  servicePartnerProfileImage: string | null;
  servicePartnerMobileNumber: string | null;
}

// Mirrors MyBookingsReceiptResponseDto from backend
export interface BookingReceiptDto {
  bookingId: number;
  serviceName: string;
  serviceDuration: number;
  slotDate: string;
  slotTime: string;
  address: string;
  appliedCouponCode: string | null;
  servicePrice: number;
  discountAmount: number;
  discountPercent: number;
  taxAmount: number;
  totalAmount: number;
  bookingStatus: string;
  paymentStatus: 'Paid' | 'Pending';   
  paymentMethod: 'Cash' | 'Card';     
  servicePartnerName: string | null;
  servicePartnerRole: string | null;
  servicePartnerProfileImage: string | null;
  servicePartnerMobileNumber: string | null;
  createdAt: string;
}

// Mirrors PagedResult<T>
export interface PagedResultBooking<T> {
  items: T[];
  totalCount: number;
}