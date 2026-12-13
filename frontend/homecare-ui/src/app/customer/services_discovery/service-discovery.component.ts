import { APP_ROUTES } from '../../core/constants/app-routes.constants';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ServiceTypeService } from '../../services/service_types.service';
import { BannerService } from '../../services/banner.service';
import { ServiceService } from '../../services/service.service';
import { ServiceType } from '../../models/service_types.model';
import { BannerStats } from '../../models/banner.model';
import { ServiceModel } from '../../models/all_service/service.model';
import { environment } from '../../../environments/environment';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { ServiceFilterModel } from '../../models/all_service/service-filter.model';

@Component({
  selector: 'app-service-discovery',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './service-discovery.component.html',
  styleUrls: ['./service-discovery.component.css'],
})
export class ServiceDiscoveryComponent implements OnInit {
  environment = environment;

  banner: BannerStats | null = null;
  serviceTypes: ServiceType[] = [];
  searchResults: ServiceModel[] = [];
  searchTerm: string = '';

  isSearching: boolean = false;
  isLoadingMore: boolean = false;

  currentPage: number = 1;
  pageSize: number = 10;
  totalCount: number = 0;
  hasMoreResults: boolean = false;
  selectedServiceId: number | null = null;
  canScrollLeft: boolean = false;
  canScrollRight: boolean = true;

  private readonly MAX_PAGE_SIZE = 20;
  private searchSubject = new Subject<string>();

  constructor(
    private serviceTypeService: ServiceTypeService,
    private bannerService: BannerService,
    private serviceService: ServiceService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.serviceTypeService.getAll(1, 100).subscribe((res) => {
      this.serviceTypes = res.data.items ?? [];
      setTimeout(() => {
        const carousel = document.querySelector('.service-carousel') as HTMLElement;
        if (carousel) this.updateScrollState(carousel);
      }, 100);
    });

    this.bannerService.getBannerStats().subscribe((res) => {
      this.banner = res;
    });

    this.searchSubject.pipe(debounceTime(400), distinctUntilChanged()).subscribe((term) => {
      this.callBackendSearch(term, 1);
    });
  }

  private getValidatedPageSize(): number {
    return Math.min(this.pageSize, this.MAX_PAGE_SIZE);
  }

  search(): void {
    const term = this.searchTerm.trim();
    this.selectedServiceId = null;

    if (!term) {
      this.searchResults = [];
      this.currentPage = 1;
      this.hasMoreResults = false;
      this.totalCount = 0;
      this.isSearching = false;
      return;
    }

    this.searchSubject.next(term);
  }

  private callBackendSearch(term: string, page: number = 1): void {
    this.isSearching = true;

    const filter: ServiceFilterModel = {
      search: term,
      pageNumber: page,
      pageSize: this.getValidatedPageSize(),
      sortBy: 'serviceName',
      sortDirection: 'asc',
    };

    this.serviceService.getFilteredServices(filter).subscribe({
      next: (res) => {
        const items: ServiceModel[] = res.data?.items ?? [];
        this.totalCount = res.data?.totalCount ?? 0;

        if (page === 1) {
          this.searchResults = items;
        } else {
          this.searchResults = [...this.searchResults, ...items];
        }

        this.currentPage = page;
        this.hasMoreResults = page * this.getValidatedPageSize() < this.totalCount;

        this.isSearching = false;
      },
      error: () => {
        this.isSearching = false;
      },
    });
  }

  loadMore(): void {
    const term = this.searchTerm.trim();
    if (!term || this.isLoadingMore) return;

    this.isLoadingMore = true;
    const nextPage = this.currentPage + 1;

    const filter: ServiceFilterModel = {
      search: term,
      pageNumber: nextPage,
      pageSize: this.getValidatedPageSize(),
      sortBy: 'serviceName',
      sortDirection: 'asc',
    };

    this.serviceService.getFilteredServices(filter).subscribe({
      next: (res) => {
        const items: ServiceModel[] = res.data?.items ?? [];
        this.totalCount = res.data?.totalCount ?? 0;

        this.searchResults = [...this.searchResults, ...items];
        this.currentPage = nextPage;
        this.hasMoreResults = nextPage * this.getValidatedPageSize() < this.totalCount;

        this.isLoadingMore = false;
      },
      error: () => {
        this.isLoadingMore = false;
      },
    });
  }

  selectService(service: ServiceModel): void {
    this.searchTerm = service.serviceName;
    this.selectedServiceId = service.id;
    this.searchResults = [];
    this.hasMoreResults = false;
  }

  onSearch(): void {
    const term = this.searchTerm.trim();
    if (!term) return;

    if (this.selectedServiceId) {
      this.router.navigate([
        APP_ROUTES.CUSTOMER.ROOT,
        APP_ROUTES.CUSTOMER.SERVICE_DETAILS,
        this.selectedServiceId,
      ]);
      this.selectedServiceId = null;
      return;
    }

    const filter: ServiceFilterModel = {
      search: term,
      pageNumber: 1,
      pageSize: this.getValidatedPageSize(),
    };

    this.serviceService.getFilteredServices(filter).subscribe({
      next: (res) => {
        const services: ServiceModel[] = res.data?.items ?? [];

        if (services && services.length > 0) {
          this.router.navigate([
            APP_ROUTES.CUSTOMER.ROOT,
            APP_ROUTES.CUSTOMER.SERVICE_DETAILS,
            services[0].id,
          ]);
        }
      },
    });
  }

  onDropdownScroll(event: Event): void {
    const target = event.target as HTMLElement;

    const atBottom = target.scrollHeight - target.scrollTop <= target.clientHeight + 10;

    if (atBottom && this.hasMoreResults && !this.isLoadingMore) {
      this.loadMore();
    }
  }

  trackByService(index: number, service: ServiceType): number {
    return service.id;
  }

  scrollLeft(carousel: HTMLElement): void {
    carousel.scrollBy({ left: -300, behavior: 'smooth' });
    setTimeout(() => this.updateScrollState(carousel), 350);
  }

  scrollRight(carousel: HTMLElement): void {
    carousel.scrollBy({ left: 180, behavior: 'smooth' });
    setTimeout(() => this.updateScrollState(carousel), 350);
  }

  updateScrollState(carousel: HTMLElement): void {
    this.canScrollLeft = carousel.scrollLeft > 0;
    this.canScrollRight = carousel.scrollLeft + carousel.clientWidth < carousel.scrollWidth - 2;
  }
  navigateToServiceType(service: ServiceType): void {
    this.router.navigate([
      APP_ROUTES.CUSTOMER.ROOT,
      APP_ROUTES.CUSTOMER.SERVICE_TYPE_MAIN,
      service.id,
    ]);
  }
  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/icons/default_service_icon.svg';
  }
}
