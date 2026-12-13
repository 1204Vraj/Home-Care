import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SelectedSlot, SlotDate } from '../../../../models/slot.model';
import { BookingApiService } from '../../../../services/booking-api.service';
import { GlobalService } from '../../../../core/services/global.service';
import { BOOKING_MESSAGES } from '../../../../core/constants/app-messages.constants';
import { ButtonPrimaryOutline } from '../../../../shared/components/buttons/button-primary-outline/button-primary-outline.component';
import { PrimaryButton } from '../../../../shared/components/buttons/primary-button/primary-button.component';

@Component({
  selector: 'app-book-slot-modal',
  standalone: true,
  imports: [CommonModule, ButtonPrimaryOutline, PrimaryButton],
  templateUrl: './book-slot-modal.component.html',
  styleUrl: './book-slot-modal.component.css',
})
export class BookSlotModalComponent implements OnInit {
  @Output() onClose = new EventEmitter<void>();
  @Output() onSaved = new EventEmitter<SelectedSlot>();
  @Input({ required: true }) serviceId!: number;

  slotDates: SlotDate[] = [];
  selectedDate: SlotDate | null = null;
  selectedTime: string | null = null;
  isLoading = true;

  constructor(
    private bookingApiService: BookingApiService,
    private globalService: GlobalService,
  ) {}

  ngOnInit(): void {
    this.loadSlots();
  }

  loadSlots(): void {
    this.isLoading = true;
    this.bookingApiService.getAvailableSlots(this.serviceId).subscribe({
      next: (res) => {
        this.slotDates = res.data ?? [];
        if (this.slotDates.length > 0) {
          this.selectedDate = this.slotDates[0];
        }
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  selectDate(slot: SlotDate): void {
    this.selectedDate = slot;
    this.selectedTime = null;
  }

  selectTime(time: string): void {
    this.selectedTime = time;
  }

  save(): void {
    if (!this.selectedDate || !this.selectedTime) {
      this.globalService.showError(BOOKING_MESSAGES.SLOT_REQUIRED);
      return;
    }

    const saved: SelectedSlot = {
      date: this.selectedDate.date,
      time: this.selectedTime,
      displaySlot: `${this.selectedDate.displayDate} at ${this.getDisplayTime(this.selectedTime)}`,
    };
    this.onSaved.emit(saved);
  }

  getDisplayTime(time: string): string {
    const slot = this.selectedDate?.timeSlots.find((t) => t.time === time);
    return slot?.displayTime ?? time;
  }

  close(): void {
    this.onClose.emit();
  }
}