export interface CustomerBookingFilter {
  serviceType?: string;
  date?: string;
  time?: string;
  fromAmount?: number;
  toAmount?: number;
  paymentMethod?: string;
  status?: string;
}
