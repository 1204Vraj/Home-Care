import { MedalType } from '../core/enums/medal-type.enum';
import { PeriodType } from '../core/enums/period-type.enum';

export interface MetricStat {
  value: number;
  changePercent: number;
  isPositive: boolean;
}

export interface DashboardMetrics {
  totalServicesBooked: MetricStat;
  activeUsers: MetricStat;
  activeServicePartners: MetricStat;
  totalRevenue: MetricStat;
}

export interface ServiceStat {
  name: string;
  bookings: number;
  color: string;
}

export interface TopServicesData {
  totalBookings: number;
  services: ServiceStat[];
  hasMore: boolean;
  total: number;
}

export interface RevenuePeriodPoint {
  label: string;
  revenue: number;
}

// export interface RevenueOverview {
//   week: RevenuePeriodPoint[];
//   month: RevenuePeriodPoint[];
//   year: RevenuePeriodPoint[];
// }
export interface RevenueOverview {
  [PeriodType.Week]: RevenuePeriodPoint[];
  [PeriodType.Month]: RevenuePeriodPoint[];
  [PeriodType.Year]: RevenuePeriodPoint[];
}
export interface CityBooking {
  city: string;
  bookings: number;
  color: string;
}

export interface TopCitiesPoint {
  label: string;
  cities: CityBooking[];
}

export interface TopCities {
  week: TopCitiesPoint[];
  month: TopCitiesPoint[];
  year: TopCitiesPoint[];
}

export interface TopPartners {
  partners: TopPartner[];
}

export interface DashboardData {
  metrics: DashboardMetrics;
  topServices: TopServicesData;
  revenueOverview: RevenueOverview;
  topCities: TopCities;
  topPartners: TopPartners;
}

export interface TopCityApiItem {
  city: string;
  labels: string[];
  data: number[];
}

export interface TopPartnerApiItem {
  name: string;
  serviceType: string;
  completed: number;
  image: string | null;
}

export interface TopPartner {
  rank: number;
  name: string;
  role: string;
  avatar: string | null;
  completedBookings: number;
  medalType: MedalType | null;
}
