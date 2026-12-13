import {
  Component,
  OnDestroy,
  AfterViewInit,
  ViewChild,
  ElementRef,
  inject,
  signal,
  computed,
  input,
  OnInit,
} from '@angular/core';
import { Router } from '@angular/router';
import { Subject, fromEvent } from 'rxjs';
import { takeUntil, debounceTime, map } from 'rxjs/operators';
import { APP_ROUTES } from '../../../core/constants/app-routes.constants';
import { ServiceManagementApiService } from '../../../services/service-management-api.service';
import { ServiceModel } from '../../../models/all_service/service.model';
import { BookingApiService } from '../../../services/booking-api.service';
import { PopularServiceResponseDto } from '../../../models/popular-service-response.model';

export interface ServiceItem {
  serviceId: number;
  name: string;
  price: number;
  imageUrl: string;
  bookingCount?: number;
}

@Component({
  selector: 'app-services-carousel',
  standalone: true,
  imports: [],
  templateUrl: './services-carousel.component.html',
  styleUrls: ['./services-carousel.component.css'],
})
export class ServicesCarouselComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('track') trackRef!: ElementRef<HTMLDivElement>;

  mode = input<'popular' | 'all'>('all');
  title = input<string>('');
  pageSize = input<number>(8);

  displayTitle = computed(
    () => this.title() || (this.mode() === 'popular' ? 'Popular Services' : 'All Services')
  );

  services = signal<ServiceItem[]>([]);
  loading = signal(true);
  error = signal(false);
  canScrollLeft = signal(false);
  canScrollRight = signal(false);

  showSkeleton = computed(() => this.loading() && this.services().length === 0);
  skeletons = computed(() => Array.from({ length: 5 }, (_, i) => i));

  private readonly router = inject(Router);
  private readonly serviceSvc = inject(ServiceManagementApiService);
  private readonly bookingSvc = inject(BookingApiService);

  private destroy$ = new Subject<void>();
  private ro?: ResizeObserver;

  ngOnInit(): void {
    this.loadServices();
  }

  ngAfterViewInit(): void {
    const el = this.trackRef.nativeElement;

    fromEvent(el, 'scroll')
      .pipe(debounceTime(30), takeUntil(this.destroy$))
      .subscribe(() => this.updateScrollState());

    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(() => this.updateScrollState());
      this.ro.observe(el);
    }

    this.checkAfterRender();
  }

  ngOnDestroy(): void {
    this.ro?.disconnect();
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadServices(): void {
    this.loading.set(true);
    this.error.set(false);
    this.mode() === 'popular' ? this.loadPopular() : this.loadAll();
  }

  //  Popular Services: GET /api/Booking/popular-services
  private loadPopular(): void {
    this.bookingSvc
      .getPopularServices(this.pageSize())
      .pipe(
        takeUntil(this.destroy$),
        map((res) => (res.data ?? []).map((s) => this.mapPopularToServiceItem(s)))
      )
      .subscribe({
        next: (items) => {
          this.services.set(items);
          this.loading.set(false);
          this.checkAfterRender();
        },
        error: (err) => {
          console.error('Failed to load popular services', err);
          this.loading.set(false);
          this.error.set(true);
        },
      });
  }

  //  All Services: POST /api/Services/list
  private loadAll(): void {
    this.serviceSvc.getAllServices({ pageNumber: 1, pageSize: this.pageSize() })
      .pipe(
        takeUntil(this.destroy$),
        map(res => (res.data?.items ?? [])
          .map((s: ServiceModel) => this.mapToServiceItem(s))
        )
      )
      .subscribe({
        next: (items) => {
          this.services.set(items);
          this.loading.set(false);
          this.checkAfterRender();
        },
        error: (err) => {
          console.error('Failed to load services', err);
          this.loading.set(false);
          this.error.set(true);
        },
      });
  }

  private mapPopularToServiceItem(s: PopularServiceResponseDto): ServiceItem {
    return {
      serviceId: s.serviceId,
      name: s.serviceName,
      price: s.price,
      bookingCount: s.bookingCount,
      imageUrl: s.imageUrl ?? 'assets/icons/default_service_icon.svg',
    };
  }

  private mapToServiceItem(s: ServiceModel): ServiceItem {
    return {
      serviceId: s.id,
      name: s.serviceName,
      price: s.price,
      imageUrl:
        s.serviceImages?.length > 0
          ? s.serviceImages[0].imageUrl
          : 'assets/icons/default_service_icon.svg',
    };
  }

  private checkAfterRender(): void {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => this.updateScrollState());
    });
  }

  updateScrollState(): void {
    const el = this.trackRef?.nativeElement;
    if (!el) return;
    const { scrollLeft, clientWidth, scrollWidth } = el;
    this.canScrollLeft.set(scrollLeft > 2);
    this.canScrollRight.set(scrollLeft + clientWidth < scrollWidth - 2);
  }

  scroll(direction: 1 | -1): void {
    this.trackRef.nativeElement.scrollBy({ left: direction * 254, behavior: 'smooth' });
  }

  navigateToDetail(serviceId: number): void {
    this.router.navigate([
      `/${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.SERVICE_DETAILS}/${serviceId}`,
    ]);
  }

  onSeeMore(): void {
    this.router.navigate([`/${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.SERVICES}`]);
  }

  onAdd(service: ServiceItem, event: Event): void {
    event.stopPropagation();
    this.router.navigate([`/${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.CHECKOUT}`,service.serviceId ]);
  }

  trackById(_: number, item: ServiceItem): number {
    return item.serviceId;
  }
}
