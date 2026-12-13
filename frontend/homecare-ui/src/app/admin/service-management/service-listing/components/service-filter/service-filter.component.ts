import { Component, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgxSliderModule, Options } from '@angular-slider/ngx-slider';
import { PrimaryButton } from '../../../../../shared/components/buttons/primary-button/primary-button.component';
import { SecondaryButton } from '../../../../../shared/components/buttons/secondary-button/secondary-button.component';
import { InputsComponent } from '../../../../../shared/components/inputs/inputs.components';

@Component({
  selector: 'app-service-filter',
  standalone: true,
  imports: [CommonModule, FormsModule, PrimaryButton, SecondaryButton, NgxSliderModule,InputsComponent],
  templateUrl: './service-filter.component.html',
  styleUrl: './service-filter.component.css',
})
export class ServiceFilter {
  @Input() subCategoryOptions: { label: string; value: string }[] = [];
  @Output() filterApplied = new EventEmitter<Record<string, string | null>>();

  isOpen = false;

  values: Record<string, string | null> = {
    subCategoryName: '',
    price_min: '0',
    price_max: '99999',
    isActive: '',
    commission: '',
  };

  minPrice = 0;
  maxPrice = 99999;

  sliderOptions: Options = {
    floor: 0,
    ceil: 99999,
    step: 50,
    translate: (value: number): string => '$' + value,
  };

  availabilityOptions = [
    { label: 'Active', value: 'true' },
    { label: 'Inactive', value: 'false' },
  ];

  applyFilter() {
    this.values['price_min'] = this.minPrice.toString();
    this.values['price_max'] = this.maxPrice.toString();
    this.filterApplied.emit(this.values);
    this.closeFilter();
  }

  openFilter() {
    this.isOpen = true;
  }

  closeFilter() {
    this.isOpen = false;
  }

  resetForm(): void {
    this.values = {
      subCategoryName: '',
      price_min: '0',
      price_max: '99999',
      isActive: '',
      commission: '',
    };
    this.minPrice = 0;
    this.maxPrice = 99999;
  }

  onCancel() {
    this.resetForm();
    this.filterApplied.emit(this.values)
  }
}
