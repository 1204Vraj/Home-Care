import { Component, Input, Output, EventEmitter } from '@angular/core';
import { PrimaryButton } from '../../../../shared/components/buttons/primary-button/primary-button.component';
import { SlicePipe } from '@angular/common';

export interface ExpertTooltipModel {
  name: string;
  photoUrl: string | null | undefined;
  role: string;
  id?: number | null;
  contactNumber?: string | null;
}

@Component({
  selector: 'app-expert-tooltip',
  templateUrl: './expert-tooltip.component.html',
  styleUrls: ['./expert-tooltip.component.css'],
  imports: [PrimaryButton,SlicePipe],
})
export class ExpertTooltipComponent {
  @Input() expert!: ExpertTooltipModel;

  @Output() viewDetails: EventEmitter<number> = new EventEmitter<number>();
  @Output() call: EventEmitter<string> = new EventEmitter<string>();

  onViewDetailsClick(): void {
    if (!this.expert.id) {
      return;
    }
    this.viewDetails.emit(this.expert.id);
  }

    onCallClick(): void {
    if (!this.expert.contactNumber) return;
    this.call.emit(this.expert.contactNumber);
  }
}
