import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  AdminUser,
  AdminListResponse,
  CreateAdminRequest,
  UpdateAdminRequest,
  PagedResult,
  ApiResponse,
  AdminFilterRequest,
} from '../models/admin.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly baseUrl = `${environment.apiUrl}/admin/users`;

  constructor(private http: HttpClient) {}

  getAdmins(filter: AdminFilterRequest): Observable<ApiResponse<PagedResult<AdminListResponse>>> {
    let params = new HttpParams()
      .set('pageNumber', filter.pageNumber.toString())
      .set('pageSize', filter.pageSize.toString());

    if (filter.sortBy) params = params.set('sortBy', filter.sortBy);
    if (filter.sortDirection) params = params.set('sortDirection', filter.sortDirection);
    if (filter.isActive !== null && filter.isActive !== undefined)
      params = params.set('isActive', filter.isActive.toString());

    return this.http.get<ApiResponse<PagedResult<AdminListResponse>>>(this.baseUrl, { params });
  }

  getAdminById(id: number): Observable<ApiResponse<AdminUser>> {
    return this.http.get<ApiResponse<AdminUser>>(`${this.baseUrl}/${id}`);
  }

  createAdmin(request: CreateAdminRequest): Observable<ApiResponse<AdminUser>> {
    return this.http.post<ApiResponse<AdminUser>>(this.baseUrl, request);
  }

  updateAdmin(id: number, request: UpdateAdminRequest): Observable<ApiResponse<AdminUser>> {
    return this.http.put<ApiResponse<AdminUser>>(`${this.baseUrl}/${id}`, request);
  }

  deleteAdmin(id: number): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(`${this.baseUrl}/${id}`);
  }
}