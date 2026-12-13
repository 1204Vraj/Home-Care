import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { BaseHttpService } from '../core/services/base-http.service';
import { ApiResponse } from '../core/models/api-response.model';
import { PopularServiceResponseDto } from '../models/popular-service-response.model';
import { SlotDate } from '../models/slot.model';
import { environment } from '../../environments/environment';
import {
  AvailableOffer,
  BookingResponse,
  CheckoutSummary,
  CreateBookingRequest,
  ReleaseSlotRequest,
  ReserveSlotRequest,
  ReserveSlotResponse,
  BookingDto, 
  BookingReceiptDto, 
  PagedResultBooking
} from '../models/booking.model';
import { ApiResponse as ServiceApiResponse, PagedResult } from '../models/service_types.model';
import { BookingConfirmation } from '../models/success.model';

const BOOKING_ENDPOINTS = {
  SLOTS: 'booking/slots',
  CREATE: 'booking',
  CHECKOUT_SUMMARY: 'booking/checkout-summary',
  GET_BY_ID: (id: number) => `booking/${id}`,
  INVOICE: (id: string) => `booking/${id}/invoice`,
  RESERVE_SLOT: 'booking/reserve-slot',
  RELEASE_SLOT: 'booking/release-slot',
  ACTIVE_OFFERS: 'booking/offers',
} as const;
import { BookingCountByServiceTypeDto } from '../models/booking.model';

@Injectable({ providedIn: 'root' })
export class BookingApiService {
  constructor(private http: BaseHttpService, private httpClient: HttpClient, private rawHttp: HttpClient) {}
  private readonly baseUrl = 'Booking';
  getPopularServices(topN: number = 8): Observable<ApiResponse<PopularServiceResponseDto[]>> {
    const params = new HttpParams().set('topN', topN);
    return this.http.get<PopularServiceResponseDto[]>('Booking/popular-services', { params });
  }

  getBookingCountByServiceType(
    serviceTypeId: number
  ): Observable<number> {
    return this.http
      .get<BookingCountByServiceTypeDto>(`Booking/service-type/${serviceTypeId}/count`)
      .pipe(map((res) => res.data?.bookingCount ?? 0));
  }

  getAvailableSlots(serviceId: number): Observable<ApiResponse<SlotDate[]>> {
    return this.http.get<SlotDate[]>(`${BOOKING_ENDPOINTS.SLOTS}?serviceId=${serviceId}`);
  }
  createBooking(request: CreateBookingRequest): Observable<ApiResponse<BookingResponse>> {
    return this.http.post<BookingResponse>(BOOKING_ENDPOINTS.CREATE, request, {
      showSuccess: true,
      showError: true,
    });
  }

  getBookingById(id: number): Observable<ApiResponse<BookingResponse>> {
    return this.http.get<BookingResponse>(BOOKING_ENDPOINTS.GET_BY_ID(id));
  }

  reserveSlot(request: ReserveSlotRequest): Observable<ApiResponse<ReserveSlotResponse>> {
    return this.http.post<ReserveSlotResponse>(BOOKING_ENDPOINTS.RESERVE_SLOT, request);
  }

  releaseSlot(request: ReleaseSlotRequest): Observable<ApiResponse<string>> {
    return this.http.post<string>(BOOKING_ENDPOINTS.RELEASE_SLOT, request);
  }

  getCheckoutSummary(
    serviceId: number,
    couponCode?: string,
  ): Observable<ApiResponse<CheckoutSummary>> {
    let params = new HttpParams().set('serviceId', serviceId);

    if (couponCode) {
      params = params.set('couponCode', couponCode);
    }

    return this.http.get<CheckoutSummary>(BOOKING_ENDPOINTS.CHECKOUT_SUMMARY, { params });
  }

  cancelBooking(bookingId: number): Observable<ApiResponse<string>> {
    return this.http.post<string>(`booking/${bookingId}/cancel`, {});
  }

  getActiveOffers(
    pageNumber: number,
    pageSize: number,
  ): Observable<ServiceApiResponse<PagedResult<AvailableOffer>>> {
     const params = new HttpParams().set('pageNumber', pageNumber).set('pageSize', pageSize);

    return this.http.get<PagedResult<AvailableOffer>>(BOOKING_ENDPOINTS.ACTIVE_OFFERS, {
      params,
    }) as unknown as Observable<ServiceApiResponse<PagedResult<AvailableOffer>>>;
  }
  getUpcomingBookings(
    customerId: number,
    pageNumber = 1,
    pageSize = 10
  ): Observable<ApiResponse<PagedResultBooking<BookingDto>>> {
    const params = new HttpParams().set('pageNumber', pageNumber).set('pageSize', pageSize);
    return this.http.get<PagedResult<BookingDto>>(`Booking/getAll/upcoming/${customerId}`, {
      params,
    });
  }
  
  getCompletedBookings(
    customerId: number,
    pageNumber = 1,
    pageSize = 10
  ): Observable<ApiResponse<PagedResultBooking<BookingDto>>> {
    const params = new HttpParams().set('pageNumber', pageNumber).set('pageSize', pageSize);
    return this.http.get<PagedResult<BookingDto>>(`Booking/getAll/completed/${customerId}`, {
      params,
    });
  }
  
  downloadInvoiceMyBooking(bookingId: number, customerId: number): Observable<Blob> {
    return this.httpClient.get(
      `${environment.apiUrl}/${this.baseUrl}/${bookingId}/invoice/${customerId}`,
      { responseType: 'blob' }
    );
  }
  
  getReceipt(bookingId: number, customerId: number): Observable<ApiResponse<BookingReceiptDto>> {
    return this.http.get<BookingReceiptDto>(`Booking/${bookingId}/receipt/${customerId}`);
  }

  getConfirmation(bookingId: string): Observable<BookingConfirmation> {
    return this.getBookingById(Number(bookingId)).pipe(
      switchMap((res) => {
        if (!res?.data) {
          return throwError(() => new Error(`No booking data returned for id ${bookingId}`));
        }
        return [this.mapToConfirmation(res.data)];
      })
    );
  }

  downloadInvoice(bookingId: string): Observable<void> {
    const url = `${environment.apiUrl}/${BOOKING_ENDPOINTS.INVOICE(bookingId)}`;

    return new Observable<void>((observer) => {
      this.rawHttp.get(url, { responseType: 'blob', observe: 'response' }).subscribe({
        next: (response: HttpResponse<Blob>) => {
          const blob = response.body!;
          const disposition = response.headers.get('Content-Disposition') ?? '';
          const match = disposition.match(/filename="?([^";\n]+)"?/i);
          const fileName = match?.[1] ?? `HomeCare_Invoice_${bookingId.slice(0, 8)}.pdf`;

          const objectUrl = URL.createObjectURL(blob);
          const anchor = document.createElement('a');
          anchor.href = objectUrl;
          anchor.download = fileName;
          anchor.click();
          setTimeout(() => URL.revokeObjectURL(objectUrl), 1_000);

          observer.next();
          observer.complete();
        },
        error: (err) => observer.error(err),
      });
    });
  }

  private mapToConfirmation(b: BookingResponse): BookingConfirmation {
    return {
      bookingId: String(b.id),
      bookingStatus: b.bookingStatus as BookingConfirmation['bookingStatus'],
      paymentStatus: b.paymentStatus as BookingConfirmation['paymentStatus'],

      serviceName: b.serviceName,
      serviceCategoryName: b.serviceName,
      durationMinutes: b.durationMinutes ?? 0,

      assignedPartnerName: b.assignedPartnerName ?? null,
      assignedPartnerRole: b.assignedPartnerRole ?? null,
      assignedPartnerProfileImageUrl: b.assignedPartnerProfileImageUrl ?? null,
      assignedPartnerRating: b.assignedPartnerRating ?? null,
      assignedPartnerTotalReviews: b.assignedPartnerTotalReviews ?? null,
      assignedPartnerPhone: b.assignedPartnerPhone ?? null,
      assignmentStatusLabel: b.assignmentStatusLabel ?? 'Assigning Partner…',

      totalAmountPaid: b.paidAmount,
      currencySymbol: '$',

      fullAddress: this.buildFullAddress(b),

      slotDate: b.slotDate.split('T')[0],
      slotTime: this.normalizeSlotTime(b.slotTime),
    };
  }

  private buildFullAddress(b: BookingResponse): string {
    return [b.houseNumber, b.addressLine, b.landmark, b.city, b.state]
      .filter((part): part is string => !!part?.trim())
      .join(', ');
  }

  private normalizeSlotTime(raw: string): string {
    if (!raw) return '';
    const [h, m] = raw.split(':');
    return `${h.padStart(2, '0')}:${(m ?? '00').padStart(2, '0')}`;
  }
}