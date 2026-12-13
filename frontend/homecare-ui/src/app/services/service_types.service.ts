import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, PagedResult, ServiceType } from '../models/service_types.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ServiceTypeService {
  private readonly baseUrl = `${environment.apiUrl}/servicetypes`;

  constructor(private http: HttpClient) {}

  getAll(pageNumber = 1, pageSize = 10): Observable<ApiResponse<PagedResult<ServiceType>>> {
    return this.http.get<ApiResponse<PagedResult<ServiceType>>>(
      `${this.baseUrl}?pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
  }

  getById(id: number): Observable<ApiResponse<ServiceType>> {
    return this.http.get<ApiResponse<ServiceType>>(`${this.baseUrl}/${id}`);
  }

  create(name: string, image?: File | null): Observable<ApiResponse<ServiceType>> {
    const formData = new FormData();
    formData.append('name', name);
    if (image) formData.append('image', image);
    return this.http.post<ApiResponse<ServiceType>>(this.baseUrl, formData);
  }

  update(id: number, name: string, image?: File | null, removeImage = false): Observable<ApiResponse<ServiceType>> {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('removeImage', String(removeImage));
    if (image) formData.append('image', image);
    return this.http.put<ApiResponse<ServiceType>>(`${this.baseUrl}/${id}`, formData);
  }

  delete(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/${id}`);
  }
}