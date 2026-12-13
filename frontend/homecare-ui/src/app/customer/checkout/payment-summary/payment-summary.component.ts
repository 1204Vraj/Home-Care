import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
  ChangeDetectorRef,
} from '@angular/core';
import { BookingApiService } from '../../../services/booking-api.service';
import { CheckoutSummary, AvailableOffer } from '../../../models/booking.model';
import { CommonModule } from '@angular/common';
import { CouponCardComponent } from './couponCardComponent/coupon-card.component';
import { CouponOffersModalComponent } from './coupon-offers-modal/coupon-offers-modal.component';
import { CouponConstants } from '../../../core/constants/app-messages.constants';
import { ButtonPrimaryOutline } from '../../../shared/components/buttons/button-primary-outline/button-primary-outline.component';
import { PagedDataSource } from '../../../shared/utils/paged-data-source';
import { PagedResult } from '../../../models/service_types.model';
import { ApiResponse } from '../../../models/service_types.model';
import { Observable } from 'rxjs';

const OFFER_PAGE_SIZE = 5;

@Component({
  selector: 'app-payment-summary',
  standalone: true,
  imports: [CommonModule, CouponCardComponent, CouponOffersModalComponent, ButtonPrimaryOutline],
  templateUrl: './payment-summary.component.html',
  styleUrl: './payment-summary.component.css',
})
export class PaymentSummaryComponent implements OnChanges {
  @ViewChild('couponScroll') couponScrollRef!: ElementRef<HTMLDivElement>;
  @Input() serviceId!: number;
  @Input() selectedCurrency: string = 'INR';
  @Input() appliedCoupon: string | null = null;
  @Input() showOffer: boolean = true;

  @Output() couponApplied = new EventEmitter<string | null>();
  @Output() totalChanged = new EventEmitter<number>();

  protected readonly CouponConstants = CouponConstants;
  protected showOffersModal: boolean = false;

  protected canScrollLeft: boolean = false;
  protected canScrollRight: boolean = false;

  summary: CheckoutSummary | null = null;
  isLoading: boolean = false;

  offerDataSource!: PagedDataSource<AvailableOffer>;

  get offers(): AvailableOffer[] {
    return this.offerDataSource?.items ?? [];
  }

  constructor(
    private bookingApi: BookingApiService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['serviceId'] || changes['appliedCoupon']) {
      if (this.serviceId) {
        this.loadSummary();
      }
    }
  }

  loadSummary(): void {
    this.isLoading = true;
    this.bookingApi.getCheckoutSummary(this.serviceId, this.appliedCoupon ?? undefined).subscribe({
      next: (res) => {
        this.summary = res.data ?? null;
        if (this.summary) {
          this.totalChanged.emit(this.summary.totalAmount);
        }
        this.isLoading = false;

        this.initOfferDataSource();
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  initOfferDataSource(): void {
    this.offerDataSource = new PagedDataSource<AvailableOffer>(
      OFFER_PAGE_SIZE,
      (
        pageNumber: number,
        pageSize: number,
      ): Observable<ApiResponse<PagedResult<AvailableOffer>>> =>
        this.bookingApi.getActiveOffers(pageNumber, pageSize) as unknown as Observable<
          ApiResponse<PagedResult<AvailableOffer>>
        >,
    );
    this.offerDataSource.onItemsLoaded = (incoming: AvailableOffer[]) => {
      this.offerDataSource.items = [...this.offerDataSource.items, ...incoming];
      setTimeout(() => this.updateScrollState(), 0);
    };
    this.offerDataSource.loadMore();
  }

  onStripScrolledToEnd(): void {
    this.offerDataSource?.loadMore();
  }

  applyCoupon(code: string): void {
    this.couponApplied.emit(code);
  }

  removeCoupon(): void {
    this.couponApplied.emit(null);
  }

  scrollRight(): void {
    const el = this.couponScrollRef.nativeElement;
    el.scrollBy({ left: 180, behavior: 'smooth' });

    const nearEnd: boolean = el.scrollLeft + el.clientWidth >= el.scrollWidth - 50;
    if (nearEnd && !this.offerDataSource.isLastPage) {
      this.offerDataSource.loadMore();
    }
  }

  scrollLeft(): void {
    const el = this.couponScrollRef.nativeElement;
    el.scrollBy({ left: -180, behavior: 'smooth' });
  }

  private updateScrollState(): void {
    const el = this.couponScrollRef?.nativeElement;
    if (!el) return;

    this.canScrollLeft = el.scrollLeft > 0;

    const hasHiddenContent: boolean = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    this.canScrollRight = hasHiddenContent || !this.offerDataSource?.isLastPage;

    this.cdr.markForCheck();
  }

  onCouponStripScroll(): void {
    this.updateScrollState();

    const el = this.couponScrollRef.nativeElement;
    const nearEnd: boolean = el.scrollLeft + el.clientWidth >= el.scrollWidth - 50;
    if (nearEnd && !this.offerDataSource.isLastPage) {
      this.offerDataSource.loadMore();
    }
  }
}
