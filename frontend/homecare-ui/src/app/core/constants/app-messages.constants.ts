export const APP_MESSAGES = {
  SOMETHING_WENT_WRONG: 'Something went wrong',
  UNAUTHORIZED: 'Unauthorized access',
  INVALID_CREDENTIALS: 'Invalid email or password',

  RESET_LINK_SENT: 'Password reset link has been sent to your email.',
  RESET_PASSWORD_SUCCESS: 'Your password has been reset successfully.',
  PASSWORD_MISMATCH: 'New password and confirm password do not match.',
};

export const STORAGE_KEYS = {
  TOKEN: 'token',
};

export const CUSTOMER_AUTH_MESSAGES = {
  OTP_SENT: 'OTP sent successfully! Please check your email.',
  OTP_SEND_FAILED: 'Something went wrong. Please try again.',
  OTP_VERIFIED: 'Verified successfully! Welcome to HomeCare.',
  OTP_INVALID: 'Invalid or expired OTP. Please try again.',
  OTP_RESENT: 'OTP resent successfully! Please check your email.',
  OTP_RESEND_FAILED: 'Failed to resend OTP. Please try again.',
  OTP_REQUIRED: 'Please enter a 4-digit OTP.',
  EMAIL_NOT_FOUND: 'Email not found. Please go back and sign in again.',
};

export const HEADER_MESSAGES = {
  LOGOUT_SUCCESS: 'You have been logged out successfully.',
  LOGOUT_FAILED: 'Logout failed. Please try again.',
};

export const OFFER_VALIDATION = {
  MIN_DISCOUNT: 0.01,
  MAX_DISCOUNT: 99.99,
};

export const OFFER_MESSAGES = {
  CREATED: 'Offer created successfully.',
  UPDATED: 'Offer updated successfully.',
  DELETED: 'Offer deleted successfully.',

  DELETE_FAILED: 'Failed to delete offer. Please try again.',

  CODE_REQUIRED: 'Coupon code is required.',
  CODE_MAX_LENGTH: 'Coupon code cannot exceed 50 characters.',
  DESC_REQUIRED: 'Description is required.',
  DESC_MAX_LENGTH: 'Description cannot exceed 255 characters.',
  DISCOUNT_REQUIRED: 'Discount percentage is required.',
  DISCOUNT_RANGE: `Discount must be between ${OFFER_VALIDATION.MIN_DISCOUNT}% and ${OFFER_VALIDATION.MAX_DISCOUNT}%.`,
  DISCOUNT_ZERO: 'Discount must be greater than 0 and All fields are required.',
  REQUIRED_ALL: 'All fields are required.',
};

export const SERVICE_PARTNER_SIGNUP_MESSAGES = {
  PROFILE: {
    INVALID_TYPE: 'Only JPG and PNG images are accepted.',
  },

  ATTACHMENT: {
    LIMIT_REACHED: (max: number) => `No files added — the ${max}-file limit has been reached.`,

    PARTIAL_UPLOAD: (added: number, ignored: number, max: number) =>
      `${added} file${added !== 1 ? 's' : ''} uploaded. ` +
      `${ignored} file${ignored !== 1 ? 's' : ''} ignored due to the ${max}-file limit.`,
  },

  SUBMISSION: {
    SUCCESS_MESSAGE: 'Your application has been submitted successfully!',
    SUCCESS_TITLE: 'Application Submitted',
    ERROR_DEFAULT: 'Submission failed. Please try again.',
  },
};

export const OFFER_INPUT_ERRORS = {
  couponCode: {
    required: OFFER_MESSAGES.CODE_REQUIRED,
    maxlength: OFFER_MESSAGES.CODE_MAX_LENGTH,
  },
  description: {
    required: OFFER_MESSAGES.DESC_REQUIRED,
    maxlength: OFFER_MESSAGES.DESC_MAX_LENGTH,
  },
  discount: {
    required: OFFER_MESSAGES.DISCOUNT_REQUIRED,
    min: `Discount must be at least ${OFFER_VALIDATION.MIN_DISCOUNT}%.`,
    max: `Discount cannot exceed ${OFFER_VALIDATION.MAX_DISCOUNT}%.`,
  },
};

export const CONTACT_MESSAGES = {
  INVALID_DATA: 'Invalid data submitted.',
  SERVER_ERROR: 'Server error. Please try again later.',
  CANNOT_CONNECT: 'Cannot connect to server.',
  UNEXPECTED_ERROR: 'Unexpected error occurred.',
  SUCCESS: 'Message sent! We will get back to you soon.',
};
export const BOOKING_MESSAGES = {
  SLOT_REQUIRED: 'Please select both a date and time.',
  SLOT_SAVED: 'Slot saved successfully.',
  PAYMENT_REQUIRED: 'Please select a payment method.',
  PAYMENT_SAVED: 'Payment method saved.',
  BOOKING_SUCCESS: 'Booking confirmed successfully!',
  BOOKING_FAILED: 'Failed to create booking. Please try again.',
};

export const CouponConstants = {
  LABEL_ADD: 'Add',
  LABEL_APPLIED: 'Applied',
  LABEL_VIEW_ALL: 'View All',
  LABEL_SHOW_LESS: 'Show Less',
  SECTION_TITLE: 'Coupons & Offers',
  MODAL_TITLE: 'Coupons & Offers',
  LABEL_USED: 'Used',
};

export const PAYMENT_MESSAGES = {
  TIMER_EXPIRED: 'Payment time expired. Your booking has been cancelled.',
  TIMER_EXPIRED_TITLE: 'Timed Out',

  BOOKING_CANCELLED: 'Booking canceled successfully.',
  BOOKING_AUTO_CANCELLED: 'Your booking has been canceled.',
  INITIATE_FAILED: 'Could not initiate payment.',

  CARD_FAILED: 'Card payment failed.',
  CARD_FAILED_TITLE: 'Payment Failed',
  CONFIRM_FAILED: 'Confirmation failed.',

  SWITCH_CASH_FAILED: 'Failed to switch to Cash.',

  ERROR_TITLE: 'Error',

  STRIPE_SCRIPT_URL: 'https://js.stripe.com/v3/',
  STRIPE_PUBLIC_KEY:
    'pk_test_51TF9lCH8Vlk2K7Qk72eMi0QWTZ88n6ZJcntcW3amHgxqWPfSGhoJPy5o30iHTisKSo7ey1jK9NN3XXnyfRMnEY5B00mZX3uS1y',
};
export const SERVICE_MESSAGES = {
  DETAILS_LOAD_FAILED: 'Failed to load service details. Please try again.',
  RELATED_LOAD_FAILED: 'Failed to load related services.',
  SERVICE_UPDATED:'Service updated successfully.',
  SERVICE_DELETED:'Service added successfully.'
};

export const ADDRESS_MESSAGES = {
  SAVED: 'Address saved successfully',
  UPDATED: 'Address updated successfully',
  DELETED: 'Address deleted successfully!',
  DELETE_FAILED: 'Failed to delete address',
  SAVE_FAILED: 'Failed to add address',
  LOAD_FAILED: 'Failed to load addresses',
  MAX_LIMIT: 'You can add maximum 5 addresses only',
  SELECT_LOCATION: 'Please select location on map',
  LABEL_REQUIRED: 'Please enter a label for your address',
  SEARCH_FAILED: 'Search failed. Please try again.',
  GEOCODE_FAILED: 'Could not fetch address. Please enter manually.',
  LOCATION_DENIED: 'Location access denied. Please enable location permissions.',
  LOCATION_UNSUPPORTED: 'Geolocation is not supported by your browser.',
};

export const ADMIN_MESSAGES = {
  CREATED: 'Admin created. Credentials sent to email.',
  UPDATED: 'Admin updated successfully.',
  DELETED: 'Admin deleted successfully.',
  STATUS_UPDATED: 'Admin status updated.',
  LOAD_FAILED: 'Failed to load admins.',
  LOAD_DETAILS_FAILED: 'Failed to load admin details.',
  CREATE_FAILED: 'Failed to create admin.',
  UPDATE_FAILED: 'Failed to update admin.',
  DELETE_FAILED: 'Failed to delete admin.',
  STATUS_UPDATE_FAILED: 'Failed to update status.',
  IMAGE_FORMAT_ERROR :'Only JPG, JPEG and PNG files are allowed.',
  IMAGE_SIZE_ERROR: 'File size must be under 2 MB.',
 
  PASSWORDS_DO_NOT_MATCH: 'Passwords do not match.',
  INPUT_ERRORS: {
    name: {
      required: 'Name is required.',
      maxlength: 'Name too long.',
    },
    mobileNumber: {
      required: 'Mobile number is required.',
      pattern: 'Mobile number must be exactly 10 digits.'
    },
    email: {
      required: 'Email is required.',
      email: 'Enter a valid email.',
    },
    password: {
      required: 'Password is required.',
      pattern:
        'Password must be 8–15 characters and include letters, numbers, and a special character.',
    },
    confirmPassword: {
      required: 'Please confirm your password.',
    },
  },
};

export const BOOKING_ACTION = {
  DELETE_CUSTOMER: 'Customer deleted from system successfully',
  DELETE_BOOKING: 'Booking deleted successfully',
  CHANGE_EXPERT: 'Expert changed successfully',
  CANCLE_BOOKING: 'Booking cancelled Successfully',
  COMPLETES_BOOKING: 'Booking Completed Successfully',
};

export const ADMIN_LOGIN_MESSAGES = {
  VALIDATION: {
    EMAIL: {
      required: 'Email is required.',
      email: 'Enter a valid email address.',
    },
    PASSWORD: {
      required: 'Password is required.',
      minlength: 'Password must be at least 8 characters.',
      maxlength: 'Password must not exceed 15 characters.',
      pattern: 'Must include letters, numbers & a special character.',
    },
  },
  LOGIN_SUCCESS: 'You have logged in successfully.',
  LOGIN_FAILED: 'Login failed. Please try again.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
};




export const SERVICE_MANAGEMENT={
  IMAGE_FORMAT_ERROR:"Only JPEG, JPG, PNG, and SVG images are allowed.",
  IMAGE_SIZE_ERROR : (max:number)=>`Image size must not exceed ${max}MB.`,
  MAX_IMAGE_COUNT_ERROR:(max:number)=>`Maximum ${max} images allowed.`
}

export const SERVICE_PARTNER_ADMIN_MESSAGES = {
  LOAD_FAILED: 'Failed to load service partner details.',
  FETCH_ERROR: 'Unable to fetch service partner details.',

  APPROVAL_FAILED: 'Approval failed.',
  APPROVAL_ERROR: 'Approval request failed. Please try again.',

  REJECTION_FAILED: 'Rejection failed.',
  REJECTION_ERROR: 'Rejection request failed. Please try again.',

  DOWNLOAD_FAILED: (fileName: string) => `Failed to download ${fileName}.`,

  FILE_SIZE_UNKNOWN: '—',
  FILE_SIZE_LOADING: 'Loading...',
};

export const CATEGORY_MESSAGES = {
  LOAD_FAILED: 'Failed to load categories.',
  SUBCATEGORY_LOAD_FAILED: 'Failed to load sub categories.',

  REQUIRED: (type: string) => `${type} name is required.`,
  MAX_LENGTH: (type: string, max: number) =>
    `${type} name must not exceed ${max} characters.`,

  DUPLICATE: (type: string) =>
    `A ${type.toLowerCase()} with this name already exists.`,

  CREATED: (type: string) =>
    `${type} added successfully.`,

  DELETED: (type: string) =>
    `${type} deleted successfully.`,

  CREATE_FAILED: (type: string) =>
    `Failed to add ${type.toLowerCase()}.`,

  DELETE_FAILED: 'Delete failed. Please try again.',
};