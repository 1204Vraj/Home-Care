import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PrimaryButton } from '../buttons/primary-button/primary-button.component';
import { SecondaryButton } from '../buttons/secondary-button/secondary-button.component';
import { NgxSliderModule, Options } from '@angular-slider/ngx-slider';
import { InputsComponent } from '../inputs/inputs.components';

@Component({
  selector: 'app-service-partner-filter',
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
  templateUrl: './service-partner-filter.component.html',
  styleUrls: ['./service-partner-filter.component.css'],
})
export class ServicePartnerFilterComponent implements OnInit {
  @Input() serviceTypeOptions: { label: string; value: number | null }[] = [];
  @Output() apply = new EventEmitter<{
    serviceTypeId?: number | null;
    minJobsCompleted?: number | null;
    maxJobsCompleted?: number | null;
    status?: 'Active' | 'Inactive' | 'Pending' | 'Rejected' | null;
  }>();

  isOpen = false;
  isSelectOpen = false;

  model = {
    serviceTypeId: null as number | null,
    minJobsCompleted: 0,
    maxJobsCompleted: 999,
    status: null as 'Active' | 'Inactive' | 'Pending' | 'Rejected' | null,
  };

  statusOptions = [
    { label: 'All', value: null },
    { label: 'Active', value: 'Active' },
    { label: 'Inactive', value: 'Inactive' },
    { label: 'Pending', value: 'Pending' },
    { label: 'Rejected', value: 'Rejected' },
  ] as { label: string; value: 'Active' | 'Inactive' | 'Pending' | 'Rejected' | null }[];

  jobsSliderOptions: Options = {
    floor: 0,
    ceil: 999,
    step: 1,
    showTicks: false,
    hideLimitLabels: true,
    translate: (value: number): string => value.toString(),
  };

  ngOnInit(): void {}

  open(): void {
    this.isOpen = true;
  }

  close(): void {
    if (this.isSelectOpen) return;
    this.isOpen = false;
  }

  onSelectOpenedChange(isOpen: boolean): void {
    this.isSelectOpen = isOpen;
  }

  applyFilter(): void {
    const isDefaultRange = this.model.minJobsCompleted === 0 && this.model.maxJobsCompleted === 999;
    this.apply.emit({
      serviceTypeId: this.model.serviceTypeId,
      minJobsCompleted: isDefaultRange ? null : this.model.minJobsCompleted,
      maxJobsCompleted: isDefaultRange ? null : this.model.maxJobsCompleted,
      status: this.model.status,
    });
    this.close();
  }

  clear(): void {
    this.model.serviceTypeId = null;
    this.model.minJobsCompleted = 0;
    this.model.maxJobsCompleted = 999;
    this.model.status = null;
    this.apply.emit({
      serviceTypeId: null,
      minJobsCompleted: null,
      maxJobsCompleted: null,
      status: null,
    });
  }
}
