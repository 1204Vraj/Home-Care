export const ADMIN_BOOKING_ENDPOINTS = {
  SUMMARIES: 'admin/bookings/summaries',
  DETAILS: (customerId: number) => `admin/bookings/details/${customerId}`,
  DELETE_CUSTOMER: (customerId: number) => `admin/bookings/customer/${customerId}`,
  CHANGE_EXPERT: (bookingId: number) => `admin/bookings/${bookingId}/expert`,
  COMPLETE: (bookingId: number) => `admin/bookings/${bookingId}/complete`,
  CANCEL: (bookingId: number) => `admin/bookings/${bookingId}/cancel`,
  DELETE_BOOKING: (bookingId: number) => `admin/bookings/${bookingId}`,
  AVAILABLE_PARTNERS: (bookingId: number | null) => `admin/bookings/${bookingId}/available-partners`,
  ALL_PARTNERS: 'admin/bookings/all-partners',
} as const;

export const BOOKING_STATUS_LABELS: Record<string, { label: string; cssClass: string }> = {
  Pending: { label: 'Pending', cssClass: 'badge-pending' },
  Completed: { label: 'Completed', cssClass: 'badge-completed' },
  Cancelled: { label: 'Cancelled', cssClass: 'badge-cancelled' },
  Confirmed: { label: 'Confirmed', cssClass: 'badge-confirmed' },
};

export const PAYMENT_METHOD_OPTIONS = [
  { label: 'Cash', value: 0 },
  { label: 'Card', value: 1 },
];

export const BOOKING_STATUS_OPTIONS = [
  { label: 'Pending', value: 0 },
  { label: 'Confirmed', value: 1 },
  { label: 'Completed', value: 2 },
  { label: 'Cancelled', value: 3 },
];

export const ALL_OPTION_VALUE: number = -1;

export const ALL_OPTION: { label: string; value: number } = {
  label: 'All',
  value: ALL_OPTION_VALUE,
};

export const SIGNALR_HUB_URL = 'http://localhost:5081/hubs/booking'; 
export const SIGNALR_JOIN_METHOD = 'JoinAdminRoom';
export const SIGNALR_EVENT_NAME = 'NewBookingReceived';
