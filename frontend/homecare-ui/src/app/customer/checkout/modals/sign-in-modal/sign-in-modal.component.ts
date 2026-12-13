import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CustomerAuthService } from '../../../../services/customer-auth.service';
import { GlobalService } from '../../../../core/services/global.service';
import { CUSTOMER_AUTH_MESSAGES } from '../../../../core/constants/app-messages.constants';

@Component({
  selector: 'app-sign-in-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './sign-in-modal.component.html',
  styleUrls: ['./sign-in-modal.component.css']
})
export class SignInModalComponent implements OnInit {
  @Output() onClose = new EventEmitter<void>();
  @Output() onOtpSent = new EventEmitter<void>(); 

  signInForm!: FormGroup;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private customerAuthService: CustomerAuthService,
    private global: GlobalService
  ) {}

  ngOnInit(): void {
    this.signInForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
      email: ['', [Validators.required, Validators.email,
        Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}$/)
      ]]
    });
  }

  get nameControl() { return this.signInForm.get('name'); }
  get emailControl() { return this.signInForm.get('email'); }

  onGetOtp(): void {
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
        this.onOtpSent.emit(); 
      },
      error: () => {
        this.isLoading = false; 
      }
    });
  }
}