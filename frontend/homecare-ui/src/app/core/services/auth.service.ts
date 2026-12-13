import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminProfileService } from '../../admin/my-profile-component/services/admin-profile.service';
import { ApiResponse } from '../models/api-response.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private baseUrl = `${environment.apiUrl}/admin`;

  constructor(
    private http: HttpClient,
    private profileService: AdminProfileService,
  ) {}

  login(email: string, password: string): Observable<ApiResponse<null>> {
    return this.http
      .post<ApiResponse<null>>(`${this.baseUrl}/login`, { email, password })
      .pipe(tap(() => this.profileService.loadProfileFresh()));
  }

  logout(): Observable<ApiResponse<null>> {
    return this.http
      .post<ApiResponse<null>>(`${this.baseUrl}/logout`, {}, { withCredentials: true })
      .pipe(tap(() => this.profileService.reset()));
  }
}
