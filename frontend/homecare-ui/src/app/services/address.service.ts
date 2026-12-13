
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Address } from '../models/address.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AddressService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAddresses(): Observable<Address[]> {
    return this.http.get<Address[]>(`${this.baseUrl}/address`).pipe(
      catchError(() => of([]))
    );
  }

  addAddress(data: Partial<Address>): Observable<Address> {
    return this.http.post<Address>(`${this.baseUrl}/address`, data);
  }

  updateAddress(id: number, data: Partial<Address>): Observable<Address> {  // ← added
    return this.http.put<Address>(`${this.baseUrl}/address/${id}`, data);
  }

  deleteAddress(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/address/${id}`);
  }
}