export interface OtherPayment extends Record<string, unknown> {
  paymentId: number;
  transactionId: string;
  serviceName: string;
  amount: number;
  paymentMethod: number;
}

export interface PaymentDetails {
  paymentId: number;
  userName: string;
  transactionId: string;
  mobileNumber: string;
  serviceName: string;
  serviceId: number;
  amount: number;
  paymentMethod: number;
  paymentType: string;
  paidAt: string;
  otherPayments: OtherPayment[];
}
