import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ServiceTypeModalComponent } from './components/service-types-modal/service-types-modal.component';
import { ServiceType } from '../../models/service_types.model';
import { ServiceTypeService } from '../../services/service_types.service';
import { PrimaryButton } from '../../shared/components/buttons/primary-button/primary-button.component';
import { CategoriesModalComponent } from './components/categories-modal/categories-modal.component';
import { InfiniteScrollDirective } from '../../shared/directives/infinite-scroll.directive';
import { PagedDataSource } from '../../shared/utils/paged-data-source';
import { GlobalService } from '../../core/services/global.service';

@Component({
  selector: 'app-master-data',
  standalone: true,
  imports: [
    CommonModule,
    ServiceTypeModalComponent,
    PrimaryButton,
    CategoriesModalComponent,
    InfiniteScrollDirective,
  ],
  templateUrl: './master-data.component.html',
  styleUrl: './master-data.component.css',
})
export class MasterDataComponent implements OnInit {
  ds!: PagedDataSource<ServiceType>;

  isModalOpen = false;
  editingServiceType: ServiceType | null = null;
  isSaving = false;

  openMenuId: number | null = null;

  isManageModalOpen = false;
  managingServiceType: ServiceType | null = null;

  deleteTarget: ServiceType | null = null;
  isDeleting = false;

  readonly DEFAULT_IMAGE = 'assets/icons/default_service_icon.svg';

  constructor(
    private serviceTypeService: ServiceTypeService,
    private globalService: GlobalService
  ) {}

  ngOnInit(): void {
    this.ds = new PagedDataSource<ServiceType>(
      10,
      (page, size) => this.serviceTypeService.getAll(page, size)
    );
    this.ds.loadMore();
  }

  openAddModal(): void {
    this.editingServiceType = null;
    this.isModalOpen = true;
  }

  openManageModal(item: ServiceType): void {
    this.managingServiceType = item;
    this.isManageModalOpen = true;
    this.openMenuId = null;
  }

  openEditModal(item: ServiceType): void {
    this.editingServiceType = item;
    this.isModalOpen = true;
    this.openMenuId = null;
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.editingServiceType = null;
  }

  onModalSave(payload: { name: string; image: File | null; removeImage: boolean }): void {
    this.isSaving = true;

    const request$ = this.editingServiceType
      ? this.serviceTypeService.update(
          this.editingServiceType.id,
          payload.name,
          payload.image,
          payload.removeImage
        )
      : this.serviceTypeService.create(payload.name, payload.image);

    request$.subscribe({
      next: (res) => {
        this.ds.reload();
        this.closeModal();
        this.globalService.showSuccess(res.message);
        this.isSaving = false;
      },
      error: (err) => {
        this.isSaving = false;
      }
    });
  }

  openDeleteConfirm(item: ServiceType): void {
    this.deleteTarget = item;
    this.openMenuId = null;
  }

  cancelDelete(): void {
    this.deleteTarget = null;
  }

  confirmDelete(): void {
    if (!this.deleteTarget) return;
    this.isDeleting = true;

    this.serviceTypeService.delete(this.deleteTarget.id).subscribe({
      next: (res) => {
        if (res.success) {
          this.ds.items = this.ds.items.filter(
            (s) => s.id !== this.deleteTarget!.id
          );
          this.ds.totalCount--;
          this.globalService.showSuccess(res.message);
        } else {
          this.globalService.showError(res.message);
        }
        this.deleteTarget = null;
        this.isDeleting = false;
      },
      error: (err) => {
        const msg = err?.error?.message ?? 'Delete failed. Please try again.';
        this.globalService.showError(msg);
        this.deleteTarget = null;
        this.isDeleting = false;
      },
    });
  }

  toggleMenu(id: number): void {
    this.openMenuId = this.openMenuId === id ? null : id;
  }

  closeMenu(): void {
    this.openMenuId = null;
  }

  getImageUrl(item: ServiceType): string {
    return item.imageUrl ?? this.DEFAULT_IMAGE;
  }

  @HostListener('document:click')
  handleOutsideClick() {
    this.closeMenu();
  }
}