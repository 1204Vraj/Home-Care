export interface Customer {
  contactNumber: string;
  email: string;
}
export interface CustomerUserDto {
  id: number;
  email: string;
}

export interface CustomerAuthResponse {
  data: {
    user: CustomerUserDto;
  };
}
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message: string;
}
