import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PrimaryButton } from '../buttons/primary-button/primary-button.component';
import { SecondaryButton } from '../buttons/secondary-button/secondary-button.component';
import { NgxSliderModule, Options } from '@angular-slider/ngx-slider';
import { InputsComponent } from '../inputs/inputs.components';
import { GlobalService } from '../../../core/services/global.service';
import { OFFER_MESSAGES, OFFER_INPUT_ERRORS, OFFER_VALIDATION } from '../../../core/constants/app-messages.constants';

@Component({
  selector: 'app-offer-filter',
  standalone: true,
  imports: [CommonModule, FormsModule, PrimaryButton, SecondaryButton, NgxSliderModule, InputsComponent],
  templateUrl: './offer-filter.component.html',
  styleUrls: ['./offer-filter.component.css']
})
export class OfferFilterComponent {

  @Output() apply = new EventEmitter<{
    discountPercent?: string | null;
    minAppliedCount?: string | null;
    maxAppliedCount?: string | null;
    isActive?: string | null;
  }>();

  isOpen = false;

  model = {
    discountPercent: null as string | null,
    minAppliedCount: 0,
    maxAppliedCount: 99999,
    isActive: true
  };

  // Reuse same error map as the offers form — sourced from constants
  discountErrors = OFFER_INPUT_ERRORS.discount;

  appliedSliderOptions: Options = {
    floor: 0,
    ceil: 99999,
    step: 100,
    showTicks: false,
    showTicksValues: false,
    hideLimitLabels: true,
    translate: (value: number): string => {
      return value.toLocaleString();
    }
  };

  constructor(private global: GlobalService) {}

  open() {
    this.isOpen = true;
  }

  close() {
    this.isOpen = false;
  }

  applyFilter() {
    // Validate discount only when the user has entered a value
    if (this.model.discountPercent !== null && this.model.discountPercent !== '') {
      const discount = Number(this.model.discountPercent);
      if (isNaN(discount) || discount < OFFER_VALIDATION.MIN_DISCOUNT || discount > OFFER_VALIDATION.MAX_DISCOUNT) {
        this.global.showError(OFFER_MESSAGES.DISCOUNT_RANGE);
        return;
      }
    }

    const isDefaultRange =
      this.model.minAppliedCount === 0 &&
      this.model.maxAppliedCount === 99999;

    this.apply.emit({
      discountPercent: this.model.discountPercent,
      minAppliedCount: isDefaultRange ? null : this.model.minAppliedCount.toString(),
      maxAppliedCount: isDefaultRange ? null : this.model.maxAppliedCount.toString(),
      isActive: this.model.isActive?.toString() ?? null
    });

    this.close();
  }

  clear() {
    this.model = {
      discountPercent: null,
      minAppliedCount: 0,
      maxAppliedCount: 99999,
      isActive: true
    };

    this.apply.emit({
      discountPercent: null,
      minAppliedCount: null,
      maxAppliedCount: null,
      isActive: null
    });
  }
}