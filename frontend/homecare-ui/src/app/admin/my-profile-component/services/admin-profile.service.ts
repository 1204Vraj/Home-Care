import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { BaseHttpService } from '../../../core/services/base-http.service';
import { ApiResponse } from '../../../core/models/api-response.model';
import { environment } from '../../../../environments/environment';

export interface AdminProfileDto {
  userName: string;
  role: string;
  email: string;
  mobile: string;
  address: string;
  profilePhotoUrl: string | null;
}

export interface UpdateContactDto {
  mobile: string;
  email: string;
  address: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

@Injectable({ providedIn: 'root' })
export class AdminProfileService {
  private readonly endpoint = 'admin';

  private readonly profileSubject = new BehaviorSubject<AdminProfileDto | null>(null);
  readonly profile$ = this.profileSubject.asObservable();

  private hasLoaded = false;

  constructor(private http: BaseHttpService) {}

  loadProfile(): Observable<ApiResponse<AdminProfileDto>> {
    if (this.hasLoaded) {
      return new Observable((observer) => observer.complete());
    }

    this.hasLoaded = true;

    return this.http
      .get<AdminProfileDto>(`${this.endpoint}/profile`, { showError: true })
      .pipe(tap((res) => this.profileSubject.next(res.data ?? null)));
  }

  getProfile(): Observable<ApiResponse<AdminProfileDto>> {
    return this.loadProfile();
  }

  updateContact(dto: UpdateContactDto): Observable<ApiResponse<null>> {
    return this.http
      .put<null>(`${this.endpoint}/contact-info`, dto, {
        showError: true,
        showSuccess: true,
      })
      .pipe(
        tap(() => {
          const current = this.profileSubject.getValue();
          if (current) {
            this.profileSubject.next({
              ...current,
              mobile: dto.mobile,
              email: dto.email,
              address: dto.address,
            });
          }
        }),
      );
  }

  changePassword(dto: ChangePasswordDto): Observable<ApiResponse<null>> {
    return this.http.put<null>(`${this.endpoint}/change-password`, dto, {
      showError: true,
      showSuccess: true,
    });
  }

  uploadPhoto(file: File): Observable<ApiResponse<{ url: string }>> {
    const form = new FormData();
    form.append('file', file);
    return this.http
      .post<{ url: string }>(`${this.endpoint}/upload-photo`, form, {
        showError: true,
        showSuccess: true,
      })
      .pipe(
        tap((res) => {
          const current = this.profileSubject.getValue();
          if (current && res.data?.url) {
            this.profileSubject.next({ ...current, profilePhotoUrl: res.data.url });
          }
        }),
      );
  }

  deletePhoto(): Observable<ApiResponse<null>> {
    return this.http
      .delete<null>(`${this.endpoint}/delete-photo`, {
        showError: true,
        showSuccess: true,
      })
      .pipe(
        tap(() => {
          const current = this.profileSubject.getValue();
          if (current) {
            this.profileSubject.next({ ...current, profilePhotoUrl: null });
          }
        }),
      );
  }

  getPhotoUrl(profile: AdminProfileDto | null): string | null {
    if (!profile?.profilePhotoUrl) return null;
    const url = profile.profilePhotoUrl;
    return url.startsWith('http') ? url : `${environment.apiUrl.replace('/api', '')}${url}`;
  }

  getInitials(profile: AdminProfileDto | null): string {
    if (!profile?.userName) return '?';
    const parts = profile.userName.trim().split(' ');
    const first = parts[0]?.[0] ?? '';
    const last = parts[1]?.[0] ?? '';
    return (first + last).toUpperCase();
  }

  reset(): void {
    this.hasLoaded = false;
    this.profileSubject.next(null);
  }

  loadProfileFresh(): void {
    this.hasLoaded = false;
    this.http
      .get<AdminProfileDto>(`${this.endpoint}/profile`, { showError: true })
      .pipe(
        tap((res) => {
          this.hasLoaded = true;
          this.profileSubject.next(res.data ?? null);
        }),
      )
      .subscribe();
  }
}
