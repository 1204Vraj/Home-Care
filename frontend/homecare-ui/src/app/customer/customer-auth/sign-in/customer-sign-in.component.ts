import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators, ReactiveFormsModule } from '@angular/forms';
import { CustomerAuthService } from '../../../services/customer-auth.service';
import { APP_ROUTES } from '../../../core/constants/app-routes.constants';
import { GlobalService } from '../../../core/services/global.service';
import { CUSTOMER_AUTH_MESSAGES } from '../../../core/constants/app-messages.constants';

@Component({
  selector: 'app-customer-sign-in',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './customer-sign-in.component.html',
  styleUrls: ['./customer-sign-in.component.css'],
})
export class CustomerSignInComponent implements OnInit {
  signInForm!: FormGroup;
  isLoading = false;
  submitted = false;

  // Validates name: no whitespace-only, valid characters (letters/spaces/.-'), not symbols-only
  // Returns null when empty — Validators.required handles that case to avoid double errors
  private nameValidator(control: AbstractControl): ValidationErrors | null {
    const name: string = control.value ?? '';

    if (!name) {
      return null;
    }
    if (!name.trim()) {
      return { whitespaceOnly: true };
    }
    if (!/^\p{L}/u.test(name)) {
      return { invalidStartChar: true };
    }
    if (!/^[\p{L} .'\-]{2,50}$/u.test(name)) {
      return { invalidFormat: true };
    }
    if (/^[ .'\-]+$/.test(name)) {
      return { symbolsOnly: true };
    }

    return null;
  }

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private customerAuthService: CustomerAuthService,
    private global: GlobalService
  ) {}

  ngOnInit(): void {
    this.signInForm = this.fb.group({
      name: ['', [Validators.required, this.nameValidator]],
      email: [
        '',
        [
          Validators.required,
          Validators.email,
          Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}$/),
        ],
      ],
    });
  }

  get nameControl() {
    return this.signInForm.get('name');
  }

  get emailControl() {
    return this.signInForm.get('email');
  }

  onGetOtp(): void {
    this.submitted = true;
    if (this.signInForm.invalid) {
      this.signInForm.markAllAsTouched();
      return;
    }

    const { email, name } = this.signInForm.value;
    this.isLoading = true;

    this.customerAuthService.sendOtp({ email }).subscribe({
      next: () => {
        sessionStorage.setItem('customer_email', email);
        sessionStorage.setItem('customer_name', name);
        this.isLoading = false;
        this.global.showSuccess(CUSTOMER_AUTH_MESSAGES.OTP_SENT);
        this.router.navigate([
          `/${APP_ROUTES.CUSTOMER_AUTH.ROOT}/${APP_ROUTES.CUSTOMER_AUTH.OTP_VERIFY}`,
        ]);
      },
      error: (err) => {
        this.isLoading = false;
        if ((err as any)?.handled) return;
        const message = err?.error?.message || CUSTOMER_AUTH_MESSAGES.OTP_SEND_FAILED;
        this.global.showError(message);
      },
    });
  }
}