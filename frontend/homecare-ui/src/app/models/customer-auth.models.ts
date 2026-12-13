export interface SendOtpRequest {
  email: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
  name: string;
}

export interface CustomerUserResponse {
  id: number;
  name: string;
  email: string;
  contactNumber: string | null;
}

export interface CustomerAuthResponse {
  user: CustomerUserResponse;
}