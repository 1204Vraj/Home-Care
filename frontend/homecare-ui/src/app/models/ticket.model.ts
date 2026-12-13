export interface Ticket {
    ticketId: number;
    userName: string;
    email: string;
    mobile: string;
    description: string;
    submissionDate: string;
    [key: string]: unknown;
  }