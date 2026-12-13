import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgxSliderModule, Options } from '@angular-slider/ngx-slider';
import { PrimaryButton } from '../../../shared/components/buttons/primary-button/primary-button.component';
import { SecondaryButton } from '../../../shared/components/buttons/secondary-button/secondary-button.component';
import { InputsComponent } from '../../../shared/components/inputs/inputs.components';
import { ServiceManagementApiService } from '../../../services/service-management-api.service';
import { ServiceType } from '../../../models/service-management/service-type.model';
import {
  PAYMENT_METHOD_OPTIONS,
  BOOKING_STATUS_OPTIONS,
  ALL_OPTION,
  ALL_OPTION_VALUE,
} from '../../../core/constants/admin-booking.constants';
import {
  CustomerBookingFilterRequest,
  SERVICE_TYPE_FILTER_PAGE_SIZE,
} from '../../../models/admin-booking.models';
import { PagedDataSource } from '../../../shared/utils/paged-data-source';
import { Observable } from 'rxjs';
import { ApiResponse, PagedResult } from '../../../models/service_types.model';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { NgxMatTimepickerModule } from 'ngx-mat-timepicker';
import { TimePickerComponent } from '../../../shared/components/time-picker/time-picker.component';

@Component({
  selector: 'app-booking-filter',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NgxSliderModule,
    PrimaryButton,
    SecondaryButton,
    InputsComponent,
    MatFormFieldModule,
    MatInputModule,
    NgxMatTimepickerModule,
    TimePickerComponent
  ],
  templateUrl: './booking-filter.component.html',
  styleUrls: ['./booking-filter.component.css'],
})
export class BookingFilterComponent {
  @Output() apply = new EventEmitter<Partial<CustomerBookingFilterRequest>>();

  isOpen: boolean = false;

  serviceTypes: ServiceType[] = [];
  isLoadingServiceTypes: boolean = false;
  serviceTypesLoaded: boolean = false;

  readonly paymentMethodOptions: { label: string; value: number }[] = [
    ALL_OPTION,
    ...PAYMENT_METHOD_OPTIONS,
  ];
  selectedPaymentMethod: number = ALL_OPTION_VALUE;

  readonly bookingStatusOptions: { label: string; value: number }[] = [
    ALL_OPTION,
    ...BOOKING_STATUS_OPTIONS,
  ];
  selectStatus: number = ALL_OPTION_VALUE;


  selectedServiceType: string = '';
  selectedDate: Date | null = null;
  selectedTime: string = '';
  minBookings: number = 0;
  maxBookings: number = 99;
  minAmount: number = 0;
  maxAmount: number = 99999;


  readonly bookingsSliderOptions: Options = {
    floor: 0,
    ceil: 99,
    step: 1,
    showTicks: false,
    hideLimitLabels: true,
    translate: (value: number): string => value.toString(),
  };

  readonly amountSliderOptions: Options = {
    floor: 0,
    ceil: 99999,
    step: 100,
    showTicks: false,
    hideLimitLabels: true,
    translate: (value: number): string => `$${value.toLocaleString()}`,
  };

  serviceTypeDataSource!: PagedDataSource<ServiceType>;

  get serviceTypeOptions(): { label: string; value: string }[] {
    return (
      this.serviceTypeDataSource?.items.map((st: ServiceType) => ({
        label: st.name,
        value: st.name,
      })) ?? []
    );
  }

  private panelScrollListener: ((event: Event) => void) | null = null;

  constructor(private serviceApi: ServiceManagementApiService) {
    this.initServiceTypeDataSource();
  }

  private initServiceTypeDataSource(): void {
    this.serviceTypeDataSource = new PagedDataSource<ServiceType>(
      SERVICE_TYPE_FILTER_PAGE_SIZE,
      (pageNumber: number, pageSize: number): Observable<ApiResponse<PagedResult<ServiceType>>> =>
        this.serviceApi.getServiceTypes(pageNumber, pageSize) as Observable<
          ApiResponse<PagedResult<ServiceType>>
        >,
    );
  }

  close(): void {
    this.isOpen = false;
  }

  open(): void {
    this.isOpen = true;

    if (this.serviceTypeDataSource.items.length === 0) {
      this.serviceTypeDataSource.loadMore();
    }
  }


  onServiceTypeDropdownOpened(isOpen: boolean): void {
    if (isOpen) {
      this.attachPanelScrollListener();
    } else {
      this.detachPanelScrollListener();
    }
  }

  private attachPanelScrollListener(): void {
   
    setTimeout(() => {
      const panel: HTMLElement | null = document.querySelector('.mat-mdc-select-panel');
      if (!panel) return;

      this.panelScrollListener = (event: Event): void => {
        const target: HTMLElement = event.target as HTMLElement;
        const nearBottom: boolean =
          target.scrollTop + target.clientHeight >= target.scrollHeight - 50;
        if (nearBottom) {
          this.serviceTypeDataSource.loadMore();
        }
      };

      panel.addEventListener('scroll', this.panelScrollListener);
    }, 200);
  }

  private detachPanelScrollListener(): void {
    const panel: HTMLElement | null = document.querySelector('.mat-mdc-select-panel');
    if (panel && this.panelScrollListener) {
      panel.removeEventListener('scroll', this.panelScrollListener);
    }
    this.panelScrollListener = null;
  }

  applyFilter(): void {
    const filter: Partial<CustomerBookingFilterRequest> = {};

    if (this.selectedServiceType) filter.serviceType = this.selectedServiceType;

    if (this.selectedDate) {
      const d: Date = new Date(this.selectedDate);
   
      const year: number = d.getFullYear();
      const month: string = (d.getMonth() + 1).toString().padStart(2, '0');
      const day: string = d.getDate().toString().padStart(2, '0');
      filter.date = `${year}-${month}-${day}`;
    }

   
    if (this.selectedTime) {
      filter.time = this.convertTo24Hour(this.selectedTime);
    }

    const isDefaultBookings: boolean = this.minBookings === 0 && this.maxBookings === 99;
    if (!isDefaultBookings) {
      filter.minBookings = this.minBookings;
      filter.maxBookings = this.maxBookings;
    }

    const isDefaultAmount: boolean = this.minAmount === 0 && this.maxAmount === 99999;
    if (!isDefaultAmount) {
      filter.minAmount = this.minAmount;
      filter.maxAmount = this.maxAmount;
    }

    if (this.selectedPaymentMethod !== ALL_OPTION_VALUE) {
      filter.paymentMethod = this.selectedPaymentMethod;
    }

    if (this.selectStatus !== ALL_OPTION_VALUE) {
      filter.bookingStatus = this.selectStatus;
    }

    this.apply.emit(filter);
    this.close();
  }

  cancel(): void {
    this.resetModel();
    this.apply.emit({});
  }

  private resetModel(): void {
    this.selectedServiceType = '';
    this.selectedDate = null;
    this.selectedTime = '';
    this.minBookings = 0;
    this.maxBookings = 99;
    this.minAmount = 0;
    this.maxAmount = 99999;
    this.selectedPaymentMethod = ALL_OPTION_VALUE;
    this.selectStatus = ALL_OPTION_VALUE;
  }

  ngOnDestroy(): void {
    this.detachPanelScrollListener();
  }

  private convertTo24Hour(time12: string): string {
    if (!time12) return '';
    const [timePart, period] = time12.split(' ');
    const [hourStr, minuteStr] = timePart.split(':');
    let hour: number = parseInt(hourStr, 10);
    if (period === 'AM' && hour === 12) hour = 0;
    if (period === 'PM' && hour !== 12) hour += 12;
    return `${hour.toString().padStart(2, '0')}:${minuteStr}:00`;
  }
}
