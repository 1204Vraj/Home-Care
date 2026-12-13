import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { PaymentMethod } from '../../../../models/booking.model';
import { GlobalService } from '../../../../core/services/global.service';
import { BOOKING_MESSAGES } from '../../../../core/constants/app-messages.constants';

export interface SelectedPayment {
   value: PaymentMethod; 
  displayName: string;
}

@Component({
  selector: 'app-select-payment-method-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './select-payment-method-modal.component.html',
  styleUrl: './select-payment-method-modal.component.css',
})
export class SelectPaymentMethodModalComponent {
  @Output() onClose = new EventEmitter<void>();
  @Output() onSaved = new EventEmitter<SelectedPayment>();


  readonly PaymentMethod = PaymentMethod;

  selectedMethod: PaymentMethod | null = null;

  constructor(private globalService: GlobalService) {}

  select(method: PaymentMethod): void {
    this.selectedMethod = method;
  }

  save(): void {
    if (this.selectedMethod === null) {
      this.globalService.showError(BOOKING_MESSAGES.PAYMENT_REQUIRED);
      return;
    }

    const saved: SelectedPayment = {
      value: this.selectedMethod,
      displayName: this.selectedMethod === PaymentMethod.Card ? 'Debit/Credit Card' : 'Cash',
    };

    this.onSaved.emit(saved);
  }

  close(): void {
    this.onClose.emit();
  }
}
