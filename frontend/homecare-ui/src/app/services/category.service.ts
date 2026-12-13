import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  Category,
  SubCategory,
  CreateCategoryRequest,
  CreateSubCategoryRequest,
  ApiResponse,
} from '../models/category.model';
import { PagedResult } from '../models/shared/paged-result.model';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private readonly categoryUrl = `${environment.apiUrl}/category`;
  private readonly subCategoryUrl = `${environment.apiUrl}/subcategory`;

  constructor(private http: HttpClient) {}

  // ── Category ──────────────────────────────────────────────────────────────

  getByServiceType(serviceTypeId: number, pageNumber = 1, pageSize = 100): Observable<ApiResponse<PagedResult<Category>>> {
    return this.http.get<ApiResponse<PagedResult<Category>>>(
      `${this.categoryUrl}/service-type/${serviceTypeId}?pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
  }

  create(request: CreateCategoryRequest): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(
      `${this.categoryUrl}`,
      request
    );
  }

  delete(id: number): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(
      `${this.categoryUrl}/${id}`
    );
  }

  // ── SubCategory ───────────────────────────────────────────────────────────

  getSubCategoriesByCategory(categoryId: number, pageNumber = 1, pageSize = 100): Observable<ApiResponse<PagedResult<SubCategory>>> {
    return this.http.get<ApiResponse<PagedResult<SubCategory>>>(
      `${this.subCategoryUrl}/${categoryId}?pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
  }

  createSubCategory(request: CreateSubCategoryRequest): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(
      `${this.subCategoryUrl}`,
      request
    );
  }

  deleteSubCategory(id: number): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(
      `${this.subCategoryUrl}/${id}`
    );
  }
}