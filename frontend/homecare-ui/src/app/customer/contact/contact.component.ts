import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ContactService } from '../../services/contact.service';
import { InputsComponent } from '../../shared/components/inputs/inputs.components';
import { PrimaryButton } from '../../shared/components/buttons/primary-button/primary-button.component';
import { GlobalService } from '../../core/services/global.service';
import { CONTACT_MESSAGES } from '../../core/constants/app-messages.constants';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputsComponent, PrimaryButton],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
})
export class ContactComponent {
  form: FormGroup;
  submitted = false;
  loading = false;
  success = '';
  error = '';

  private phonePattern = /^[+]?[0-9]{10,15}$/;

  constructor(
    private fb: FormBuilder,
    private contact: ContactService,
    private global: GlobalService
  ) {
    this.form = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      phone: ['', [Validators.required, Validators.pattern(this.phonePattern)]],
      email: ['', [Validators.required, Validators.email]],
      message: ['', [Validators.required]],
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    this.submitted = true;
    this.form.markAllAsTouched();

    if (this.form.invalid) return;

    this.loading = true;

    this.contact.submit(this.form.value).subscribe({
      next: (res) => {
        this.loading = false;
        this.global.showSuccess(res.message || CONTACT_MESSAGES.SUCCESS);
        this.form.reset();
        this.submitted = false;
      },
      
      error: (err) => {
        this.loading = false;
      
        if (err.status === 400) {
          this.global.showError(CONTACT_MESSAGES.INVALID_DATA);
        } else if (err.status === 500) {
          this.global.showError(CONTACT_MESSAGES.SERVER_ERROR);
        } else if (err.status === 0) {
          this.global.showError(CONTACT_MESSAGES.CANNOT_CONNECT);
        } else {
          this.global.showError(CONTACT_MESSAGES.UNEXPECTED_ERROR);
        }
      
        console.error('Contact Error:', err);
      },
    });
  }
}
