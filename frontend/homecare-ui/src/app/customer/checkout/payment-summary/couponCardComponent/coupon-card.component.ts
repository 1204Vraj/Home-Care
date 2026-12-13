import { Component, Input, Output, EventEmitter } from '@angular/core';
import { AvailableOffer } from '../../../../models/booking.model';
import { CouponConstants } from '../../../../core/constants/app-messages.constants';

@Component({
  selector: 'app-coupon-card',
  templateUrl: './coupon-card.component.html',
  styleUrls: ['./coupon-card.component.css'],
  standalone: true,
})
export class CouponCardComponent {
  @Input() offer!: AvailableOffer;
  @Input() appliedCouponCode: string | null = null;
  @Output() onApply = new EventEmitter<string>();

  protected readonly CouponConstants = CouponConstants;

  get isApplied(): boolean {
    return this.appliedCouponCode === this.offer.code;
  }

  applyCoupon(): void {
    if (!this.isApplied && !this.offer.isAlreadyUsed) {
      this.onApply.emit(this.offer.code);
    }
  }
}
