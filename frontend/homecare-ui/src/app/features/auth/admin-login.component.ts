import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { APP_ROUTES } from '../../core/constants/app-routes.constants';
import { AuthService } from '../../core/services/auth.service';
import { InputsComponent } from '../../shared/components/inputs/inputs.components';
import { PrimaryButton } from '../../shared/components/buttons/primary-button/primary-button.component';
import { GlobalService } from '../../core/services/global.service';
import { ApiResponse } from '../../core/models/api-response.model';
import { ADMIN_LOGIN_MESSAGES } from '../../core/constants/app-messages.constants';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputsComponent, PrimaryButton, RouterLink],
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.css'],
})
export class AdminLogin {
  loginForm: FormGroup;
  isSubmitting = false;
  readonly messages = ADMIN_LOGIN_MESSAGES;
  readonly forgotPwRoute: string = APP_ROUTES.AUTH.FORGOT_PW;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private globalService: GlobalService
  ) {
    this.loginForm = this.fb.group({
      email: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}$/),
        ],
      ],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.maxLength(15),
          Validators.pattern(/^(?=.*[a-zA-Z])(?=.*\d)(?=.*[^a-zA-Z\d]).+$/),
        ],
      ],
    });
  }

  onSubmit() {
    this.loginForm.markAllAsTouched();
    if (this.loginForm.invalid) {
      return;
    }

    this.isSubmitting = true;

    const { email, password } = this.loginForm.value;

    this.authService.login(email, password).subscribe({
      next: (response: ApiResponse<null>) => {
        this.isSubmitting = false;
        if (response?.success) {
          this.globalService.showSuccess(this.messages.LOGIN_SUCCESS);
          this.router.navigate([APP_ROUTES.ADMIN.ROOT, APP_ROUTES.ADMIN.DASHBOARD]);
        } else {
          const message = response?.message || this.messages.LOGIN_FAILED;
          this.globalService.showError(message);
        }
      },
      error: (error) => {
        this.isSubmitting = false;
        const message = error?.error?.message || this.messages.INVALID_CREDENTIALS;
        this.globalService.showError(message);
      },
    });
  }
}
