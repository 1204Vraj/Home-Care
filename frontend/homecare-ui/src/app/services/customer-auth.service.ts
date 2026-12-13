import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  SendOtpRequest,
  VerifyOtpRequest,
  CustomerAuthResponse,
  CustomerUserResponse,
} from '../models/customer-auth.models';
import { ApiResponse } from '../core/models/api-response.model';

@Injectable({ providedIn: 'root' })
export class CustomerAuthService {
  private apiUrl = `${environment.apiUrl}/customer`;

  private currentUserSubject = new BehaviorSubject<CustomerUserResponse | null>(
    this.getUserFromStorage()
  );
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {}

  get isLoggedIn(): boolean {
    return this.currentUserSubject.value !== null;
  }

  get currentUser(): CustomerUserResponse | null {
    return this.currentUserSubject.value;
  }

  private getUserFromStorage(): CustomerUserResponse | null {
    const stored = sessionStorage.getItem('customer_user');
    return stored ? JSON.parse(stored) : null;
  }

  private saveUserToStorage(user: CustomerUserResponse): void {
    sessionStorage.setItem('customer_user', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }

  public clearSession(): void {
    sessionStorage.removeItem('customer_user');
    sessionStorage.removeItem('customer_email');
    sessionStorage.removeItem('customer_name');
    this.currentUserSubject.next(null);
  }

  sendOtp(payload: SendOtpRequest): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(`${this.apiUrl}/otp/send` , payload, {
      withCredentials: true,
    });
  }

  verifyOtp(payload: VerifyOtpRequest): Observable<ApiResponse<CustomerAuthResponse>> {
    return this.http.post<ApiResponse<CustomerAuthResponse>>(
      `${this.apiUrl}/otp/verify`,
      payload,
      { withCredentials: true }
    ).pipe(
      tap((res) => {
        if (res.data?.user) {
          this.saveUserToStorage(res.data.user);
        }
      })
    );
  }

  refreshToken(): Observable<ApiResponse<CustomerAuthResponse>> {
    return this.http.post<ApiResponse<CustomerAuthResponse>>(
      `${this.apiUrl}/refresh-token`,
      {},
      { withCredentials: true }
    ).pipe(
      tap((res) => {
        if (res.data?.user) {
          this.saveUserToStorage(res.data.user);
        }
      })
    );
  }

  logout(): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(
      `${this.apiUrl}/logout`,
      {},
      { withCredentials: true }
    ).pipe(
      tap(() => {
        this.clearSession();
        localStorage.removeItem('recentAddressSearches');  
      })
    );
  }
}