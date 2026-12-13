import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomerAuthService } from '../../../../services/customer-auth.service';
import { GlobalService } from '../../../../core/services/global.service';
import { CUSTOMER_AUTH_MESSAGES } from '../../../../core/constants/app-messages.constants';

@Component({
  selector: 'app-otp-verify-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './otp-verify-modal.component.html',
  styleUrls: ['./otp-verify-modal.component.css'],
})
export class OtpVerifyModalComponent {
  @Output() onClose = new EventEmitter<void>();
  @Output() onVerified = new EventEmitter<void>();

  otp = '';
  isLoading = false;
  isResending = false;

  email = sessionStorage.getItem('customer_email') ?? '';
  name = sessionStorage.getItem('customer_name') ?? '';

  constructor(private customerAuthService: CustomerAuthService, private global: GlobalService) {}

  onOtpInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.otp = input.value.replace(/[^0-9]/g, '').slice(0, 4);
    input.value = this.otp;
  }

  verifyOtp(): void {
    if (this.otp.length !== 4) return;
    this.isLoading = true;

    this.customerAuthService
      .verifyOtp({ email: this.email, otp: this.otp, name: this.name })
      .subscribe({
        next: () => {
          this.isLoading = false;
          this.global.showSuccess(CUSTOMER_AUTH_MESSAGES.OTP_VERIFIED);
          this.onVerified.emit();
        },
        error: (err) => {
          this.isLoading = false;
          this.global.showError(err?.error?.message || CUSTOMER_AUTH_MESSAGES.OTP_INVALID);
        },
      });
  }

  resendOtp(): void {
    this.isResending = true;
    this.otp = '';
    this.customerAuthService.sendOtp({ email: this.email }).subscribe({
      next: () => {
        this.isResending = false;
        this.global.showSuccess(CUSTOMER_AUTH_MESSAGES.OTP_RESENT);
      },
      error: (err) => {
        this.isResending = false;
        this.global.showError(err?.error?.message || CUSTOMER_AUTH_MESSAGES.OTP_RESEND_FAILED);
      },
    });
  }
}
