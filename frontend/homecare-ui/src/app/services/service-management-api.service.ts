import { Injectable } from '@angular/core';
import { BaseHttpService } from '../core/services/base-http.service';
import { forkJoin, map, Observable, of, switchMap } from 'rxjs';
import { ApiResponse } from '../core/models/api-response.model';
import { ServiceType } from '../models/service-management/service-type.model';
import { Service } from '../models/service-management/service.model';
import { SubCategory } from '../models/service-management/subcategory.model';
import { Category } from '../models/service-management/category.model';
import { PagedResult } from '../models/shared/paged-result.model';
import { PagedServiceResult, ServiceListRequest, ServiceModel } from '../models/all_service/service.model';

@Injectable({
  providedIn: 'root',
})
export class ServiceManagementApiService {
  private readonly serviceEndpoint = 'services';

  constructor(private http: BaseHttpService) {}

  /* SERVICE TYPES */

  getServiceTypes(
    pageNumber = 1,
    pageSize = 10
  ): Observable<ApiResponse<PagedResult<ServiceType>>> {
    return this.http.get<PagedResult<ServiceType>>(`ServiceTypes`, {
      params: {
        pageNumber: pageNumber.toString(),
        pageSize: pageSize.toString(),
        sortBy: 'Name',
        sortDirection: 'asc',
      },
    });
  }

  getServiceTypeById(id: number): Observable<ApiResponse<ServiceType>> {
    return this.http.get<ServiceType>(`ServiceTypes/${id}`);
  }

  createServiceType(data: FormData): Observable<ApiResponse<ServiceType>> {
    return this.http.post<ServiceType>(`ServiceTypes`, data);
  }

  updateServiceType(id: number, data: FormData): Observable<ApiResponse<ServiceType>> {
    return this.http.put<ServiceType>(`ServiceTypes/${id}`, data);
  }

  deleteServiceType(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<null>(`ServiceTypes/${id}`);
  }

  /* CATEGORIES */

  getCategories(serviceTypeId: number): Observable<ApiResponse<PagedResult<Category>>> {
    return this.http.get<PagedResult<Category>>(`category/service-type/${serviceTypeId}`);
  }

  createCategory(
    data: Omit<Category, 'id' | 'isActive' | 'isDeleted'>
  ): Observable<ApiResponse<Category>> {
    return this.http.post<Category>(`category`, data);
  }

  deleteCategory(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<null>(`category/${id}`);
  }

  /* SUBCATEGORIES */

  getSubCategories(categoryId: number): Observable<ApiResponse<PagedResult<SubCategory>>> {
    return this.http.get<PagedResult<SubCategory>>(`subcategory/${categoryId}`);
  }

  createSubCategory(
    data: Omit<SubCategory, 'id' | 'isActive' | 'isDeleted'>
  ): Observable<ApiResponse<SubCategory>> {
    return this.http.post<SubCategory>(`subcategory`, data);
  }

  deleteSubCategory(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<null>(`subcategory/${id}`);
  }

  /* SERVICES */

  getAllServices(payload: ServiceListRequest = {}): Observable<ApiResponse<PagedServiceResult>> {
    return this.http.post<PagedServiceResult>('Services/list', payload);
  }

  getServices() {
    return this.http.get<ServiceModel[]>(this.serviceEndpoint, {
      showError: true,
    });
  }

  getById(id: number) {
    return this.http.get<ServiceModel>(`${this.serviceEndpoint}/${id}`, {
      showError: true,
    });
  }

  create(data: FormData) {
    return this.http.post<number>(this.serviceEndpoint, data, {
      showSuccess: true,
      showError: true,
    });
  }

  update(id: number, data: FormData) {
    return this.http.put<void>(`${this.serviceEndpoint}/${id}`, data, {
      showSuccess: true,
      showError: true,
    });
  }

  getServicesByCategory(
    categoryId: number,
    pageNumber = 1,
    pageSize = 10
  ): Observable<ApiResponse<PagedResult<Service>>> {
    return this.http.get<PagedResult<Service>>(`Services/category/${categoryId}`, {
      params: {
        pageNumber: pageNumber.toString(),
        pageSize: pageSize.toString(),
      },
    });
  }

  getServicesBySubCategory(
    subCategoryId: number,
    pageNumber = 1,
    pageSize = 10
  ): Observable<ApiResponse<PagedResult<Service>>> {
    return this.http.get<PagedResult<Service>>(`Services/subcategory/${subCategoryId}`, {
      params: {
        pageNumber: pageNumber.toString(),
        pageSize: pageSize.toString(),
      },
    });
  }
  getServiceById(id: number): Observable<ApiResponse<Service>> {
    return this.http.get<Service>(`Services/${id}`);
  }

  createService(
    data: Omit<Service, 'id' | 'isActive' | 'isDeleted'>
  ): Observable<ApiResponse<Service>> {
    return this.http.post<Service>(`Services`, data);
  }

  updateService(id: number, data: Service): Observable<ApiResponse<Service>> {
    return this.http.put<Service>(`Services/${id}`, data);
  }

  deleteService(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<null>(`Services/${id}`);
  }

  updateServiceAvailability(id: number, isActive: boolean): Observable<ApiResponse<null>> {
    return this.http.patch<null>(`Services/${id}/toggle-availability`, {});
  }

  filterServices(payload: ServiceListRequest): Observable<ApiResponse<Service[]>> {
    return this.http.post<Service[]>(`Services/filter`, payload);
  }

  /* TOTAL SERVICE COUNT */
  getTotalServiceCountByServiceType(serviceTypeId: number): Observable<number> {
    return this.getAllServices({ serviceTypeId, pageNumber: 1, pageSize: 1 }).pipe(
      map((res) => res.data?.totalCount ?? 0)
    );
  }
}
