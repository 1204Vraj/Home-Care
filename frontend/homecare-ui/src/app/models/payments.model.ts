export interface PaymentTransaction {
    paymentId: number;
    userName: string;
    transactionId: string;
    mobileNumber: string;
    serviceName: string;
    amount: number;
    paymentMethod: string;
  }
  
  export interface PaymentsRequest {
    pageNumber: number;
    pageSize: number;
    sortBy?: string;
    sortDirection?: string;
    search?: string;
    amountMin?: number | null;
    amountMax?: number | null;
    paymentMethod?: number | null;
  }