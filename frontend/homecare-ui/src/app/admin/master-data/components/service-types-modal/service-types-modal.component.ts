import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServiceType } from '../../../../models/service_types.model';
import { PrimaryButton } from '../../../../shared/components/buttons/primary-button/primary-button.component';
import { SecondaryButton } from '../../../../shared/components/buttons/secondary-button/secondary-button.component';
import { InputsComponent } from '../../../../shared/components/inputs/inputs.components';
import { GlobalService } from '../../../../core/services/global.service';

@Component({
  selector: 'app-service-type-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, PrimaryButton, SecondaryButton, InputsComponent],
  templateUrl: './service-types-modal.component.html',
  styleUrl: './service-types-modal.component.css',
})
export class ServiceTypeModalComponent implements OnChanges {
  @Input() isOpen = false;
  @Input() editData: ServiceType | null = null;

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<{ name: string; image: File | null; removeImage: boolean }>();

  name = '';
  selectedFile: File | null = null;
  previewUrl: string | null = null;
  removeImage = false;
  isDragging = false;

  readonly MAX_SIZE_BYTES = 2 * 1024 * 1024;
  readonly ALLOWED_TYPES = ['image/svg+xml', 'image/png', 'image/jpeg', 'image/webp'];
  fileError = '';

  constructor(private globalService: GlobalService) {}

  get isEditMode(): boolean {
    return !!this.editData;
  }

  get modalTitle(): string {
    return this.isEditMode ? 'Edit Service Type' : 'Add Service Type';
  }

  get existingImageUrl(): string | null {
    return this.editData?.imageUrl ?? null;
  }

  get showCurrentImage(): boolean {
    return this.isEditMode && !!this.existingImageUrl && !this.removeImage && !this.previewUrl;
  }

  ngOnChanges(): void {
    if (this.isOpen) {
      this.name = this.editData?.name ?? '';
      this.selectedFile = null;
      this.previewUrl = null;
      this.removeImage = false;
      this.fileError = '';
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(): void {
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    const file = event.dataTransfer?.files[0];
    if (file) this.processFile(file);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.processFile(file);
    input.value = '';
  }

  private processFile(file: File): void {
    this.fileError = '';

    if (!this.ALLOWED_TYPES.includes(file.type)) {
      this.fileError = 'Only SVG, PNG, JPG and WEBP formats are allowed.';
      this.globalService.showError(this.fileError);
      return;
    }

    if (file.size > this.MAX_SIZE_BYTES) {
      this.fileError = 'Image size must not exceed 2 MB.';
      this.globalService.showError(this.fileError);
      return;
    }

    this.selectedFile = file;
    this.removeImage = false;

    const reader = new FileReader();
    reader.onload = (e) => (this.previewUrl = e.target?.result as string);
    reader.readAsDataURL(file);
  }

  clearImage(): void {
    this.selectedFile = null;
    this.previewUrl = null;
    if (this.isEditMode && this.existingImageUrl) {
      this.removeImage = true;
    }
    this.fileError = '';
  }

  onClose(): void {
    this.close.emit();
  }

  onSave(): void {
    if (!this.name.trim()) {
      this.globalService.showWarning('Service type name is required.');
      return;
    }
    this.save.emit({
      name: this.name.trim(),
      image: this.selectedFile,
      removeImage: this.removeImage,
    });
  }
}