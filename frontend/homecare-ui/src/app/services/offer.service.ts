import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Offer } from '../models/offer.model';
import { environment } from '../../environments/environment';

import {
  CreateOfferRequest,
  UpdateOfferRequest,
  OfferFilterRequest
} from '../models/offer-request.model';

import { PagedResult } from '../models/shared/paged-result.model';
import { ApiResponse } from '../core/models/api-response.model';

@Injectable({
  providedIn: 'root'
})
export class OfferService {

  private baseUrl = `${environment.apiUrl}/offers`;

  constructor(private http: HttpClient) {}

  // GET - Paged + Filter + Sorting
  getOffers(filter: OfferFilterRequest): 
  Observable<ApiResponse<PagedResult<Offer>>> {

  return this.http.post<ApiResponse<PagedResult<Offer>>>(
    this.baseUrl + '/search',
    filter
  );
}

  // GET BY ID (Edit Popup)
  getById(id: number): Observable<Offer> {
    return this.http.get<Offer>(`${this.baseUrl}/${id}`);
  }

  // CREATE
  create(request: CreateOfferRequest): Observable<Offer> {
    return this.http.post<Offer>(this.baseUrl, request);
  }

  // UPDATE
  update(id: number, request: UpdateOfferRequest): Observable<Offer> {
    return this.http.put<Offer>(`${this.baseUrl}/${id}`, request);
  }

  // DELETE
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}