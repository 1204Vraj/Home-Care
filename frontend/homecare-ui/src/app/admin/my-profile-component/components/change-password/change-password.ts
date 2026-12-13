import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { SecondaryButton } from '../../../../shared/components/buttons/secondary-button/secondary-button.component';
import { PrimaryButton } from '../../../../shared/components/buttons/primary-button/primary-button.component';
import { InputsComponent } from '../../../../shared/components/inputs/inputs.components';

function passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
  const newPassword = group.get('newPassword')?.value;
  const confirmPassword = group.get('confirmPassword')?.value;

  if (confirmPassword && newPassword !== confirmPassword) {
    group.get('confirmPassword')?.setErrors({ passwordMismatch: true });
    return { passwordMismatch: true };
  } else {
    // Clear only the mismatch error, preserve other errors
    const confirmErrors = group.get('confirmPassword')?.errors;
    if (confirmErrors) {
      const { passwordMismatch, ...rest } = confirmErrors;
      group.get('confirmPassword')?.setErrors(Object.keys(rest).length ? rest : null);
    }
    return null;
  }
}

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PrimaryButton, SecondaryButton, InputsComponent],
  templateUrl: './change-password.html',
  styleUrl: './change-password.css',
})
export class ChangePassword implements OnInit {
  @Input() isOpen = false;
  @Input() serverError: string = '';

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<{
    currentPassword: string;
    newPassword: string;
  }>();
  @Output() serverErrorChange = new EventEmitter<string>();
  passwordForm!: FormGroup;
  formError = '';

  private readonly passwordPattern =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&^#])[A-Za-z\d@$!%*?&^#]/;

  constructor(private fb: FormBuilder) {}

  ngOnChanges() {
    if (this.serverError) {
      this.passwordForm.get('currentPassword')?.setErrors({
        serverError: true,
      });
    }
  }

  ngOnInit(): void {
    this.buildForm();
    this.passwordForm.get('currentPassword')?.valueChanges.subscribe(() => {
      this.serverErrorChange.emit('');
    });
  }

  private buildForm(): void {
    this.passwordForm = this.fb.group(
      {
        currentPassword: ['', [Validators.required]],
        newPassword: [
          '',
          [
            Validators.required,
            Validators.minLength(8),
            Validators.maxLength(15),
            Validators.pattern(this.passwordPattern),
          ],
        ],
        confirmPassword: ['', [Validators.required]],
      },
      { validators: passwordMatchValidator },
    );
  }

  onClose(): void {
    this.resetForm();
    this.close.emit();
  }

  onSave(): void {
    this.formError = '';

    this.passwordForm.markAllAsTouched();

    if (this.passwordForm.invalid) {
      return;
    }

    const { currentPassword, newPassword } = this.passwordForm.value;

    this.save.emit({ currentPassword, newPassword });
  }

  private resetForm(): void {
    this.passwordForm.reset();
    this.formError = '';
  }
}
