import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PasswordResetService } from '../../../core/services/password-reset.service';
import { APP_ROUTES } from '../../../core/constants/app-routes.constants';
import { InputsComponent } from '../../../shared/components/inputs/inputs.components';
import { PrimaryButton } from '../../../shared/components/buttons/primary-button/primary-button.component';
import { GlobalService } from '../../../core/services/global.service';

function passwordStrengthValidator(control: AbstractControl): ValidationErrors | null {
  const value: string = control.value ?? '';
  if (!value) return null;
  const pattern = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&]).{8,15}$/;
  return pattern.test(value) ? null : { passwordStrength: true };
}

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, InputsComponent, PrimaryButton],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css'],
})
export class ResetPasswordComponent implements OnInit {
  resetForm: FormGroup;
  token: string = '';
  email: string = '';

  isLoading: boolean = false;
  isValidating: boolean = true;
  isTokenValid: boolean = false;
  tokenErrorMessage: string = '';
  errorMessage: string = '';
  successMessage: string = '';

  readonly loginRoute: string = `/${APP_ROUTES.AUTH.LOGIN}`;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private passwordResetService: PasswordResetService,
    private globalService: GlobalService,
  ) {
    this.resetForm = this.fb.group(
      {
        newPassword: ['', [Validators.required, passwordStrengthValidator]],
        confirmPassword: ['', [Validators.required]],
      },
      { validators: this.passwordMatchValidator },
    );
  }

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';

    if (!this.token) {
      this.isValidating = false;
      this.tokenErrorMessage = 'Invalid or missing reset link.';
      return;
    }

    this.passwordResetService.validateToken(this.token).subscribe({
      next: (response) => {
        this.isValidating = false;
        this.isTokenValid = true;
        this.email = response.data?.email ?? '';
      },
      error: (err) => {
        this.isValidating = false;
        this.isTokenValid = false;
        this.tokenErrorMessage =
          err?.error?.Message ?? 'This reset link is invalid or has expired.';
      },
    });
  }

  get newPasswordControl(): AbstractControl | null {
    return this.resetForm.get('newPassword');
  }

  get confirmPasswordControl(): AbstractControl | null {
    return this.resetForm.get('confirmPassword');
  }

  goToLogin(): void {
    this.router.navigate([this.loginRoute]);
  }

  private passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
    const newPw: string = group.get('newPassword')?.value ?? '';
    const confirmPw: string = group.get('confirmPassword')?.value ?? '';
    return newPw === confirmPw ? null : { passwordMismatch: true };
  }

  onSubmit(): void {
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const newPassword: string = this.resetForm.value.newPassword;
    const confirmPassword: string = this.resetForm.value.confirmPassword;

    this.passwordResetService.resetPassword(this.token, newPassword).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.successMessage = response.message;
        this.globalService.showSuccess(this.successMessage);
        setTimeout(() => this.router.navigate([APP_ROUTES.AUTH.LOGIN]), 2500);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err?.error?.Message ?? 'Something went wrong.';
      },
    });
  }
}
