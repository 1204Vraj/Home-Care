import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpParams } from '@angular/common/http';
import { BaseHttpService } from '../core/services/base-http.service';
import {
  GetServicePartnersRequest,
  ServicePartnerListItem,
  PagedResult,
} from '../models/service-partner-list.model';
import {
  AssignedServicesRequest,
  AssignedServicesPagedResult,
} from '../models/assigned-service.model';

@Injectable({
  providedIn: 'root',
})
export class AdminServicePartnerService {
  constructor(private baseHttp: BaseHttpService) {}

  getServicePartners(
    request: GetServicePartnersRequest
  ): Observable<PagedResult<ServicePartnerListItem>> {
    let params = new HttpParams();
    Object.entries(request).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, value as string);
      }
    });

    return this.baseHttp
      .get<PagedResult<ServicePartnerListItem>>('admin/users/partners', { params })
      .pipe(map((res) => res.data!));
  }

    toggleStatus(partnerId: number, status: string): Observable<void> {
    return this.baseHttp
      .patch<void>(`admin/users/partners/${partnerId}/toggle`, { status })
      .pipe(map(() => void 0));
  }

  deleteServicePartner(partnerId: number): Observable<void> {
    return this.baseHttp.delete<void>(`admin/users/partners/${partnerId}`).pipe(map(() => void 0));
  }

  getAssignedServices(
    partnerId: number,
    request: AssignedServicesRequest
  ): Observable<AssignedServicesPagedResult> {
    return this.baseHttp
      .post<AssignedServicesPagedResult>(
        `admin/users/partners/${partnerId}/assigned-services`,
        request
      )
      .pipe(map((res) => res.data!));
  }
}
