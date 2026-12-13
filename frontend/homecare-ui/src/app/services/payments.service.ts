import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpParams } from '@angular/common/http';
import { BaseHttpService } from '../core/services/base-http.service';
import { ApiResponse } from '../core/models/api-response.model';
import { PagedResult } from '../models/shared/paged-result.model';
import { PaymentsRequest, PaymentTransaction } from '../models/payments.model';
import { PaymentDetails } from '../models/payment-details';

@Injectable({ providedIn: 'root' })
export class PaymentTransactionService {
  private readonly endpoint = 'admin/payments';

  constructor(private http: BaseHttpService) {}

  getPayments(req: PaymentsRequest): Observable<ApiResponse<PagedResult<PaymentTransaction>>> {
    let params = new HttpParams()
      .set('pageNumber', String(req.pageNumber))
      .set('pageSize', String(req.pageSize));

    if (req.sortBy) params = params.set('sortBy', req.sortBy);
    if (req.sortDirection) params = params.set('sortDirection', req.sortDirection);
    if (req.search) params = params.set('search', req.search);
    if (req.amountMin != null) params = params.set('amountMin', String(req.amountMin));
    if (req.amountMax != null) params = params.set('amountMax', String(req.amountMax));
    if (req.paymentMethod != null) params = params.set('paymentMethod', String(req.paymentMethod));

    return this.http.get<PagedResult<PaymentTransaction>>(this.endpoint, { params });
  }

  getPaymentDetails(id: number): Observable<PaymentDetails> {
    return this.http.get<PaymentDetails>(`${this.endpoint}/${id}`).pipe(map((res) => res.data!));
  }

  deletePayment(id: number): Observable<void> {
    return this.http.delete<void>(`${this.endpoint}/${id}`).pipe(map(() => void 0));
  }
}
