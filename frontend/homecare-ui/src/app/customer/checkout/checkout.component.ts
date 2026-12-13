import { Component, OnDestroy, OnInit } from '@angular/core';
import { Address } from '../../models/address.model';
import { SignInModalComponent } from './modals/sign-in-modal/sign-in-modal.component';
import { OtpVerifyModalComponent } from './modals/otp-verify-modal/otp-verify-modal.component';
import { CommonModule, Location } from '@angular/common';
import { SelectAddressModalComponent } from './select-address-modal/select-address-modal.component';
import { CustomerAuthService } from '../../services/customer-auth.service';
import { SelectedSlot } from '../../models/slot.model';
import {
  SelectedPayment,
  SelectPaymentMethodModalComponent,
} from './modals/payment-method-modal/select-payment-method-modal.component';
import { BookSlotModalComponent } from './modals/book-slot-modal/book-slot-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize, Subject, switchMap, takeUntil } from 'rxjs';
import { PaymentSummaryComponent } from './payment-summary/payment-summary.component';
import { CheckoutState, CreateBookingRequest, PaymentMethod } from '../../models/booking.model';
import { BookingApiService } from '../../services/booking-api.service';
import { GlobalService } from '../../core/services/global.service';
import { BOOKING_MESSAGES } from '../../core/constants/app-messages.constants';
import { STEP_ICONS } from '../../core/constants/step-icons.constants';
import { PrimaryButton } from '../../shared/components/buttons/primary-button/primary-button.component';
import { APP_ROUTES } from '../../core/constants/app-routes.constants';
import { STORAGE_KEYS } from '../../core/constants/storage.constants';
import { PaymentApiService } from '../../services/payment-api.service';
import { ButtonPrimaryOutline } from "../../shared/components/buttons/button-primary-outline/button-primary-outline.component";
@Component({
  selector: 'app-checkout',
  imports: [
    CommonModule,
    SignInModalComponent,
    OtpVerifyModalComponent,
    SelectAddressModalComponent,
    BookSlotModalComponent,
    SelectPaymentMethodModalComponent,
    PaymentSummaryComponent,
    PrimaryButton,
    ButtonPrimaryOutline
],

  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  serviceId: number = 0;
  totalAmount: number = 0;
  selectedCurrency: string = 'USD';
  appliedCoupon: string | null = null;
  isLoading = false;

  isLoggedIn = false;
  userEmail: string | null = null;
  selectedAddress: Address | null = null;
  showSignInModal = false;
  showOtpModal = false;
  showAddressModal = false;
  selectedSlot: SelectedSlot | null = null;
  showSlotModal = false;
  selectedPayment: SelectedPayment | null = null;
  showPaymentModal = false;

  constructor(
    private location: Location,
    private customerAuthService: CustomerAuthService,
    private route: ActivatedRoute,
    private router: Router,
    private bookingApi: BookingApiService,
    private globalService: GlobalService,
    private paymentApi: PaymentApiService,
  ) {}

  ngOnInit(): void {
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      this.serviceId = +params['id'];
      this.checkLoginStatus();
      this.restoreCheckoutState();
    });
  }

  private restoreCheckoutState(): void {
    const raw = sessionStorage.getItem(STORAGE_KEYS.CHECKOUT_STATE);
    if (!raw) return;

    const state = JSON.parse(raw) as CheckoutState;

    if (state.serviceId !== this.serviceId) {
      sessionStorage.removeItem(STORAGE_KEYS.CHECKOUT_STATE);
      return;
    }

    this.selectedAddress = state.selectedAddress;
    this.selectedSlot = state.selectedSlot;
    this.appliedCoupon = state.appliedCoupon;
    this.totalAmount = state.totalAmount;

    if (state.selectedPaymentValue !== null) {
      this.selectedPayment = {
        value: state.selectedPaymentValue,
        displayName: state.selectedPaymentDisplayName ?? '',
      };
    }

    sessionStorage.removeItem(STORAGE_KEYS.CHECKOUT_STATE);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  checkLoginStatus(): void {
    if (this.customerAuthService.isLoggedIn) {
      this.isLoggedIn = true;
      this.userEmail = this.customerAuthService.currentUser?.email ?? null;
    }
  }

  onAddressSelected(addr: Address): void {
    this.selectedAddress = addr;
    this.showAddressModal = false;
  }

  onSlotSaved(slot: SelectedSlot): void {
    this.selectedSlot = slot;
    this.showSlotModal = false;
  }

  onPaymentSaved(payment: SelectedPayment): void {
    this.selectedPayment = payment;
    this.showPaymentModal = false;
  }

  onVerified(): void {
    this.isLoggedIn = true;
    this.userEmail = this.customerAuthService.currentUser?.email ?? null;
    this.showOtpModal = false;
  }

  onCouponApplied(code: string | null): void {
    this.appliedCoupon = code;
  }

  onTotalChanged(amount: number): void {
    this.totalAmount = amount;
  }

  pay(): void {
    if (!this.selectedAddress || !this.selectedSlot || !this.selectedPayment) return;

    const addressId = this.selectedAddress.id;
    if (!addressId) {
      this.globalService.showError(BOOKING_MESSAGES.BOOKING_FAILED);
      return;
    }

    this.isLoading = true;

    this.bookingApi
      .reserveSlot({
        serviceId: this.serviceId,
        slotDate: this.selectedSlot.date,
        slotTime: this.selectedSlot.time,
      })
      .pipe(
        switchMap((reserveRes) => {
          const reservationId = reserveRes?.data?.reservationId;
          if (!reservationId) {
            throw new Error(BOOKING_MESSAGES.BOOKING_FAILED);
          }

          const request: CreateBookingRequest = {
            serviceId: this.serviceId,
            addressId,
            slotDate: this.selectedSlot!.date,
            slotTime: this.selectedSlot!.time,
            paymentMethod: this.selectedPayment!.value,
            couponCode: this.appliedCoupon ?? undefined,
            reservationId,
          };

          return this.bookingApi.createBooking(request);
        }),
        finalize(() => (this.isLoading = false)),
      )
      .subscribe({
        next: (res) => {
          const bookingId = res.data?.id;
          if (!bookingId) {
            this.globalService.showError(BOOKING_MESSAGES.BOOKING_FAILED);
            this.releaseSlot();
            return;
          }

          if (this.selectedPayment!.value === PaymentMethod.Cash) {
            this.paymentApi.switchToCash(bookingId).subscribe({
            
              next: () => {
                this.globalService.showSuccess('Booking confirmed successfully!');
                this.router.navigate(
                  [`/${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.PAYMENT_SUCCESS}`],
                  { queryParams: { bookingId } },
                );
              },
              error: () => {
                this.globalService.showError(BOOKING_MESSAGES.BOOKING_FAILED);
                this.releaseSlot();
              },
            });
          } else {
            sessionStorage.setItem(
              STORAGE_KEYS.CHECKOUT_STATE,
              JSON.stringify({
                serviceId: this.serviceId,
                selectedAddress: this.selectedAddress,
                selectedSlot: this.selectedSlot,
                selectedPaymentValue: this.selectedPayment!.value,
                appliedCoupon: this.appliedCoupon,
                totalAmount: this.totalAmount,
                selectedPaymentDisplayName: this.selectedPayment!.displayName,
              } satisfies CheckoutState),
            );
            sessionStorage.setItem(
              'paymentSession',
              JSON.stringify({
                bookingId,
                amount: this.totalAmount,
                serviceId: this.serviceId,
                appliedCoupon: this.appliedCoupon,
              }),
            );
            this.router.navigate([`/${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.PAYMENT}`]);
          }
        },
        error: () => {
          this.releaseSlot();
        },
      });
  }

  private releaseSlot(): void {
    if (!this.selectedSlot) return;
    this.bookingApi
      .releaseSlot({
        serviceId: this.serviceId,
        slotDate: this.selectedSlot.date,
        slotTime: this.selectedSlot.time,
      })
      .subscribe();
  }

  get bookingForIcon(): string {
    return this.isLoggedIn ? STEP_ICONS.DONE : STEP_ICONS.BOOKING_FOR.ACTIVE;
  }

  get addressIcon(): string {
    if (this.selectedAddress) return STEP_ICONS.DONE;
    if (this.isLoggedIn) return STEP_ICONS.ADDRESS.ACTIVE;
    return STEP_ICONS.ADDRESS.INACTIVE;
  }

  get slotIcon(): string {
    if (this.selectedSlot) return STEP_ICONS.DONE;
    if (this.selectedAddress) return STEP_ICONS.SLOT.ACTIVE;
    return STEP_ICONS.SLOT.INACTIVE;
  }

  get paymentIcon(): string {
    if (this.selectedPayment) return STEP_ICONS.DONE;
    if (this.selectedSlot) return STEP_ICONS.PAYMENT.ACTIVE;
    return STEP_ICONS.PAYMENT.INACTIVE;
  }

  goBack(): void {
    this.location.back();
  }
}
