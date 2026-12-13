import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CouponCardComponent } from '../couponCardComponent/coupon-card.component';
import { InfiniteScrollDirective } from '../../../../shared/directives/infinite-scroll.directive';
import { AvailableOffer } from '../../../../models/booking.model';
import { CouponConstants } from '../../../../core/constants/app-messages.constants';
import { PagedDataSource } from '../../../../shared/utils/paged-data-source';

@Component({
  selector: 'app-coupon-offers-modal',
  templateUrl: './coupon-offers-modal.component.html',
  styleUrls: ['./coupon-offers-modal.component.css'],
  standalone: true,
  imports: [CommonModule, CouponCardComponent, InfiniteScrollDirective],
})
export class CouponOffersModalComponent {
  @Input() offerDataSource!: PagedDataSource<AvailableOffer>;
  @Input() appliedCouponCode: string | null = null;

  @Output() onClose = new EventEmitter<void>();
  @Output() onApply = new EventEmitter<string>();

  protected readonly couponConstants = CouponConstants;

  get offers(): AvailableOffer[] {
    return this.offerDataSource?.items ?? [];
  }

  close(): void {
    this.onClose.emit();
  }

  applyCoupon(code: string): void {
    this.onApply.emit(code);
    this.close();
  }
}
