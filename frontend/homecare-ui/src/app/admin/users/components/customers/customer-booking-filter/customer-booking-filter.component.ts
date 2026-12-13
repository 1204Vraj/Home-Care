import { Component, EventEmitter, Output, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PrimaryButton } from '../../../../../shared/components/buttons/primary-button/primary-button.component';
import { Options } from '@angular-slider/ngx-slider';
import { NgxSliderModule } from '@angular-slider/ngx-slider';
import { InputsComponent } from '../../../../../shared/components/inputs/inputs.components';
import { TimePickerComponent } from '../../../../../shared/components/time-picker/time-picker.component';
import { AdminCustomerService } from '../../../../../services/admin-customer.service';
import { CustomerBookingFilter } from '../../../../../models/admin-customer.model';
import { SecondaryButton } from '../../../../../shared/components/buttons/secondary-button/secondary-button.component';

@Component({
  selector: 'app-customer-booking-filter',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SecondaryButton,
    PrimaryButton,
    NgxSliderModule,
    InputsComponent,
    TimePickerComponent,
  ],
  templateUrl: './customer-booking-filter.component.html',
  styleUrls: ['./customer-booking-filter.component.css'],
})
export class CustomerBookingFilterComponent implements OnChanges {
  @Input() customerId!: number;

  @Output() apply = new EventEmitter<CustomerBookingFilter>();

  isOpen = false;

  serviceTypeOptions: { label: string; value: string }[] = [];

  sliderOptions: Options = {
    floor: 0,
    ceil: 10000,
    step: 10,
    hideLimitLabels: true,
    hidePointerLabels: false,
    translate: (value: number): string => '$' + value,
  };

  paymentMethodOptions = [
    { label: 'Cash', value: 'Cash' },
    { label: 'Card', value: 'Card' },
  ];

  statusOptions = [
    { label: 'Pending', value: 'Pending' },
    { label: 'Completed', value: 'Completed' },
    { label: 'Cancelled', value: 'Cancelled' },
    { label: 'Confirmed', value: 'Confirmed' },
  ];

  values = {
    serviceType: '',
    date: '',
    time: '',
    fromAmount: 0,
    toAmount: 10000,
    paymentMethod: '',
    status: '',
  };

  constructor(private adminCustomerService: AdminCustomerService) {}

  ngOnChanges(): void {
    if (this.customerId) this.loadServiceTypes();
  }

  private loadServiceTypes(): void {
    if (!this.customerId) return;

    this.adminCustomerService.getCustomerServiceTypes(this.customerId).subscribe({
      next: (types) => {
        this.serviceTypeOptions = types.map((t) => ({ label: t, value: t }));
      },
      error: () => {
        this.serviceTypeOptions = [];
      },
    });
  }

  open(): void {
    this.isOpen = true;
  }

  close(): void {
    this.isOpen = false;
  }

  onDateChange(value: Date | string | null): void {
    if (!value) {
      this.values.date = '';
      return;
    }
    const d = value instanceof Date ? value : new Date(value);
    if (isNaN(d.getTime())) {
      this.values.date = '';
      return;
    }

    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    this.values.date = `${yyyy}-${mm}-${dd}`;
  }

  applyFilter(): void {
    const filter: CustomerBookingFilter = {
      serviceType: this.values.serviceType || undefined,
      date: this.values.date || undefined,
      time: this.values.time || undefined,
      fromAmount: this.values.fromAmount > 0 ? this.values.fromAmount : undefined,
      toAmount: this.values.toAmount < 10000 ? this.values.toAmount : undefined,
      paymentMethod: this.values.paymentMethod || undefined,
      status: this.values.status || undefined,
    };
  
    this.apply.emit(filter);
    this.close();
  }

  clear(): void {
    this.values = {
      serviceType: '',
      date: '',
      time: '',
      fromAmount: 0,
      toAmount: 10000,
      paymentMethod: '',
      status: '',
    };
    this.apply.emit({});
  }
}
