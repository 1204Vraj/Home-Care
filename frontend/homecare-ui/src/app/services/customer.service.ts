import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { BaseHttpService } from '../core/services/base-http.service';
import { Customer } from '../models/customer.model';

@Injectable({
  providedIn: 'root',
})
export class CustomerService {
  constructor(private baseHttp: BaseHttpService) {}

  getCustomerProfile(): Observable<Customer> {
    return this.baseHttp
      .get<Customer>('customer/profile')
      .pipe(map((res) => res!.data as Customer));
  }

  updatePhone(contactNumber: string): Observable<void> {
    return this.baseHttp.put<void>('customer/phone', { contactNumber }).pipe(map(() => void 0));
  }
}
