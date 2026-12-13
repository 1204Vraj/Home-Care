import { Component, Output, EventEmitter, SimpleChanges, Input, OnChanges } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { FilePreviewPipe } from '../../Pipes/file-preview.pipe';
import { CommonModule } from '@angular/common';
import { ServiceImage } from '../../../../../models/all_service/service.model';
import { ServiceConstants } from '../../../../../core/constants/service.constants';
import { GlobalService } from '../../../../../core/services/global.service';
import { SERVICE_MANAGEMENT } from '../../../../../core/constants/app-messages.constants';
import { ConfirmationModalComponent } from "../../../../../shared/components/confirmation-modal/confirmation-modal.component";

@Component({
  selector: 'app-service-images',
  imports: [MatIcon, FilePreviewPipe, CommonModule, ConfirmationModalComponent],
  templateUrl: './service-images.component.html',
  styleUrl: './service-images.component.css',
})
export class ServiceImagesComponent implements OnChanges {
  @Input() existingImages: ServiceImage[] = [];

  @Output() imagesChanged = new EventEmitter<File[]>();
  @Output() removedImageIds = new EventEmitter<number[]>();

  newFiles: File[] = [];

  keptImages: ServiceImage[] = [];

  hoveredExisting: number | null = null;

  hoveredNew: number | null = null;

  imageError: string = '';

    isDeleteConfirmOpen: boolean = false;
  private pendingDeleteImage: ServiceImage | null = null;

  private deletedIds: number[] = [];

  readonly maxImageCount: number = ServiceConstants.Images.MaxCount;
  readonly allowedMimeTypes: readonly string[] = ServiceConstants.Images.AllowedMimeTypes;
  readonly allowedExtensions: string = ServiceConstants.Images.AllowedExtensions;

  constructor(private globalService: GlobalService){}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['existingImages'] && this.existingImages?.length) {
      this.keptImages = [...this.existingImages];
    }
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (!input.files) return;

    const selectedFiles: File[] = Array.from(input.files);
    input.value = '';
    this.imageError = '';

    const invalidTypeFiles: File[] = selectedFiles.filter(
      (file) => !this.allowedMimeTypes.includes(file.type),
    );

    if (invalidTypeFiles.length > 0) {
      this.globalService.showError(SERVICE_MANAGEMENT.IMAGE_FORMAT_ERROR);
      this.imageError = SERVICE_MANAGEMENT.IMAGE_FORMAT_ERROR;
      return;
    }
    const oversizedFiles: File[] = selectedFiles.filter(
      (file) => file.size > ServiceConstants.Images.MaxSizeBytes,
    );

      if (oversizedFiles.length > 0) {
      this.globalService.showError(SERVICE_MANAGEMENT.IMAGE_SIZE_ERROR(ServiceConstants.Images.MaxSizeMB));
      this.imageError = SERVICE_MANAGEMENT.IMAGE_SIZE_ERROR(ServiceConstants.Images.MaxSizeMB);
      return;
    }

    const remainingSlots: number = this.maxImageCount - this.totalCount;

    if (remainingSlots <= 0) {
      this.imageError = SERVICE_MANAGEMENT.MAX_IMAGE_COUNT_ERROR(this.maxImageCount);
      return;
    }

    const filesToAdd: File[] = selectedFiles.slice(0, remainingSlots);

    if (selectedFiles.length > remainingSlots) {
      this.imageError = SERVICE_MANAGEMENT.MAX_IMAGE_COUNT_ERROR(this.maxImageCount);
    }

    this.newFiles = [...this.newFiles, ...filesToAdd];
    this.imagesChanged.emit([...this.newFiles]);
  }

  

  removeNew(index: number): void {
    this.newFiles.splice(index, 1);
    this.imageError = '';
    this.imagesChanged.emit([...this.newFiles]);
  }

  get totalCount(): number {
    return this.keptImages.length + this.newFiles.length;
  }

  get isLimitReached(): boolean {
    return this.totalCount >= this.maxImageCount;
  }

    requestRemoveExisting(image: ServiceImage): void {
    this.pendingDeleteImage = image;
    this.isDeleteConfirmOpen = true;
  }
 
  onConfirmRemoveExisting(): void {
    if (!this.pendingDeleteImage) return;
 
    this.keptImages = this.keptImages.filter((img) => img.id !== this.pendingDeleteImage!.id);
    this.deletedIds.push(this.pendingDeleteImage.id);
    this.imageError = '';
    this.removedImageIds.emit([...this.deletedIds]);
 
    this.pendingDeleteImage = null;
    this.isDeleteConfirmOpen = false;
  }
 
  onCancelRemoveExisting(): void {
    this.pendingDeleteImage = null;
    this.isDeleteConfirmOpen = false;
  }
}
