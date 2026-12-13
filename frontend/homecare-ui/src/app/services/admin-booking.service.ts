import { Injectable } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { BaseHttpService } from '../core/services/base-http.service';
import {
  CustomerBookingDetailDto,
  CustomerBookingFilterRequest,
  CustomerBookingSummaryDto,
} from '../models/admin-booking.models';
import { ADMIN_BOOKING_ENDPOINTS } from '../core/constants/admin-booking.constants';
import { ApiResponse } from '../core/models/api-response.model';
import { PagedResult } from '../models/shared/paged-result.model';
import { environment } from '../../environments/environment';
import { AvailablePartnerDto } from '../models/admin-booking.models';

@Injectable({ providedIn: 'root' })
export class AdminBookingService {
  constructor(private http: BaseHttpService) {}
  private imageBaseUrl = environment.apiUrl.replace('/api', '');

  getSummaries(
    request: CustomerBookingFilterRequest,
  ): Observable<ApiResponse<PagedResult<CustomerBookingSummaryDto>>> {
    let params = new HttpParams()
      .set('pageNumber', request.pageNumber.toString())
      .set('pageSize', request.pageSize.toString());

    if (request.sortBy) params = params.set('sortBy', request.sortBy);
    if (request.sortDirection) params = params.set('sortDirection', request.sortDirection);
    if (request.serviceType) params = params.set('serviceType', request.serviceType);
    if (request.date) params = params.set('date', request.date);
    if (request.time) params = params.set('time', request.time);
    if (request.minBookings != null) params = params.set('minBookings', request.minBookings);
    if (request.maxBookings != null) params = params.set('maxBookings', request.maxBookings);
    if (request.minAmount != null) params = params.set('minAmount', request.minAmount);
    if (request.maxAmount != null) params = params.set('maxAmount', request.maxAmount);
    if (request.paymentMethod != null) params = params.set('paymentMethod', request.paymentMethod);
    if (request.bookingStatus != null) params = params.set('bookingStatus', request.bookingStatus);

    return this.http.get<PagedResult<CustomerBookingSummaryDto>>(
      ADMIN_BOOKING_ENDPOINTS.SUMMARIES,
      { params },
    );
  }
getBookingDetails(
  customerId: number,
  paymentMethod: string,
  pageNumber: number = 1,
  pageSize: number = 5,
  bookingStatus?: number,
  serviceType?: string,
  date?: string,
  time?: string,
): Observable<ApiResponse<PagedResult<CustomerBookingDetailDto>>> {
  let params = new HttpParams()
    .set('paymentMethod', paymentMethod)
    .set('pageNumber', pageNumber.toString())
    .set('pageSize', pageSize.toString());

  if (bookingStatus != null) params = params.set('bookingStatus', bookingStatus.toString());
  if (serviceType) params = params.set('serviceType', serviceType);
  if (date) params = params.set('date', date);
  if (time) params = params.set('time', time);

  return this.http
    .get<PagedResult<CustomerBookingDetailDto>>(
      ADMIN_BOOKING_ENDPOINTS.DETAILS(customerId), { params }
    )
    .pipe(
      map((res: ApiResponse<PagedResult<CustomerBookingDetailDto>>) => {
        res.data?.items?.forEach((detail) => {
          if (detail.expertPhotoUrl) {
            detail.expertPhotoUrl = `${this.imageBaseUrl}${detail.expertPhotoUrl}`;
          }
        });
        return res;
      }),
    );
}
  

  getAvailablePartners(bookingId: number | null): Observable<ApiResponse<AvailablePartnerDto[]>> {
    return this.http
      .get<AvailablePartnerDto[]>(ADMIN_BOOKING_ENDPOINTS.AVAILABLE_PARTNERS(bookingId))
      .pipe(
        map((res: ApiResponse<AvailablePartnerDto[]>) => {
          res.data?.forEach((partner: AvailablePartnerDto) => {
            if (partner.profileImageUrl) {
              partner.profileImageUrl = `${this.imageBaseUrl}${partner.profileImageUrl}`;
            }
          });
          return res;
        }),
      );
  }

  deleteCustomer(customerId: number): Observable<ApiResponse<null>> {
    return this.http.delete<null>(ADMIN_BOOKING_ENDPOINTS.DELETE_CUSTOMER(customerId), {
      showSuccess: true,
    });
  }

  
  getAllActivePartners(serviceTypeId?: number): Observable<ApiResponse<AvailablePartnerDto[]>> {
    let params = new HttpParams();
    if (serviceTypeId != null) {
      params = params.set('serviceTypeId', serviceTypeId.toString());
    }
    return this.http
      .get<AvailablePartnerDto[]>(ADMIN_BOOKING_ENDPOINTS.ALL_PARTNERS, { params })
      .pipe(
        map((res: ApiResponse<AvailablePartnerDto[]>) => {
          res.data?.forEach((partner: AvailablePartnerDto) => {
            if (partner.profileImageUrl) {
              partner.profileImageUrl = `${this.imageBaseUrl}${partner.profileImageUrl}`;
            }
          });
          return res;
        }),
      );
  }
}
