import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PaymentApiService } from '../../../services/payment-api.service';
import { BookingApiService } from '../../../services/booking-api.service';
import { CardPaymentIntentResponse } from '../../../models/payment.models';
import { APP_ROUTES } from '../../../core/constants/app-routes.constants';
import { PaymentSummaryComponent } from '../payment-summary/payment-summary.component';
import { GlobalService } from '../../../core/services/global.service';
import { PAYMENT_MESSAGES } from '../../../core/constants/app-messages.constants';
import { PrimaryButton } from '../../../shared/components/buttons/primary-button/primary-button.component';
import { ButtonPrimaryOutline } from '../../../shared/components/buttons/button-primary-outline/button-primary-outline.component';

declare var Stripe: any;

const PAYMENT_TIMEOUT_SECONDS = 10 * 60;

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, PaymentSummaryComponent,PrimaryButton, ButtonPrimaryOutline],
  templateUrl: './payment.component.html',
  styleUrl: './payment.component.css',
})
export class PaymentComponent implements OnInit, OnDestroy {
  bookingId!: number;
  totalAmount: number = 0;
  serviceId: number = 0;
  appliedCoupon: string | null = null;

  isLoading = false;
  isConfirming = false;
  isSwitching = false;
  isCancelling = false;

  timeRemaining = PAYMENT_TIMEOUT_SECONDS;
  timerExpired = false;
  private timerInterval: any = null;

  private paymentCompleted = false;

  private stripe: any = null;
  private cardNumberElement: any = null;
  private cardExpiryElement: any = null;
  private cardCvcElement: any = null;
  private clientSecret = '';
  private paymentIntentId = '';

  constructor(
    private router: Router,
    private global: GlobalService,
    private paymentApi: PaymentApiService,
    private bookingApi: BookingApiService,
  ) {}

  ngOnInit(): void {
    const raw = sessionStorage.getItem('paymentSession');
    if (!raw) {
      this.router.navigate([`${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.CHECKOUT}/${this.serviceId}`]);
      return;
    }
    const session = JSON.parse(raw) as {
      bookingId: number;
      amount: number;
      serviceId?: number;
      appliedCoupon?: string | null;
    };
    sessionStorage.removeItem('paymentSession');

    this.bookingId = session.bookingId;
    this.totalAmount = session.amount;
    this.serviceId = session.serviceId ?? 0;
    this.appliedCoupon = session.appliedCoupon ?? null;

    sessionStorage.setItem('activeBookingId', String(this.bookingId));
    sessionStorage.setItem('activeServiceId', String(this.serviceId));

    this.startTimer();
    this.loadStripe();
    this.initiateCardPayment();
  }

  ngOnDestroy(): void {
    this.stopTimer();
    if (this.cardNumberElement) this.cardNumberElement.destroy();
    if (this.cardExpiryElement) this.cardExpiryElement.destroy();
    if (this.cardCvcElement) this.cardCvcElement.destroy();
    if (!this.paymentCompleted) {
      const id = this.bookingId || Number(sessionStorage.getItem('activeBookingId'));
      const sid = this.serviceId || Number(sessionStorage.getItem('activeServiceId'));
      sessionStorage.removeItem('activeBookingId');
      sessionStorage.removeItem('activeServiceId');
      if (id) {
        this.bookingApi.cancelBooking(id).subscribe();
      }
      if (sid) {
        this.router.navigate([`/${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.CHECKOUT}/${sid}`]);
      }
    }
  }

  private startTimer(): void {
    this.timerInterval = setInterval(() => {
      this.timeRemaining--;
      if (this.timeRemaining <= 0) {
        this.stopTimer();
        this.timerExpired = true;
        this.handleTimerExpiry();
      }
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  private handleTimerExpiry(): void {
    this.paymentCompleted = true;
    this.global.showWarning(PAYMENT_MESSAGES.TIMER_EXPIRED, PAYMENT_MESSAGES.TIMER_EXPIRED_TITLE);
    this.bookingApi.cancelBooking(this.bookingId).subscribe();
    setTimeout(() => {
      this.router.navigate([`/${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.CHECKOUT}/${this.serviceId}`]);
    }, 2000);
  }

  get timerDisplay(): string {
    const m = Math.floor(this.timeRemaining / 60)
      .toString()
      .padStart(2, '0');
    const s = (this.timeRemaining % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  get timerUrgent(): boolean {
    return this.timeRemaining <= 60;
  }

  openCancelModal(): void {
    const modal = new (window as any).bootstrap.Modal(
      document.getElementById('cancelBookingModal')
    );
    modal.show();
  }
  
  closeCancelModal(): void {
    const modal = (window as any).bootstrap.Modal.getInstance(
      document.getElementById('cancelBookingModal')
    );
    modal?.hide();
  }
  
  confirmCancel(): void {
    this.closeCancelModal();
    if (this.isCancelling) return;
    this.isCancelling = true;
    this.stopTimer();
    this.paymentCompleted = true;
    sessionStorage.removeItem('activeBookingId');
    sessionStorage.removeItem('activeServiceId');
    sessionStorage.removeItem('checkoutState');
    this.bookingApi.cancelBooking(this.bookingId).subscribe({
      next: () =>
        this.router.navigate([
          `/${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.HOME}`,
        ]),
      error: () =>
        this.router.navigate([
          `/${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.HOME}`,
        ]),
    });
    this.global.showSuccess(PAYMENT_MESSAGES.BOOKING_CANCELLED);
  }

  private loadStripe(): void {
    if (typeof Stripe !== 'undefined') {
      this.initStripe();
      return;
    }
    const script = document.createElement('script');
    script.src = PAYMENT_MESSAGES.STRIPE_SCRIPT_URL;
    script.onload = () => this.initStripe();
    document.head.appendChild(script);
  }

  private initStripe(): void {
    this.stripe = Stripe(PAYMENT_MESSAGES.STRIPE_PUBLIC_KEY);
  }

  private initiateCardPayment(): void {
    this.isLoading = true;
    this.paymentApi.initiateCardPayment(this.bookingId).subscribe({
      next: (res) => {
        this.isLoading = false;
        const data = res.data as CardPaymentIntentResponse;
        this.clientSecret = data.clientSecret;
        this.paymentIntentId = data.paymentIntentId;
        this.totalAmount = data.amount;
        setTimeout(() => this.mountCard(), 100);
      },
      error: (err) => {
        this.isLoading = false;
        this.global.showError(
          err?.error?.Message || err?.error?.message || PAYMENT_MESSAGES.INITIATE_FAILED,
          PAYMENT_MESSAGES.ERROR_TITLE,
        );
      },
    });
  }

  private mountCard(): void {
    if (!this.stripe) return;
    const elements = this.stripe.elements();

    const style = {
      base: {
        fontFamily: "'Alexandria', sans-serif",
        fontSize: '16px',
        color: '#1a1a1a',
        '::placeholder': { color: '#aaa' },
      },
    };

    this.cardNumberElement = elements.create('cardNumber', { style, showIcon: true });
    this.cardNumberElement.mount('#stripe-card-number');

    this.cardExpiryElement = elements.create('cardExpiry', { style });
    this.cardExpiryElement.mount('#stripe-card-expiry');

    this.cardCvcElement = elements.create('cardCvc', { style });
    this.cardCvcElement.mount('#stripe-card-cvc');
  }

  confirmPayment(): void {
    if (!this.stripe || !this.cardNumberElement || this.isConfirming) return;
    this.isConfirming = true;

    this.stripe
      .confirmCardPayment(this.clientSecret, {
        payment_method: { card: this.cardNumberElement },
      })
      .then((result: any) => {
        if (result.error) {
          this.isConfirming = false;
          this.global.showError(
            result.error.message || PAYMENT_MESSAGES.CARD_FAILED,
            PAYMENT_MESSAGES.CARD_FAILED_TITLE,
          );
        } else if (result.paymentIntent?.status === 'succeeded') {
          this.confirmWithBackend();
        }
      });
  }

  private confirmWithBackend(): void {
    this.paymentApi
      .confirmCardPayment({
        bookingId: this.bookingId,
        paymentIntentId: this.paymentIntentId,
      })
      .subscribe({
        next: () => {
          this.isConfirming = false;
          this.navigateToSuccess();
        },
        error: (err) => {
          this.isConfirming = false;
          this.global.showError(
            err?.error?.Message || err?.error?.message || PAYMENT_MESSAGES.CONFIRM_FAILED,
            PAYMENT_MESSAGES.ERROR_TITLE,
          );
        },
      });
  }

  switchToCash(): void {
    if (this.isSwitching) return;
    this.isSwitching = true;

    this.paymentApi.switchToCash(this.bookingId).subscribe({
      next: () => {
        this.isSwitching = false;
        this.navigateToSuccess();
      },
      error: (err) => {
        this.isSwitching = false;
        this.global.showError(
          err?.error?.Message || err?.error?.message || PAYMENT_MESSAGES.SWITCH_CASH_FAILED,
          PAYMENT_MESSAGES.ERROR_TITLE,
        );
      },
    });
  }

  private navigateToSuccess(): void {
    this.paymentCompleted = true;
    this.stopTimer();
    sessionStorage.removeItem('activeBookingId');
    sessionStorage.removeItem('activeServiceId');
    this.global.showSuccess('Payment completed successfully!');
    this.router.navigate([`/${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.PAYMENT_SUCCESS}`],{ queryParams: { bookingId: this.bookingId } });
  }

  onTotalChanged(amount: number): void {
    this.totalAmount = amount;
  }
}
