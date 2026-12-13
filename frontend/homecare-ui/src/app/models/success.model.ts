export interface BookingConfirmation {
  bookingId: string;
  bookingStatus: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  paymentStatus: 'Pending' | 'Paid' | 'Failed';

  serviceName: string;
  serviceCategoryName: string;
  durationMinutes: number;

  assignedPartnerName: string | null;
  assignedPartnerRole: string | null;
  assignedPartnerProfileImageUrl: string | null;
  assignedPartnerRating: number | null;
  assignedPartnerTotalReviews: number | null;
  assignedPartnerPhone: string | null;
  assignmentStatusLabel: string;

  totalAmountPaid: number;
  currencySymbol: string;

  fullAddress: string;
  slotDate: string;
  slotTime: string;
}
