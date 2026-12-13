import { Injectable } from '@angular/core';
import { BaseHttpService } from '../core/services/base-http.service';
import { Observable } from 'rxjs';
import { ApiResponse } from '../core/models/api-response.model';
import {
  ConfirmCardPaymentRequest,
  CardPaymentIntentResponse,
  PaymentConfirmResponse,
} from '../models/payment.models';

@Injectable({ providedIn: 'root' })
export class PaymentApiService {
  private endpoint = 'Payment';

  constructor(private http: BaseHttpService) {}

  initiateCardPayment(
    bookingId: number
  ): Observable<ApiResponse<CardPaymentIntentResponse>> {
    return this.http.post<CardPaymentIntentResponse>(
      `${this.endpoint}/initiate`,
      { bookingId },
      { showError: false }
    );
  }

  confirmCardPayment(
    payload: ConfirmCardPaymentRequest
  ): Observable<ApiResponse<PaymentConfirmResponse>> {
    return this.http.post<PaymentConfirmResponse>(
      `${this.endpoint}/confirm-card`,
      payload,
      { showError: false }
    );
  }

  switchToCash(
    bookingId: number
  ): Observable<ApiResponse<PaymentConfirmResponse>> {
    return this.http.post<PaymentConfirmResponse>(
      `${this.endpoint}/switch-to-cash`,
      { bookingId },
      { showError: false }
    );
  }
}
