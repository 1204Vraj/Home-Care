import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BannerStats } from '../models/banner.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class BannerService {
  constructor(private http: HttpClient) {}

  getBannerStats(): Observable<BannerStats> {
    return this.http.get<BannerStats>(`${environment.apiUrl}/BannerStats`);
  }
}
