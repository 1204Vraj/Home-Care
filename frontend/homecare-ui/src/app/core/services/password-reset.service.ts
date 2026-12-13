import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseHttpService } from './base-http.service';
import { ApiResponse } from '../models/api-response.model';

export interface ValidateTokenResponse {
  email: string;
}

@Injectable({ providedIn: 'root' })
export class PasswordResetService {
  private readonly endpoint = 'admin/password';

  constructor(private http: BaseHttpService) {}

  forgotPassword(email: string): Observable<ApiResponse<null>> {
    return this.http.post<null>(`${this.endpoint}/forgot`, { email },{ showSuccess: true });
  }

  validateToken(token: string): Observable<ApiResponse<ValidateTokenResponse>> {
    return this.http.get<ValidateTokenResponse>(`${this.endpoint}/validate-token`, {
      params: { token },
    });
  }

  resetPassword(token: string, newPassword: string): Observable<ApiResponse<null>> {
    return this.http.post<null>(`${this.endpoint}/reset`, {
      token,
      newPassword,
    });
  }
}