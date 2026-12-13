import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ViewChild,
  ElementRef,
  NgZone,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ServiceManagementApiService } from '../../../services/service-management-api.service';
import { SubCategory } from '../../../models/service-management/subcategory.model';
import { ServiceModel } from '../../../models/all_service/service.model';
import { LeftNavComponent } from '../left-nav.component/left-nav.component';
import { CardsComponent } from '../cards.component/cards.component';
import { ServiceTypeHeaderComponent } from '../service-type-header.component/service-type-header.component';

const PAGE_SIZE = 3;

@Component({
  selector: 'app-service-type-main',
  standalone: true,
  imports: [CommonModule, ServiceTypeHeaderComponent, LeftNavComponent, CardsComponent],
  templateUrl: './service-type-main.component.html',
  styleUrl: './service-type-main.component.css',
})
export class ServiceTypeMainComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('sentinel') private sentinelRef!: ElementRef<HTMLDivElement>;

  serviceTypeId!: number;
  selectedSubCategory: SubCategory | null = null;
  activeSearchQuery = '';

  visibleServices: ServiceModel[] = [];
  totalCount = 0;

  isLoading = false;
  isLoadingMore = false;
  hasError = false;

  private currentPage = -1;
  private hasMorePages = true;

  get hasMore(): boolean {
    return this.hasMorePages;
  }

  private currentSubCategoryId: number | null = null;
  private observer!: IntersectionObserver;

  private cancelLoad$ = new Subject<void>();
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private api: ServiceManagementApiService,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      this.serviceTypeId = +params['id'];
      this.resetAll();
    });
  }

  ngAfterViewInit(): void {
    this.setupObserver();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.cancelLoad$.next();
    this.cancelLoad$.complete();
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSubCategorySelected(sub: SubCategory): void {
    this.selectedSubCategory = sub;
    this.currentSubCategoryId = sub.id;
    this.activeSearchQuery = '';
    this.resetServices();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.loadPage(0, true);
  }

  onSearchQuery(query: string): void {
    this.activeSearchQuery = query;
    this.selectedSubCategory = null;
    this.currentSubCategoryId = null;
    this.resetServices();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.loadPage(0, true);
  }

  get hasNoSearchResults(): boolean {
    return !!this.activeSearchQuery && !this.isLoading && this.visibleServices.length === 0;
  }

  get showSelectPrompt(): boolean {
    return !this.selectedSubCategory && !this.activeSearchQuery && !this.isLoading;
  }

  trackById(_i: number, svc: ServiceModel): number {
    return svc.id;
  }

  private setupObserver(): void {
    this.observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting;
        if (visible && this.hasMorePages && !this.isLoadingMore && !this.isLoading) {
          this.ngZone.run(() => this.loadPage(this.currentPage + 1));
        }
      },
      {
        threshold: 0.1,
      }
    );

    this.observer.observe(this.sentinelRef.nativeElement);
  }

  private loadPage(page: number, isFirstPage = false): void {
    if (page === this.currentPage && !isFirstPage) return;

    if (isFirstPage) {
      this.isLoading = true;
    } else {
      if (this.isLoadingMore || !this.hasMorePages) return;
      this.isLoadingMore = true;
    }

    this.hasError = false;

    const request = {
      serviceTypeId: this.serviceTypeId,
      pageNumber: page + 1,
      pageSize: PAGE_SIZE,
      ...(this.activeSearchQuery ? { search: this.activeSearchQuery } : {}),
      ...(!this.activeSearchQuery && this.currentSubCategoryId
        ? { subCategoryId: this.currentSubCategoryId }
        : {}),
    };

    this.api
      .getAllServices(request)
      .pipe(takeUntil(this.cancelLoad$), takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          const paged = res.data as any;
          const newServices: ServiceModel[] = paged?.items ?? [];
          const total: number = paged?.totalCount ?? 0;

          this.visibleServices = isFirstPage
            ? newServices
            : [...this.visibleServices, ...newServices];

          this.totalCount = total;
          this.currentPage = page;

          this.hasMorePages =
            newServices.length === PAGE_SIZE && this.visibleServices.length < total;

          this.isLoading = false;
          this.isLoadingMore = false;

          if (this.hasMorePages) {
            this.ngZone.runOutsideAngular(() => {
              setTimeout(() => {
                const sentinel = this.sentinelRef?.nativeElement;
                if (!sentinel) return;
                const rect = sentinel.getBoundingClientRect();
                const visible = rect.top < window.innerHeight && rect.bottom >= 0;
                if (visible) {
                  this.ngZone.run(() => this.loadPage(this.currentPage + 1));
                }
              }, 50);
            });
          }
        },
        error: () => {
          this.hasError = true;
          this.isLoading = false;
          this.isLoadingMore = false;
        },
      });
  }

  private resetAll(): void {
    this.selectedSubCategory = null;
    this.currentSubCategoryId = null;
    this.activeSearchQuery = '';
    this.resetServices();
  }

  private resetServices(): void {
    this.cancelLoad$.next();
    this.visibleServices = [];
    this.currentPage = -1;
    this.hasMorePages = true;
    this.isLoading = false;
    this.isLoadingMore = false;
    this.hasError = false;
    this.totalCount = 0;
  }
}