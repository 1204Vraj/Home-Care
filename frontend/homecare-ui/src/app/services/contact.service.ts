import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

import { ContactUsRequest, ContactUsResponse, ContactUsListItem } from '../models/contact-us.model';
import { SupportRequest } from '../models/support-request.model';
import { PagedResult } from '../models/shared/paged-result.model';
import { ApiResponse } from '../core/models/api-response.model';

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly apiUrl = `${environment.apiUrl}/contact`;

  constructor(private http: HttpClient) {}

  submit(payload: ContactUsRequest): Observable<ContactUsResponse> {
    return this.http.post<ContactUsResponse>(this.apiUrl, payload);
  }

  getAll(): Observable<ContactUsListItem[]> {
    return this.http.get<ContactUsListItem[]>(`${this.apiUrl}/admin`);
  }

  getPagedContacts(
    params: SupportRequest
  ): Observable<ApiResponse<PagedResult<ContactUsListItem>>> {
    return this.http.get<ApiResponse<PagedResult<ContactUsListItem>>>(
      `${this.apiUrl}/admin/paged`,
      { params: params as unknown as Record<string, string | number | boolean> }
    );
  }
}
