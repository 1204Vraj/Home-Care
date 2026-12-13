import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewEncapsulation,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { SecondaryButton } from '../../../../shared/components/buttons/secondary-button/secondary-button.component';
import { PrimaryButton } from '../../../../shared/components/buttons/primary-button/primary-button.component';
import { InputsComponent } from '../../../../shared/components/inputs/inputs.components';
export interface ContactInfo {
  mobileNumber: string;
  email: string;
  address: string;
}
@Component({
  selector: 'app-edit-contact-info',
  imports: [
    CommonModule,
    PrimaryButton,
    SecondaryButton,
    FormsModule,
    InputsComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './edit-contact-info.html',
  styleUrl: './edit-contact-info.css',
  encapsulation: ViewEncapsulation.None,
})
export class EditContactInfo implements OnInit {
  @Input() isOpen = false;
  @Input() contactInfo: ContactInfo = { mobileNumber: '', email: '', address: '' };

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<ContactInfo>();

  form!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private el: ElementRef,
  ) {
    this.form = this.fb.group({
      mobileNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      email: ['', [Validators.required, Validators.email]],
      address: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    setTimeout(() => {
      this.form.setValue({
        mobileNumber: this.contactInfo.mobileNumber,
        email: this.contactInfo.email,
        address: this.contactInfo.address,
      });
    });
  }

  onClose(): void {
    this.close.emit();
  }

  onSave(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.save.emit(this.form.value);
  }

  ngOnChanges(): void {
    if (this.isOpen) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    } else {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }
  }

  ngOnDestroy(): void {
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  }
}
