import { Component, OnInit, ViewChild } from '@angular/core';
import { ServiceManagementApiService } from '../../../services/service-management-api.service';
import { ServiceType } from '../../../models/service-management/service-type.model';
import { Category } from '../../../models/service-management/category.model';
import { SubCategory } from '../../../models/service-management/subcategory.model';
import { Service } from '../../../models/service-management/service.model';
import { CommonModule } from '@angular/common';
import { ServicesTable } from './components/services-table/services-table.component';
import { PrimaryButton } from '../../../shared/components/buttons/primary-button/primary-button.component';
import { ServiceFilter } from './components/service-filter/service-filter.component';
import { ServiceMasterDataComponent } from '../master-data-reuse/master-data.component';
import { ServiceFormComponent } from '../manage-service/components/service-form.component/service-form.component';
import { GlobalService } from '../../../core/services/global.service';
import { InfiniteScrollDirective } from '../../../shared/directives/infinite-scroll.directive';

type TogglePayload = { row: Service; newStatus: boolean; originalStatus: boolean };
type DeletePayload = Service;

@Component({
  selector: 'app-service-listing',
  standalone: true,
  imports: [
    CommonModule,
    ServicesTable,
    PrimaryButton,
    ServiceFilter,
    ServiceFormComponent,
    ServiceMasterDataComponent,
    InfiniteScrollDirective,
  ],
  templateUrl: './service-listing.component.html',
  styleUrl: './service-listing.component.css',
})
export class ServiceListingComponent implements OnInit {
  @ViewChild(ServiceFilter) serviceFilterComponent!: ServiceFilter;
  private loadingServicesCategoryId: number | null = null;
  private filteredServicesCache: Service[] = [];
  private isFilterActive = false;
  private initialCountsLoading = false;

  servicePage = 1;
  servicePageSize = 5;
  serviceTotalCount = 0;

  serviceTypes: ServiceType[] = [];
  serviceTypePage = 1;
  serviceTypePageSize = 10;
  serviceTypeTotalCount = 0;
  loadingServiceTypes = false;
  categories: Category[] = [];
  subCategories: SubCategory[] = [];
  services: Service[] = [];

  subCategoryCache: Map<number, SubCategory[]> = new Map();
  serviceCache: Map<number, { services: Service[]; totalCount: number }> = new Map();

  selectedServiceTypeId: number | null = null;
  selectedCategoryId: number | null = null;
  selectedSubCategoryId: number | null = null;
  selectedCategoryName: string = '';

  loadingCategories = false;
  loadingSubCategories = false;
  loadingServices = false;
  isFormVisible = false;
  editingServiceId: number | undefined = undefined;
  isAddModalOpen = false;
  isManageModalOpen = false;
  managingServiceType: ServiceType | null = null;
  subCategoryOptions: { label: string; value: string }[] = [];

  showConfirmModal = false;
  confirmModal: {
    type: 'toggle' | 'delete' | '';
    title: string;
    message: string;
    confirmText: string;
    payload: TogglePayload | DeletePayload | null;
  } = {
    type: '',
    title: '',
    message: '',
    confirmText: '',
    payload: null,
  };

  tableVisible = true;

  constructor(private api: ServiceManagementApiService, private globalService: GlobalService) {}

  ngOnInit(): void {
    this.loadServiceTypes();
  }

  loadServiceTypes(): void {
    this.loadingServiceTypes = true;
    this.api.getServiceTypes(this.serviceTypePage, this.serviceTypePageSize).subscribe((res) => {
      const items = res?.data?.items || [];
      const total = res?.data?.totalCount || 0;
      this.serviceTypes = [...this.serviceTypes, ...items];
      this.serviceTypeTotalCount = total;
      this.loadingServiceTypes = false;
      setTimeout(() => {
        if (
          this.serviceTypes.length < this.serviceTypeTotalCount &&
          document.documentElement.scrollHeight <= window.innerHeight
        ) {
          this.serviceTypePage++;
          this.loadServiceTypes();
        }
      }, 100);
    });
  }

  loadMoreServiceTypes(): void {
    if (this.loadingServiceTypes) return;
    if (this.serviceTypeTotalCount === 0 && this.serviceTypes.length === 0) return;
    if (this.serviceTypes.length >= this.serviceTypeTotalCount) return;
    this.serviceTypePage++;
    this.loadServiceTypes();
  }

  onServiceTypeSelected(serviceTypeId: number): void {
    if (this.selectedServiceTypeId === serviceTypeId) {
      this.selectedServiceTypeId = null;
      this.resetContent();
      return;
    }

    this.selectedServiceTypeId = serviceTypeId;
    this.resetContent();
    this.loadCategories(serviceTypeId);
  }

  loadCategories(serviceTypeId: number): void {
    this.loadingCategories = true;

    this.api.getCategories(serviceTypeId).subscribe((res) => {
      this.categories = res?.data?.items || [];
      this.loadingCategories = false;

      if (this.categories.length > 0) {
        this.loadAllCategoryCounts();
        this.onCategorySelected(this.categories[0].id);
      }
    });
  }

  loadAllCategoryCounts(): void {
    this.initialCountsLoading = true;
    let pending = this.categories.length;

    this.categories.forEach((cat) => {
      this.api.getServicesByCategory(cat.id, 1, 1).subscribe((res) => {
        const total = res?.data?.totalCount || 0;
        const idx = this.categories.findIndex((c) => c.id === cat.id);
        if (idx !== -1) {
          this.categories[idx] = { ...this.categories[idx], serviceCount: total };
        }
        pending--;
        if (pending === 0) {
          this.categories = [...this.categories];
          this.initialCountsLoading = false;
        }
      });
    });
  }

  onCategorySelected(categoryId: number): void {
    this.selectedCategoryId = categoryId;
    this.servicePage = 1;
    this.serviceTotalCount = 0;
    this.isFilterActive = false;
    this.filteredServicesCache = [];
    const cat = this.categories.find((c) => c.id === categoryId);
    this.selectedCategoryName = cat?.name || '';

    this.resetFilterForm();
    if (this.subCategoryCache.has(categoryId)) {
      this.subCategories = this.subCategoryCache.get(categoryId)!;
      this.buildSubCategoryOptions();
      if (this.serviceCache.has(categoryId)) {
        const cached = this.serviceCache.get(categoryId)!;
        this.services = cached.services;
        this.serviceTotalCount = cached.totalCount;
      } else {
        this.loadServicesForCategory(categoryId);
      }
      return;
    }

    this.loadSubCategoriesAndServices(categoryId);
  }

  loadSubCategoriesAndServices(categoryId: number): void {
    this.loadingSubCategories = true;
    this.loadingServices = true;
    this.subCategories = [];
    this.services = [];
    this.loadingServicesCategoryId = null;

    this.api.getSubCategories(categoryId).subscribe((res) => {
      const subs = res?.data?.items || [];

      this.subCategoryCache.set(categoryId, subs);
      this.subCategories = subs;
      this.buildSubCategoryOptions();
      this.loadingSubCategories = false;

      if (subs.length > 0) {
        this.selectedSubCategoryId = subs[0].id;
        this.loadServicesForCategory(categoryId);
      } else {
        this.loadingServices = false;
      }
    });
  }

  loadServicesForCategory(categoryId: number): void {
    if (
      this.loadingServices &&
      this.loadingServicesCategoryId === categoryId &&
      this.servicePage === 1
    )
      return;
    this.loadingServices = true;
    this.loadingServicesCategoryId = categoryId;

    this.api
      .getServicesByCategory(categoryId, this.servicePage, this.servicePageSize)
      .subscribe((res) => {
        if (this.loadingServicesCategoryId !== categoryId) return;

        const items = res?.data?.items || [];
        const total = res?.data?.totalCount || 0;
        const mapped = items.map((s) => this.mapService(s));
        if (this.servicePage === 1) {
          this.serviceCache.set(categoryId, { services: mapped, totalCount: total });
        }

        this.services = mapped;
        this.serviceTotalCount = total;
        this.loadingServices = false;
        this.updateCategoryServiceCount(categoryId, total);
      });
  }

  private mapService(s: Service): Service {
    return {
      id: s.id,
      serviceName: s.serviceName,
      durationMinutes: s.durationMinutes,
      price: s.price,
      commission: s.commission,
      serviceIncludes: s.serviceIncludes ?? [],
      serviceExcludes: s.serviceExcludes ?? [],
      subCategoryId: Number(s.serviceSubCategoryId),
      subCategoryName: s.subCategoryName,
      isActive: s.isActive,
      isDeleted: s.isDeleted,
    };
  }

  updateCategoryServiceCount(categoryId: number, count: number): void {
    if (this.initialCountsLoading) return;
    const idx = this.categories.findIndex((c) => c.id === categoryId);
    if (idx !== -1) {
      this.categories[idx] = { ...this.categories[idx], serviceCount: count };
      this.categories = [...this.categories];
    }
  }

  buildSubCategoryOptions(): void {
    this.subCategoryOptions = this.subCategories.map((s) => ({
      label: s.name,
      value: s.name,
    }));
  }

  onFilterApplied(values: Record<string, string | null>): void {
    const isReset =
      !values['subCategoryName'] &&
      (!values['price_min'] || values['price_min'] === '0') &&
      (!values['price_max'] || values['price_max'] === '99999') &&
      !values['isActive'] &&
      !values['commission'];

    if (isReset) {
      this.servicePage = 1;
      this.isFilterActive = false;
      this.filteredServicesCache = [];
      if (this.selectedCategoryId) {
        this.serviceCache.delete(this.selectedCategoryId);
        this.loadServicesForCategory(this.selectedCategoryId);
      }
      return;
    }

    if (!this.selectedCategoryId) return;

    this.loadingServices = true;

    this.api.getServicesByCategory(this.selectedCategoryId, 1, 1000).subscribe((res) => {
      const allItems = (res?.data?.items || []).map((s) => this.mapService(s));

      let filtered = [...allItems];

      if (values['subCategoryName'] && values['subCategoryName'] !== '') {
        filtered = filtered.filter(
          (s) => s.subCategoryName?.toLowerCase() === values['subCategoryName']!.toLowerCase()
        );
      }

      const minPrice = values['price_min'] ? +values['price_min'] : 0;
      const maxPrice = values['price_max'] ? +values['price_max'] : 99999;
      filtered = filtered.filter((s) => s.price >= minPrice && s.price <= maxPrice);

      if (values['isActive'] && values['isActive'] !== '') {
        filtered = filtered.filter((s) => Boolean(s.isActive) === (values['isActive'] === 'true'));
      }

      if (values['commission'] && values['commission'] !== '') {
        filtered = filtered.filter((s) => s.commission === +values['commission']!);
      }

      filtered.sort((a, b) => a.serviceName.localeCompare(b.serviceName));
      const totalFiltered = filtered.length;
      const start = (this.servicePage - 1) * this.servicePageSize;
      const end = start + this.servicePageSize;
      const pageSlice = filtered.slice(start, end);
      this.filteredServicesCache = filtered;
      this.isFilterActive = true;
      this.services = pageSlice;
      this.serviceTotalCount = totalFiltered;
      this.loadingServices = false;
    });
  }

  resetFilterForm(): void {
    setTimeout(() => {
      this.serviceFilterComponent?.resetForm();
    });
  }

  resetFilters(): void {
    if (this.selectedCategoryId && this.serviceCache.has(this.selectedCategoryId)) {
      const cached = this.serviceCache.get(this.selectedCategoryId);
      if (cached) {
        this.services = [...cached.services];
        this.serviceTotalCount = cached.totalCount;
      }
    } else {
      this.services = [];
    }
    this.resetFilterForm();
  }

  onToggleAvailability(row: Service): void {
    const originalStatus = row.isActive;
    const newStatus = !row.isActive;

    this.showConfirmModal = true;
    this.confirmModal = {
      type: 'toggle',
      title: newStatus ? 'Enable Service' : 'Disable Service',
      message: newStatus
        ? `Are you sure you want to enable "${row.serviceName}"? It will become visible to customers.`
        : `Are you sure you want to disable "${row.serviceName}"?`,
      confirmText: newStatus ? 'Enable' : 'Disable',
      payload: { row, newStatus, originalStatus },
    };
  }

  deleteService(row: Service): void {
    const name = row.serviceName || 'this service';
    this.showConfirmModal = true;
    this.confirmModal = {
      type: 'delete',
      title: 'Delete Service',
      message: `Are you sure you want to delete "${name}"? This action cannot be undone.`,
      confirmText: 'Delete',
      payload: row,
    };
  }

  onConfirmAction(): void {
    if (this.confirmModal.type === 'toggle') {
      const { row, newStatus } = this.confirmModal.payload as TogglePayload;
      this.closeConfirmModal();
      this.api.updateServiceAvailability(row.id, newStatus).subscribe({
        next: () => {
          this.globalService.showSuccess(
            newStatus ? 'Service enabled successfully.' : 'Service disabled successfully.'
          );
          this.services = this.services.map((s) =>
            s.id === row.id ? { ...s, isActive: newStatus } : s
          );
          if (this.selectedCategoryId) {
            const cached = this.serviceCache.get(this.selectedCategoryId);
            if (cached) {
              this.serviceCache.set(this.selectedCategoryId, {
                services: cached.services.map((s) =>
                  s.id === row.id ? { ...s, isActive: newStatus } : s
                ),
                totalCount: cached.totalCount,
              });
            }
          }
        },
      });
    } else if (this.confirmModal.type === 'delete') {
      const row = this.confirmModal.payload as DeletePayload;
      this.closeConfirmModal();

      this.api.deleteService(row.id).subscribe(() => {
        this.globalService.showSuccess('Service deleted successfully.');

        const newTotal = this.serviceTotalCount - 1;
        this.serviceTotalCount = newTotal;
        if (this.selectedCategoryId) {
          this.updateCategoryServiceCount(this.selectedCategoryId, newTotal);
          if (this.services.length === 1 && this.servicePage > 1) {
            this.servicePage--;
          }
          this.serviceCache.delete(this.selectedCategoryId);
          this.loadingServicesCategoryId = null;
          this.loadServicesForCategory(this.selectedCategoryId);
        }
      });
    }
  }

  closeConfirmModal(): void {
    this.showConfirmModal = false;

    if (this.confirmModal.type === 'toggle') {
      const { row, originalStatus } = this.confirmModal.payload as TogglePayload;

      this.services = this.services.map((s) =>
        s.id === row.id ? { ...s, isActive: originalStatus } : s
      );
      this.tableVisible = false;
      setTimeout(() => (this.tableVisible = true), 0);
    }
  }

  addService(): void {
    this.editingServiceId = undefined;
    this.isFormVisible = true;
  }

  editService(id: number): void {
    this.editingServiceId = id;
    this.isFormVisible = true;
  }

  onFormSaved(): void {
    this.isFormVisible = false;
    if (this.selectedCategoryId) {
      this.serviceCache.delete(this.selectedCategoryId);
      this.loadServicesForCategory(this.selectedCategoryId);
    }
  }

  onFormClosed(): void {
    this.isFormVisible = false;
  }

  openAddServiceTypeModal(): void {
    this.isAddModalOpen = true;
  }

  openManageModal(type: ServiceType, event: Event): void {
    event.stopPropagation();
    this.managingServiceType = type;
    this.isManageModalOpen = true;
  }

  onServiceTypeSaved(): void {
    this.serviceTypes = [];
    this.serviceTypePage = 1;
    this.serviceTypeTotalCount = 0;
    this.loadServiceTypes();
    this.isAddModalOpen = false;
  }

  onManageModalClosed(): void {
    this.isManageModalOpen = false;
  }

  onCategorySaved(event?: { categoryChanged: boolean; action: 'add' | 'delete' | null }): void {
    if (!this.selectedServiceTypeId) return;
    if (!event) return;

    if (event.categoryChanged) {
      this.subCategoryCache.clear();
      this.serviceCache.clear();
      this.loadCategories(this.selectedServiceTypeId);
    } else {
      if (this.selectedCategoryId) {
        this.subCategoryCache.delete(this.selectedCategoryId);
        this.loadSubCategoriesAndServices(this.selectedCategoryId);
      }
    }
  }

  private resetContent(): void {
    this.categories = [];
    this.subCategories = [];
    this.services = [];
    this.selectedCategoryId = null;
    this.selectedSubCategoryId = null;
    this.selectedCategoryName = '';
    this.subCategoryOptions = [];
    this.subCategoryCache.clear();
    this.serviceCache.clear();
  }

  onServicePageChange(page: number): void {
    if (this.loadingServices) return;

    this.servicePage = page;
    if (this.isFilterActive && this.filteredServicesCache.length > 0) {
      const start = (page - 1) * this.servicePageSize;
      const end = start + this.servicePageSize;
      this.services = this.filteredServicesCache.slice(start, end);
      return;
    }

    if (this.selectedCategoryId) {
      if (page !== 1) {
        this.serviceCache.delete(this.selectedCategoryId);
      }
      this.loadServicesForCategory(this.selectedCategoryId);
    }
  }

  onServicePageSizeChange(size: number): void {
    this.servicePageSize = size;
    this.servicePage = 1;
    if (this.selectedCategoryId) {
      this.serviceCache.delete(this.selectedCategoryId);
      this.loadingServicesCategoryId = null;
      this.loadServicesForCategory(this.selectedCategoryId);
    }
  }
}
