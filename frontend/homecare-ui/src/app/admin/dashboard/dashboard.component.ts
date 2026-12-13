import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { MetricCard } from './metric-card/metric-card';
import { DashboardService } from '../../services/dashboard.service';
import { PeriodType } from '../../core/enums/period-type.enum';
import { PartnerLeaderboard } from './partner-leaderboard/partner-leaderboard';
import { DonutChart } from './donut-chart/donut-chart';
import { BarChart } from './bar-chart/bar-chart';
import { LineChart } from './line-chart/line-chart';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MetricCard, DonutChart, BarChart, LineChart, PartnerLeaderboard],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class Dashboard implements OnInit {
  private readonly dashboardService = inject(DashboardService);

  readonly servicesPage = signal(1);

  readonly metrics = this.dashboardService.metrics;

readonly servicesPeriod = signal<PeriodType>(PeriodType.Week);
readonly revenuePeriod  = signal<PeriodType>(PeriodType.Week);
readonly citiesPeriod   = signal<PeriodType>(PeriodType.Week);

  readonly metricsLoading = this.dashboardService.metricsLoading;

  readonly servicesLoading = signal(false);
  readonly revenueLoading = signal(false);

  readonly citiesLoading = signal(false);
  readonly partnersLoading = signal(false);

  readonly topServicesData = computed(() => this.dashboardService.topServices());
  readonly revenueData = computed(() => this.dashboardService.revenueOverview());

  readonly citiesData = computed(() => {
    const period = this.citiesPeriod();

    return this.dashboardService.topCitiesSignal()[period] ?? [];
  });

  readonly topPartnersData = computed(() => this.dashboardService.topPartners()?.partners ?? []);

  readonly metricCards = computed(() => [
    {
      label: 'Total Services Booked',
      icon: 'assets/images/total_service.svg',
      stat: this.metrics().totalServicesBooked,
    },
    {
      label: 'Active Users',
      icon: 'assets/images/active_user.svg',
      stat: this.metrics().activeUsers,
    },
    {
      label: 'Active Service Partners',
      icon: 'assets/images/active_service_partner.svg',
      stat: this.metrics().activeServicePartners,
    },
    {
      label: 'Total Revenue',
      icon: 'assets/images/total_revenue.svg',
      stat: this.metrics().totalRevenue,
    },
  ]);

  ngOnInit(): void {
    this.fetchTopServices(this.servicesPeriod(), 1);
    this.fetchRevenue(this.revenuePeriod());
    this.fetchTopCities(this.citiesPeriod());
    this.fetchTopPartners();
  }

  onServicesPeriodChange(period: PeriodType): void {
    this.servicesPeriod.set(period);
    this.servicesPage.set(1);
    this.fetchTopServices(period, 1);
  }

  onServicesLoadMore(): void {
    const currentData = this.topServicesData();
    if (!currentData.hasMore) return;

    const nextPage = this.servicesPage() + 1;
    this.servicesPage.set(nextPage);
    this.dashboardService.loadTopServices(this.servicesPeriod(), nextPage, 5);
  }

  onRevenuePeriodChange(period: PeriodType): void {
    this.revenuePeriod.set(period);
    this.fetchRevenue(period);
  }

  onCitiesPeriodChange(period: PeriodType): void {
    this.citiesPeriod.set(period);
    this.fetchTopCities(period);
  }

  private async fetchTopCities(period: PeriodType): Promise<void> {
    this.citiesLoading.set(true);
    try {
      await this.dashboardService.loadTopCities(period);
    } finally {
      this.citiesLoading.set(false);
    }
  }

  private async fetchTopPartners(): Promise<void> {
    this.partnersLoading.set(true);
    try {
      await this.dashboardService.loadTopPartners();
    } finally {
      this.partnersLoading.set(false);
    }
  }

  private async fetchTopServices(period: PeriodType, page: number): Promise<void> {
    this.servicesLoading.set(true);
    try {
      await this.dashboardService.loadTopServices(period, page, 5);
    } finally {
      this.servicesLoading.set(false);
    }
  }

  private async fetchRevenue(period: PeriodType): Promise<void> {
    this.revenueLoading.set(true);
    try {
      await this.dashboardService.loadRevenue(period);
    } finally {
      this.revenueLoading.set(false);
    }
  }
}
