import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ServiceApiService, SubCategoryOption } from '../../service-api.service';
import { ServiceImagesComponent } from '../service-images.component/service-images.component';
import { IncludesExcludesComponent } from '../includes-excludes.component/includes-excludes.component';
import { MatIcon } from '@angular/material/icon';
import { InputsComponent } from '../../../../../shared/components/inputs/inputs.components';
import { PrimaryButton } from '../../../../../shared/components/buttons/primary-button/primary-button.component';
import { SecondaryButton } from '../../../../../shared/components/buttons/secondary-button/secondary-button.component';
import { ServiceImage, ServiceModel } from '../../../../../models/all_service/service.model';
import { HttpErrorResponse } from '@angular/common/http';
import { GlobalService } from '../../../../../core/services/global.service';
import { ServiceManagementApiService } from '../../../../../services/service-management-api.service';
import { PagedDataSource } from '../../../../../shared/utils/paged-data-source';

import { Observable } from 'rxjs';
import { ApiResponse, PagedResult } from '../../../../../models/service_types.model';
import { SERVICE_MESSAGES } from '../../../../../core/constants/app-messages.constants';

const SUBCATEGORY_PAGE_SIZE = 3;

interface ServiceFormControls {
  serviceName: FormControl<string>;
  serviceSubCategoryId: FormControl<number | null>;
  durationMinutes: FormControl<number | null>;
  price: FormControl<number | null>;
  commission: FormControl<number | null>;
  isActive: FormControl<boolean>;
  serviceIncludes: FormControl<string[]>;
  serviceExcludes: FormControl<string[]>;
}

@Component({
  selector: 'app-service-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIcon,
    InputsComponent,
    ServiceImagesComponent,
    IncludesExcludesComponent,
    PrimaryButton,
    SecondaryButton,
  ],
  templateUrl: './service-form.component.html',
  styleUrl: './service-form.component.css',
})
export class ServiceFormComponent implements OnInit {
  @Input() serviceId?: number;
  @Input() categoryId?: number;

  @Output() saved = new EventEmitter<void>();
  @Output() closed = new EventEmitter<void>();

  isLoaded: boolean = false;

  form: FormGroup<ServiceFormControls>;

  subCategoryDataSource!: PagedDataSource<SubCategoryOption>;

  get subCategoryOptions(): { label: string; value: number }[] {
    return (
      this.subCategoryDataSource?.items.map((x) => ({
        label: x.name,
        value: x.id,
      })) ?? []
    );
  }

  newImages: File[] = [];
  existingImages: ServiceImage[] = [];
  removedImageIds: number[] = [];
  initialIncludes: string[] = [];
  initialExcludes: string[] = [];

  constructor(
    private fb: FormBuilder,
    private serviceApi: ServiceApiService,
    private globalService: GlobalService,
    private serviceManagementApi: ServiceManagementApiService
  ) {
    this.form = this.fb.group<ServiceFormControls>({
      serviceName: this.fb.control<string>('', {
        validators: [Validators.required, Validators.maxLength(255)],
        nonNullable: true,
      }),
      serviceSubCategoryId: this.fb.control<number | null>(null, {
        validators: Validators.required,
      }),
      durationMinutes: this.fb.control<number | null>(null, { validators: Validators.required }),
      price: this.fb.control<number | null>(null, { validators: Validators.required }),
      commission: this.fb.control<number | null>(null, {
        validators: [Validators.required, Validators.min(0), Validators.max(100)],
      }),
      isActive: this.fb.control<boolean>(true, { nonNullable: true }),
      serviceIncludes: this.fb.control<string[]>([], { nonNullable: true }),
      serviceExcludes: this.fb.control<string[]>([], { nonNullable: true }),
    });
  }

  ngOnInit(): void {
    this.initSubCategoryDataSource();

    if (this.serviceId) {
      this.loadService();
    } else {
      this.isLoaded = true;
    }
  }

  initSubCategoryDataSource(): void {
    if (!this.categoryId) return;

    this.subCategoryDataSource = new PagedDataSource<SubCategoryOption>(
      SUBCATEGORY_PAGE_SIZE,
      (pageNumber: number, pageSize: number) =>
        this.serviceApi.getSubCategories(
          this.categoryId!,
          pageNumber,
          pageSize
        ) as unknown as Observable<ApiResponse<PagedResult<SubCategoryOption>>>
    );
    this.subCategoryDataSource.loadMore();
  }

  onSubCategoryDropdownOpened(isOpen: boolean): void {
    if (!isOpen) return;

    setTimeout(() => {
      const panel: HTMLElement | null = document.querySelector('.mat-mdc-select-panel');
      if (panel) {
        panel.addEventListener('scroll', this.onPanelScroll);
      }
    }, 200);
  }

  onSubCategoryScrolledToBottom(): void {
    this.subCategoryDataSource?.loadMore();
  }

  onSubCategoryDropdownClosed(): void {
    const panel = document.querySelector('.mat-mdc-select-panel');
    if (panel) {
      panel.removeEventListener('scroll', this.onPanelScroll);
    }
  }

  private onPanelScroll = (event: Event): void => {
    const panel = event.target as HTMLElement;
    const nearBottom = panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 50;
    if (nearBottom) {
      this.subCategoryDataSource?.loadMore();
    }
  };

  loadService(): void {
    this.serviceManagementApi.getById(this.serviceId!).subscribe((res) => {
      const s: ServiceModel | null | undefined = res.data;
      if (!s) return;

      this.form.patchValue({
        serviceName: s.serviceName,
        serviceSubCategoryId: s.serviceSubCategoryId,
        durationMinutes: s.durationMinutes,
        price: s.price,
        commission: s.commission,
        isActive: s.isActive,
        serviceIncludes: s.serviceIncludes,
        serviceExcludes: s.serviceExcludes,
      });

      this.existingImages = s.serviceImages ?? [];
      this.initialIncludes = [...s.serviceIncludes];
      this.initialExcludes = [...s.serviceExcludes];

      this.isLoaded = true;
    });
  }


  updateIncludes(includes: string[]): void {
    this.form.patchValue({ serviceIncludes: includes });
  }

  updateExcludes(excludes: string[]): void {
    this.form.patchValue({ serviceExcludes: excludes });
  }

  onImagesChanged(files: File[]): void {
    this.newImages = files;
  }

  onRemovedImageIds(ids: number[]): void {
    this.removedImageIds = ids;
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.value;
    const formData = new FormData();

    formData.append('serviceName', value.serviceName ?? '');
    formData.append('subCategoryId', String(value.serviceSubCategoryId ?? ''));
    formData.append('durationMinutes', String(value.durationMinutes ?? ''));
    formData.append('price', String(value.price ?? ''));
    formData.append('commission', String(value.commission ?? ''));
    formData.append('isActive', String(value.isActive ?? true));

    (value.serviceIncludes ?? []).forEach((v) => formData.append('serviceIncludes[]', v));
    (value.serviceExcludes ?? []).forEach((v) => formData.append('serviceExcludes[]', v));

    this.newImages.forEach((file) => formData.append('images', file));
    this.removedImageIds.forEach((id) => formData.append('removedImageIds[]', String(id)));

    const handleDuplicateError = (err: HttpErrorResponse): void => {
      if (err.status === 400) {
        this.form.controls.serviceName.markAsTouched();
      }
    };

    if (this.serviceId) {
      this.serviceManagementApi.update(this.serviceId, formData).subscribe({
        next: () => {
          this.globalService.showSuccess(SERVICE_MESSAGES.SERVICE_UPDATED);
          this.saved.emit();
        },
        error: (err: HttpErrorResponse) => handleDuplicateError(err),
      });
    } else {
      this.serviceManagementApi.create(formData).subscribe({
        next: () => {
          this.globalService.showSuccess(SERVICE_MESSAGES.SERVICE_DELETED);
          this.saved.emit();
        },
        error: (err: HttpErrorResponse) => handleDuplicateError(err),
      });
    }
  }

  cancel(): void {
    this.closed.emit();
  }
}
