import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxSliderModule, Options } from '@angular-slider/ngx-slider';
import { PrimaryButton } from '../../../shared/components/buttons/primary-button/primary-button.component';
import { SecondaryButton } from '../../../shared/components/buttons/secondary-button/secondary-button.component';
import { InputsComponent } from '../../../shared/components/inputs/inputs.components';

export interface PaymentsFilterOutput {
  amountMin?: number | null;
  amountMax?: number | null;
  paymentMethod?: string | null;
}

@Component({
  selector: 'app-payments-filter',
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
  templateUrl: './payments-filter.component.html',
  styleUrls: ['./payments-filter.component.css'],
})
export class PaymentsFilterComponent {
  @Output() apply = new EventEmitter<PaymentsFilterOutput>();

  isOpen = false;

  model = {
    amountMin: 0,
    amountMax: 99999,
    paymentMethod: null as string | null,
  };

  paymentMethodOptions = [
    { label: 'All', value: null },
    { label: 'Cash', value: '0' },
    { label: 'Card', value: '1' },
  ] as { label: string; value: string | null }[];

  amountSliderOptions: Options = {
    floor: 0,
    ceil: 99999,
    step: 1,
    showTicks: false,
    hideLimitLabels: true,
    translate: (value: number): string => '$' + value.toLocaleString(),
  };

  open() {
    this.isOpen = true;
  }

  close() {
    this.isOpen = false;
  }

  applyFilter() {
    const isDefaultRange = this.model.amountMin === 0 && this.model.amountMax === 99999;

    this.apply.emit({
      amountMin: isDefaultRange ? null : this.model.amountMin,
      amountMax: isDefaultRange ? null : this.model.amountMax,
      paymentMethod: this.model.paymentMethod,
    });

    this.close();
  }

  clear() {
    this.model.amountMin = 0;
    this.model.amountMax = 99999;
    this.model.paymentMethod = null;

    this.apply.emit({ amountMin: null, amountMax: null, paymentMethod: null });
  }
}
