import { Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';
import { BaseHttpService } from '../core/services/base-http.service';
import {
  DashboardMetrics,
  TopPartners,

  TopServicesData,
  RevenuePeriodPoint,
  TopCitiesPoint,
 
  TopPartner,
  TopCityApiItem,
  TopPartnerApiItem,
} from '../models/dashboard.model';
import { HttpParams } from '@angular/common/http';
import { ApiResponse } from '../core/models/api-response.model';
import { environment } from '../../environments/environment';
import { PeriodType } from '../core/enums/period-type.enum';
import { MedalType } from '../core/enums/medal-type.enum';

interface ApiTopServiceDto {
  serviceName: string;
  count: number;
}

interface ApiTopServicesPaginatedDto {
  data: ApiTopServiceDto[];
  total: number;
  hasMore: boolean;
  totalBookings: number;
}

interface ApiRevenueDto {
  day: string;
  amount: number;
}

interface ApiMetricItemDto {
  value: number;
  percentageChange: number;
  isPositive: boolean;
}

interface ApiMetricsResponseDto {
  metrics: ApiMetricItemDto[];
}

const SERVICE_COLORS = [
  '#4F8EF7',
  '#F4A261',
  '#2EC4B6',
  '#A78BFA',
  '#6D6AF5',
  '#F87171',
  '#34D399',
];

const PERIOD_FILTER: Record<PeriodType, number> = {
  week: 0,
  month: 1,
  year: 2,
};

const CITY_COLORS: string[] = ['#F4A261', '#6D6AF5', '#2EC4B6', '#F87171', '#A78BFA'];

const MEDAL_MAP: Record<number, MedalType> = {
  0: MedalType.Gold,
  1: MedalType.Silver,
  2: MedalType.Bronze,
};

const PERIOD_PARAM: Record<PeriodType, string> = {
  week: PeriodType.Week,
  month:PeriodType.Month,
  year: PeriodType.Year,
};

const EMPTY_TOP_PARTNERS: TopPartners = { partners: [] };

const DASHBOARD_ENDPOINTS = {
  TOP_PARTNERS: 'dashboard/top-partners',
};

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly imageBaseUrl: string = environment.apiUrl.replace('/api', '');

  constructor(private readonly http: BaseHttpService) {
    this.loadMetrics();
  }

  private readonly _metricsLoading = signal<boolean>(true);
  readonly metricsLoading = this._metricsLoading.asReadonly();

  private readonly _metrics = signal<DashboardMetrics>({
    totalServicesBooked: { value: 0, changePercent: 0, isPositive: true },
    activeUsers: { value: 0, changePercent: 0, isPositive: true },
    activeServicePartners: { value: 0, changePercent: 0, isPositive: true },
    totalRevenue: { value: 0, changePercent: 0, isPositive: true },
  });

  readonly metrics = this._metrics.asReadonly();

  private readonly _topCities = signal<Record<PeriodType, TopCitiesPoint[]>>({
    week: [],
    month: [],
    year: [],
  });

  readonly topPartners = signal<TopPartners>(EMPTY_TOP_PARTNERS);

  private readonly _topServices = signal<TopServicesData>({
    totalBookings: 0,
    services: [],
    hasMore: false,
    total: 0,
  });

  private readonly _revenue = signal<RevenuePeriodPoint[]>([]);

  readonly topCitiesSignal = this._topCities.asReadonly();

  topCities(period: PeriodType = PeriodType.Week): TopCitiesPoint[] {
    return this._topCities()[period];
  }

  topServices(): TopServicesData {
    return this._topServices();
  }

  revenueOverview(): RevenuePeriodPoint[] {
    return this._revenue();
  }

  private loadMetrics(): void {
    this._metricsLoading.set(true);

    this.http.get<ApiMetricsResponseDto>('dashboard/metrics').subscribe({
      next: (res) => {
        if (!res.data) return;
        const m = res.data.metrics;
        this._metrics.set({
          totalServicesBooked: {
            value: m[0].value,
            changePercent: m[0].percentageChange,
            isPositive: m[0].isPositive,
          },
          activeUsers: {
            value: m[1].value,
            changePercent: m[1].percentageChange,
            isPositive: m[1].isPositive,
          },
          activeServicePartners: {
            value: m[2].value,
            changePercent: m[2].percentageChange,
            isPositive: m[2].isPositive,
          },
          totalRevenue: {
            value: m[3].value,
            changePercent: m[3].percentageChange,
            isPositive: m[3].isPositive,
          },
        });
      },
      error: () => {
        this._metricsLoading.set(false);
      },
      complete: () => {
        this._metricsLoading.set(false);
      },
    });
  }



loadTopCities(period: PeriodType): Promise<void> {
  const params = new HttpParams().set('filter', PERIOD_PARAM[period]);

  return firstValueFrom(
    this.http
      .get<TopCityApiItem[]>('dashboard/top-cities', { params })
      .pipe(
        map((res: ApiResponse<TopCityApiItem[]>) => {
          if (!res.data) return;
          const points: TopCitiesPoint[] = this.transformCities(res.data);
          this._topCities.update((current) => ({
            ...current,
            [period]: points,
          }));
        })
      )
  );
}

loadTopPartners(): Promise<void> {
  return firstValueFrom(
    this.http
      .get<TopPartnerApiItem[]>(DASHBOARD_ENDPOINTS.TOP_PARTNERS)
      .pipe(
        map((res: ApiResponse<TopPartnerApiItem[]>) => {
          if (!res.data) return;

          const partners: TopPartner[] = res.data.map(
            (item: TopPartnerApiItem, index: number) => ({
              rank: index + 1,
              name: item.name,
              role: item.serviceType,
              avatar: item.image ? `${this.imageBaseUrl}${item.image}` : null,
              completedBookings: item.completed,
              medalType: MEDAL_MAP[index] ?? null,
            })
          );

          this.topPartners.set({ partners });
        })
      )
  );
}
  private transformCities(apiItems: TopCityApiItem[]): TopCitiesPoint[] {
    if (!apiItems.length) return [];

    const labels: string[] = apiItems[0].labels;

    return labels.map((label: string, labelIndex: number) => ({
      label,
      cities: apiItems.map((item: TopCityApiItem, cityIndex: number) => ({
        city: item.city,
        bookings: item.data[labelIndex] ?? 0,
        color: CITY_COLORS[cityIndex] ?? '#cccccc',
      })),
    }));
  }

  async loadTopServices(period: PeriodType, page = 1, limit = 5): Promise<void> {
    const raw = await firstValueFrom(
      this.http
        .get<ApiTopServicesPaginatedDto>('dashboard/top-services', {
          params: { filter: PERIOD_FILTER[period], pageNumber: page, pageSize: limit },
        })
        .pipe(map((res) => res.data!))
    );

    const newServices = raw.data.map((item, i) => ({
      name: item.serviceName,
      bookings: item.count,
      color: SERVICE_COLORS[((page - 1) * limit + i) % SERVICE_COLORS.length],
    }));

    if (page === 1) {
      this._topServices.set({
        totalBookings: raw.totalBookings,
        services: newServices,
        hasMore: raw.hasMore,
        total: raw.total,
      });
    } else {
      const prev = this._topServices();
      this._topServices.set({
        ...prev,
        services: [...prev.services, ...newServices],
        hasMore: raw.hasMore,
      });
    }
  }

  async loadRevenue(period: PeriodType): Promise<void> {
    const data = await firstValueFrom(
      this.http
        .get<ApiRevenueDto[]>('dashboard/revenue', {
          params: { filter: PERIOD_FILTER[period] },
        })
        .pipe(map((res) => res.data!))
    );

    this._revenue.set(
      data.map((item) => ({
        label: item.day.slice(0, 3),
        revenue: item.amount,
      }))
    );
  }
}
