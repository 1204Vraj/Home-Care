export const APP_ROUTES = {
  AUTH: {
    ROOT: 'auth',
    LOGIN: 'admin/login',
    FORGOT_PW: 'forgot-password',
    RESET_PW: 'reset-password',
  },

  ADMIN: {
    ROOT: 'admin',
    DASHBOARD: 'dashboard',
    MASTER_DATA: 'master-data',
    SERVICES: 'services',
    SERVICE_DETAIL: 'services/:id',
    OFFERS: 'offers',
    BOOKINGS: 'bookings',
    PAYMENTS: 'payments',
    PAYMENT_DETAILS: ':id',
    SUPPORT: 'support',
    PROFILE: 'profile',

    USERS: {
      ROOT: 'users',
      CUSTOMERS: 'customers',
      CUSTOMER_DETAIL: 'customers/:id',
      PARTNERS: 'partners',
      PARTNERS_DETAIL:'partners-detail/:id',
      ADMINS: 'admin-users',
    },
  },

  CUSTOMER: {
    ROOT: 'customer',
    HOME: 'home',
    SERVICES: 'services',
    SERVICE_TYPE_MAIN: 'service-type-main',
    SERVICE_DETAIL: 'service-detail',
    SERVICE_DISCOVERY: 'service-discovery',
    SERVICE_DETAILS: 'service-details',
    CHECKOUT: 'checkout',
    PAYMENT: 'payment',
    PAYMENT_SUCCESS: 'payment-success',
    BOOKINGS: 'bookings',
    PROFILE: 'profile',
    CONTACT: 'contact',
  },

  PARTNER: {
    ROOT: 'partner',
    SIGNUP: 'signup',
    THANK_YOU: 'thank-you',
    ONBOARDING: 'onboarding',
  },

  CUSTOMER_AUTH: {
    ROOT: 'customer',
    SIGN_IN: 'sign-in',
    OTP_VERIFY: 'otp-verify',
  },
} as const;
