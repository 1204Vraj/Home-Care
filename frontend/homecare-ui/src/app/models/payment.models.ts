export interface ConfirmCardPaymentRequest {
  bookingId: number;
  paymentIntentId: string;
}

export interface CardPaymentIntentResponse {
  bookingId: number;
  paymentId: number;
  paymentIntentId: string;
  clientSecret: string;
  amount: number;
  currency: string;
}

export interface PaymentConfirmResponse {
  bookingId: number;
  paymentId: number;
  paymentStatus: string;
  bookingStatus: string;
  paidAt: string;
  message: string;
}
