import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AvailablePartnerDto } from '../../../models/admin-booking.models';
import { AdminBookingService } from '../../../services/admin-booking.service';
import { ApiResponse } from '../../../core/models/api-response.model';
import { ServiceType } from '../../../models/service-management/service-type.model';

@Component({
  selector: 'app-change-expert-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './change-expert-modal.component.html',
  styleUrls: ['./change-expert-modal.component.css'],
})
export class ChangeExpertModalComponent implements OnChanges {
  @Input() bookingId: number | null = null;
  @Input() currentExpertName: string = '';
  @Input() currentExpertPhotoUrl: string | null = null;
  @Input() currentExpertServiceType: string = '';
  @Output() confirmed = new EventEmitter<number>();
  @Output() cancelled = new EventEmitter<void>();
  @Input() currentExpertPartnerId: number | null = null;

  availablePartners: AvailablePartnerDto[] = [];
  selectedPartnerId: number | null = null;
  isLoading: boolean = false;

  serviceTypes: ServiceType[] = [];
  selectedServiceTypeId: number | null = null;

  constructor(private bookingService: AdminBookingService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['bookingId'] && this.bookingId !== null) {
      this.selectedPartnerId = this.currentExpertPartnerId;
      this.selectedServiceTypeId = null;
      this.loadPartners();
    }
  }

  private loadPartners(): void {
    this.isLoading = true;
    this.bookingService.getAvailablePartners(this.bookingId).subscribe({
      next: (res: ApiResponse<AvailablePartnerDto[]>) => {
        this.availablePartners = res.data ?? [];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  onServiceTypeChange(serviceTypeId: number | null): void {
    this.selectedServiceTypeId = serviceTypeId;
    this.selectedPartnerId = null;
    this.loadPartners();
  }

  selectPartner(partnerId: number): void {
    this.selectedPartnerId = partnerId;
  }

  confirm(): void {
    if (this.selectedPartnerId === null) return;
    this.confirmed.emit(this.selectedPartnerId);
  }

  cancel(): void {
    this.cancelled.emit();
  }

  get isSelectionChanged(): boolean {
    return (
      this.selectedPartnerId !== null && this.selectedPartnerId !== this.currentExpertPartnerId
    );
  }
}
