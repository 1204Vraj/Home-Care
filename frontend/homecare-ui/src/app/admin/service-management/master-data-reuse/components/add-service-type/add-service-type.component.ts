import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ServiceTypeModalComponent } from '../../../../master-data/components/service-types-modal/service-types-modal.component';
import { ServiceTypeService } from '../../../../../services/service_types.service';
import { GlobalService } from '../../../../../core/services/global.service';

@Component({
  selector: 'app-add-service-type',
  standalone: true,
  imports: [CommonModule, ServiceTypeModalComponent],
  template: `
    <app-service-type-modal
      [isOpen]="isOpen"
      [editData]="null"
      (close)="onClose()"
      (save)="onSave($event)"
    />
  `,
})
export class AddServiceTypeComponent {
  @Input() isOpen = false;
  @Input() existingNames: string[] = [];
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  constructor(
    private serviceTypeService: ServiceTypeService,
    private globalService: GlobalService
  ) {}

  onClose(): void {
    this.close.emit();
  }

  onSave(payload: { name: string; image: File | null; removeImage: boolean }): void {
    const isDuplicate = this.existingNames.some(
      (n) => n.toLowerCase() === payload.name.toLowerCase()
    );

    if (isDuplicate) {
      this.globalService.showError(
        `"${payload.name}" already exists. Please use a different name.`
      );
      return;
    }

    this.serviceTypeService.create(payload.name, payload.image).subscribe({
      next: (res) => {
        if (res.success) {
          this.globalService.showSuccess('Service type added successfully.');
          this.saved.emit();
          this.close.emit();
        }
      }
    });
  }
}
