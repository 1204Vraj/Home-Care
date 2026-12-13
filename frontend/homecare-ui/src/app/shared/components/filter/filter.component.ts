import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PrimaryButton } from '../buttons/primary-button/primary-button.component';
import { SecondaryButton } from '../buttons/secondary-button/secondary-button.component';
import { FilterFieldType } from '../../constants/filter-field-type.enum';
import { InputsComponent } from '../inputs/inputs.components';

export interface FilterField {
  label: string;
  field: string;
  type?: FilterFieldType;
  options?: { label: string; value: string }[];
  min?: number;
  max?: number;
}

@Component({
  selector: 'app-filter',
  standalone: true,
  imports: [CommonModule, FormsModule, PrimaryButton, SecondaryButton, InputsComponent],
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.css'],
})
export class FilterComponent {
  FilterFieldType = FilterFieldType;

  @Input() filters: FilterField[] = [];
  @Output() filter = new EventEmitter<Record<string, string | null>>();

  isOpen = false;

  // ✅ widened type to support Date
  values: Record<string, string | Date | null> = {};

  openFilter() {
    this.isOpen = true;
    this.filters.forEach((f) => {
      if (!(f.field in this.values)) {
        this.values[f.field] = null;
      }
    });
  }

  closeFilter() {
    this.isOpen = false;
  }

  applyFilter() {
    // ✅ always emit serialized values
    this.filter.emit(this.serialize());
    this.closeFilter();
  }

  clearFilter() {
    this.values = {};
    this.filters.forEach((f) => {
      this.values[f.field] = null;
    });

    // ✅ emit serialized instead of raw values
    this.filter.emit(this.serialize());
  }

  // ✅ helper to convert Date → string
  private serialize(): Record<string, string | null> {
    const serialized: Record<string, string | null> = {};

    for (const key of Object.keys(this.values)) {
      const raw = this.values[key];

      if (
        raw &&
        typeof raw === 'object' &&
        Object.prototype.toString.call(raw) === '[object Date]'
      ) {
        serialized[key] = this.toDateString(raw as Date);
      } else {
        serialized[key] = raw as string | null;
      }
    }

    return serialized;
  }

  private toDateString(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}