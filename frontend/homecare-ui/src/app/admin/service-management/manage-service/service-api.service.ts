import { Injectable } from '@angular/core';
import { BaseHttpService } from '../../../core/services/base-http.service';
import { PagedResult } from '../../../models/service_types.model';

export interface SubCategoryOption {
  id: number;
  name: string;
}

@Injectable({
  providedIn: 'root',
})
export class ServiceApiService {
  private readonly serviceEndpoint = 'services';
  private readonly subCategoryEndpoint = 'subcategory';

  constructor(private http: BaseHttpService) {}

  getSubCategories(categoryId: number, pageNumber: number, pageSize: number) {
    return this.http.get<PagedResult<SubCategoryOption>>(
      `${this.subCategoryEndpoint}/${categoryId}`,
      {
        showError: true,
        params: {
          pageNumber: String(pageNumber),
          pageSize: String(pageSize),
        },
      }
    );
  }
}
