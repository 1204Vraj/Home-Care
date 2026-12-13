import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PasswordResetService } from '../../../core/services/password-reset.service';
import { APP_ROUTES } from '../../../core/constants/app-routes.constants';
import { InputsComponent } from '../../../shared/components/inputs/inputs.components';
import { PrimaryButton } from '../../../shared/components/buttons/primary-button/primary-button.component';
import { GlobalService } from '../../../core/services/global.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, InputsComponent, PrimaryButton],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.css',
})
export class ForgotPasswordComponent {
  forgotForm: FormGroup;
  isLoading: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';

  readonly loginRoute: string = `/${APP_ROUTES.AUTH.LOGIN}`;

  constructor(
    private fb: FormBuilder,
    private passwordResetService: PasswordResetService,
     private globalService: GlobalService,
    private router: Router,
  ) {
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  get emailControl() {
    return this.forgotForm.get('email');
  }

  onSubmit(): void {
    if (this.forgotForm.invalid) {
      this.forgotForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const email: string = this.forgotForm.value.email;

    this.passwordResetService.forgotPassword(email).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.successMessage = response.message;
         this.globalService.showSuccess(this.successMessage);
        this.forgotForm.reset();
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err?.error?.Message ?? 'Something went wrong.';
      },
    });
  }
}
