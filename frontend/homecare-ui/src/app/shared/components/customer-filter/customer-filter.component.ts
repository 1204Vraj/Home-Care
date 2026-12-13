import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PrimaryButton } from '../buttons/primary-button/primary-button.component';
import { SecondaryButton } from '../buttons/secondary-button/secondary-button.component';
import { NgxSliderModule, Options } from '@angular-slider/ngx-slider';
import { InputsComponent } from '../inputs/inputs.components';

@Component({
  selector: 'app-customer-filter',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PrimaryButton,
    SecondaryButton,
    NgxSliderModule,
    InputsComponent,
  ],
  templateUrl: './customer-filter.component.html',
  styleUrls: ['./customer-filter.component.css'],
})
export class CustomerFilterComponent {
  @Output() apply = new EventEmitter<{
    minBookings?: number | null;
    maxBookings?: number | null;
    status?: 'Active' | 'Blocked' | null;
  }>();

  isOpen = false;

  model = {
    minBookings: 0,
    maxBookings: 999,
    status: null as 'Active' | 'Blocked' | null,
  };

  statusOptions = [
    { label: 'All', value: null },
    { label: 'Active', value: 'Active' },
    { label: 'Blocked', value: 'Blocked' },
  ] as { label: string; value: 'Active' | 'Blocked' | null }[];

  bookingsSliderOptions: Options = {
    floor: 0,
    ceil: 999,
    step: 1,
    showTicks: false,
    hideLimitLabels: true,
    translate: (value: number): string => value.toString(),
  };

  open() {
    this.isOpen = true;
  }

  close() {
    this.isOpen = false;
  }

  applyFilter() {
    const isDefaultRange = this.model.minBookings === 0 && this.model.maxBookings === 999;

    this.apply.emit({
      minBookings: isDefaultRange ? null : this.model.minBookings,
      maxBookings: isDefaultRange ? null : this.model.maxBookings,
      status: this.model.status,
    });

    this.close();
  }

  clear() {
    this.model.minBookings = 0;
    this.model.maxBookings = 999;
    this.model.status = null;
    this.apply.emit({
      minBookings: null,
      maxBookings: null,
      status: null,
    });
  }
}
