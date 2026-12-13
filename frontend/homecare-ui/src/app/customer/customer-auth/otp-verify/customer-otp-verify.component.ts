import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { CustomerAuthService } from '../../../services/customer-auth.service';
import { APP_ROUTES } from '../../../core/constants/app-routes.constants';
import { GlobalService } from '../../../core/services/global.service';
import { CUSTOMER_AUTH_MESSAGES } from '../../../core/constants/app-messages.constants';

@Component({
  selector: 'app-customer-otp-verify',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './customer-otp-verify.component.html',
  styleUrls: ['./customer-otp-verify.component.css'],
})
export class CustomerOtpVerifyComponent {
  otp = '';
  isLoading = false;
  isResending = false;

  email: string = sessionStorage.getItem('customer_email') ?? '';
  name: string = sessionStorage.getItem('customer_name') ?? '';

  constructor(
    private router: Router,
    private customerAuthService: CustomerAuthService,
    private global: GlobalService
  ) {
    if (!this.email) {
      this.router.navigate([
        `/${APP_ROUTES.CUSTOMER_AUTH.ROOT}/${APP_ROUTES.CUSTOMER_AUTH.SIGN_IN}`,
      ]);
    }
  }

  onOtpInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.otp = input.value.replace(/[^0-9]/g, '').slice(0, 4);
    input.value = this.otp;
  }

  verifyOtp(): void {
    if (!this.otp || this.otp.length !== 4) {
      this.global.showError(CUSTOMER_AUTH_MESSAGES.OTP_REQUIRED);
      return;
    }

    this.isLoading = true;

    this.customerAuthService
      .verifyOtp({ email: this.email, otp: this.otp, name: this.name })
      .subscribe({
        next: () => {
          this.isLoading = false;
          this.global.showSuccess(CUSTOMER_AUTH_MESSAGES.OTP_VERIFIED);
          this.router.navigate([`/${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.HOME}`]);
        },
        error: (err: HttpErrorResponse) => {
          this.isLoading = false;
          const message = err?.error?.message || CUSTOMER_AUTH_MESSAGES.OTP_INVALID;
          this.global.showError(message);
        },
      });
  }

  resendOtp(): void {
    if (!this.email) {
      this.global.showError(CUSTOMER_AUTH_MESSAGES.EMAIL_NOT_FOUND);
      return;
    }

    this.isResending = true;
    this.otp = '';

    this.customerAuthService.sendOtp({ email: this.email }).subscribe({
      next: () => {
        this.isResending = false;
        this.global.showSuccess(CUSTOMER_AUTH_MESSAGES.OTP_RESENT);
      },
      error: (err: HttpErrorResponse) => {
        this.isResending = false;
        const message = err?.error?.message || CUSTOMER_AUTH_MESSAGES.OTP_RESEND_FAILED;
        this.global.showError(message);
      },
    });
  }

  goBack(): void {
    this.router.navigate([`/${APP_ROUTES.CUSTOMER_AUTH.ROOT}/${APP_ROUTES.CUSTOMER_AUTH.SIGN_IN}`]);
  }
}