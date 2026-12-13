import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { BaseHttpService } from '../core/services/base-http.service';
import { ServiceModel } from '../models/all_service/service.model';
import { ApiResponse } from '../core/models/api-response.model';
import { PagedResult } from '../models/shared/paged-result.model';
import { ServiceFilterModel } from '../models/all_service/service-filter.model';

@Injectable({
  providedIn: 'root',
})
export class ServiceService {
  private endpoint = 'services';

  constructor(private api: BaseHttpService) {}

  getAll(): Observable<ServiceModel[]> {
    return this.api
      .post<PagedResult<ServiceModel>>(`${this.endpoint}/list`, {
        pageNumber: 1,
        pageSize: 200,
        sortBy: 'serviceName',
        sortDirection: 'asc',
        isActive: true,
      })
      .pipe(map((res: ApiResponse<PagedResult<ServiceModel>>) => res.data?.items ?? []));
  }

  getFilteredServices(
    filter: ServiceFilterModel
  ): Observable<ApiResponse<PagedResult<ServiceModel>>> {
    return this.api.post<PagedResult<ServiceModel>>(`${this.endpoint}/list`, filter);
  }

  getServiceDetails(id: number): Observable<ServiceModel> {
    return this.api
      .get<ServiceModel>(`${this.endpoint}/${id}`)
      .pipe(map((res: ApiResponse<ServiceModel>) => res.data ?? ({} as ServiceModel)));
  }

  getRelatedServices(subCategoryId: number): Observable<ServiceModel[]> {
    return this.api
      .get<PagedResult<ServiceModel>>(`${this.endpoint}/subcategory/${subCategoryId}`)
      .pipe(map((res: ApiResponse<PagedResult<ServiceModel>>) => res.data?.items ?? []));
  }
}
