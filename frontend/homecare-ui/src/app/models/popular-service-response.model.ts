export interface PopularServiceResponseDto {
    serviceId: number;
    serviceName: string;
    price: number;
    imageUrl: string | null;
    bookingCount: number;
  }