import { Injectable } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { BaseHttpService } from '../core/services/base-http.service';
import {
  GetCustomersRequest,
  CustomerListItem,
  PagedResult as CustomerPagedResult,
  PagedResult,
} from '../models/customer-list.model';

import {
  AdminCustomerDetail,
  AdminBookingGridItem,
  BookingFilterRequest,
  AvailableExpert,
  ApiPagedResponse,
} from '../models/admin-customer.model';

@Injectable({ providedIn: 'root' })
export class AdminCustomerService {
  private baseUrl = environment.apiUrl;
  private imageBaseUrl = environment.apiUrl.replace('/api', '');

  constructor(private baseHttp: BaseHttpService) {}

  getCustomers(request: GetCustomersRequest): Observable<CustomerPagedResult<CustomerListItem>> {
    let params = new HttpParams();
    Object.entries(request).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, value as string);
      }
    });
    return this.baseHttp
      .get<CustomerPagedResult<CustomerListItem>>('admin/users/customers', { params })
      .pipe(map((res) => res.data!));
  }

  addCustomer(request: { name: string; email: string; contactNumber: string }): Observable<void> {
    return this.baseHttp.post<void>('admin/users/customers', request).pipe(map(() => void 0));
  }

  deleteCustomer(customerId: number): Observable<void> {
    return this.baseHttp
      .delete<void>(`admin/users/customers/${customerId}`)
      .pipe(map(() => void 0));
  }

  blockCustomer(customerId: number, isActive: boolean): Observable<void> {
    return this.baseHttp
      .patch<void>(`admin/users/customers/${customerId}/block`, { isActive })
      .pipe(map(() => void 0));
  }

  getCustomerDetail(customerId: number): Observable<AdminCustomerDetail> {
    return this.baseHttp
      .get<AdminCustomerDetail>(`admin/users/customers/${customerId}`)
      .pipe(map((res) => res.data!));
  }

  getCustomerBookings(
    customerId: number,
    filter: BookingFilterRequest
  ): Observable<PagedResult<AdminBookingGridItem>> {
    let params = new HttpParams()
      .set('pageNumber', filter.pageNumber.toString())
      .set('pageSize', filter.pageSize.toString());

      const stringFilters: [string, string | undefined][] = [
        ['serviceType', filter.serviceType],
        ['date', filter.date],
        ['time', filter.time],
        ['paymentMethod', filter.paymentMethod],
        ['status', filter.status],
      ];
      
      stringFilters.forEach(([key, value]) => {
        if (value) params = params.set(key, value);
      });
      
      if (filter.sortColumn) params = params.set('sortBy', filter.sortColumn);
      if (filter.sortDirection) params = params.set('sortDirection', filter.sortDirection);
      if (filter.fromAmount != null) params = params.set('fromAmount', filter.fromAmount.toString());
      if (filter.toAmount != null) params = params.set('toAmount', filter.toAmount.toString());

    return this.baseHttp
      .get<PagedResult<AdminBookingGridItem>>(`admin/users/customers/${customerId}/bookings`, {
        params,
      })
      .pipe(
        map((res) => {
          const data = res.data!;
          data.items.forEach((item) => {
            if (item.assignedExpert?.profileImageUrl?.trim()) {
              item.assignedExpert.profileImageUrl = `${this.imageBaseUrl}${item.assignedExpert.profileImageUrl}`;
            } else if (item.assignedExpert) {
              item.assignedExpert.profileImageUrl = null;
            }
            if (item.assignedExpert) {
              item.assignedExpert.contactNumber = (item.assignedExpert as any).phoneNumber ?? null;
            }
          });
          return data;
        })
      );
  }

  getCustomerServiceTypes(customerId: number): Observable<string[]> {
    return this.baseHttp
      .get<string[]>(`admin/users/customers/${customerId}/bookings/service-types`)
      .pipe(map((res) => res.data!));
  }

  getAvailableExperts(serviceId: number): Observable<AvailableExpert[]> {
    let params = new HttpParams()
      .set('serviceId', serviceId.toString())
      .set('pageNumber', '1')
      .set('pageSize', '10');
  
    return this.baseHttp
      .get<ApiPagedResponse<AvailableExpert>>(
        'admin/users/experts/available',
        { params }
      )
      .pipe(
        map((res) =>
          (res.data?.items ?? []).map((expert: AvailableExpert) => ({
            ...expert,
            profileImageUrl: expert.profileImageUrl
              ? `${this.imageBaseUrl}${expert.profileImageUrl}`
              : null,
          }))
        )
      );
  }

  completeBooking(bookingId: number): Observable<void> {
    return this.baseHttp
      .patch<void>(`admin/users/bookings/${bookingId}/complete`, {})
      .pipe(map(() => void 0));
  }

  cancelBooking(bookingId: number, reason: string): Observable<void> {
    return this.baseHttp
      .patch<void>(`admin/users/bookings/${bookingId}/cancel`, { reason })
      .pipe(map(() => void 0));
  }

  deleteBooking(bookingId: number): Observable<void> {
    return this.baseHttp.delete<void>(`admin/users/bookings/${bookingId}`).pipe(map(() => void 0));
  }

  changeExpert(bookingId: number, expertId: number): Observable<void> {
    return this.baseHttp
      .patch<void>(`admin/users/bookings/${bookingId}/change-expert`, { expertId })
      .pipe(map(() => void 0));
  }
}
