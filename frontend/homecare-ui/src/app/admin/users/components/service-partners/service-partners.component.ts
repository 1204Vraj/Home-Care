import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  GridComponent,
  GridColumn,
  GridActionItem,
} from '../../../../shared/components/grid/grid.component';
import { ServicePartnerFilterComponent } from '../../../../shared/components/service-partner-filter/service-partner-filter.component';
import { AdminServicePartnerService } from '../../../../services/admin-service-partner.service';
import {
  ServicePartnerListItem,
  GetServicePartnersRequest,
  PagedResult,
} from '../../../../models/service-partner-list.model';
import { GlobalService } from '../../../../core/services/global.service';
import { PrimaryButton } from '../../../../shared/components/buttons/primary-button/primary-button.component';
import { SecondaryButton } from '../../../../shared/components/buttons/secondary-button/secondary-button.component';
import { APP_ROUTES } from '../../../../core/constants/app-routes.constants';
import {
  ServicePartnerStatus,
  ServicePartnerStatusClass,
  ServicePartnerMessages,
  SortOrder,
  SortOrderType,
} from '../../../../core/constants/service-partner.constants';
import { ServiceTypeService } from '../../../../services/service_types.service';

@Component({
  selector: 'app-service-partners',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    GridComponent,
    ServicePartnerFilterComponent,
    PrimaryButton,
    SecondaryButton,
  ],
  templateUrl: './service-partners.component.html',
  styleUrls: ['./service-partners.component.css'],
})
export class ServicePartnersComponent implements OnInit {
  readonly ServicePartnerStatus = ServicePartnerStatus;

  partners: ServicePartnerListItem[] = [];
  totalCount = 0;

  page = 1;
  pageSize = parseInt(localStorage.getItem('support_pageSize') ?? '10', 10);

  sortBy: string = 'id';
  sortOrder: SortOrderType = SortOrder.Asc;

  filter: Partial<GetServicePartnersRequest> = {};
  selectedPartner: ServicePartnerListItem | null = null;

  isLoading: boolean = true;

  showToggleModal = false;
  showDeleteModal = false;

  serviceTypeOptions: { label: string; value: number | null }[] = [{ label: 'All', value: null }];

  readonly columns: GridColumn[] = [
    {
      header: 'Partner ID',
      field: 'id',
      sortable: true,
      formatter: (val) => String(val).padStart(3, '0'),
    },
    { header: 'Name', field: 'fullName', sortable: true },
    { header: 'Mobile Number', field: 'mobile' },
    { header: 'Email ID', field: 'email' },
    { header: 'Address', field: 'permanentAddress' },
    { header: 'Job', field: 'serviceType', sortable: true },
    { header: 'Jobs Completed', field: 'jobsCompleted', sortable: true },
    { header: 'Status', field: 'statusDisplay' },
    { header: 'Actions', field: 'actions', type: 'action' },
  ];

  getActionItems(row: ServicePartnerListItem): GridActionItem[] {
    const actions: GridActionItem[] = [];

    const canToggle =
      row.status === ServicePartnerStatus.Active || row.status === ServicePartnerStatus.Inactive;

    if (canToggle) {
      actions.push({
        label: row.status === ServicePartnerStatus.Active ? 'Inactivate' : 'Activate',
        icon:
          row.status === ServicePartnerStatus.Active
            ? 'assets/icons/Prohibit.svg'
            : 'assets/icons/user.svg',
        emit: 'edit',
      });
    }

    actions.push({
      label: 'Delete',
      icon: 'assets/icons/Delete.svg',
      emit: 'delete',
    });

    return actions;
  }

  constructor(
    private readonly adminServicePartnerService: AdminServicePartnerService,
    private readonly global: GlobalService,
    private readonly router: Router,
    private readonly serviceTypeService: ServiceTypeService
  ) {}

  ngOnInit(): void {
    const state = history.state;
    if (state?.page != null) {
      this.page = state.page;
      this.pageSize = state.pageSize ?? 10;
    }
    this.loadPartners();
    this.loadServiceTypes();
  }

  loadServiceTypes(): void {
    this.serviceTypeService.getAll(1, 100).subscribe({
      next: (res) => {
        this.serviceTypeOptions = [
          { label: 'All', value: null },
          ...res.data!.items.map((t) => ({ label: t.name, value: t.id })),
        ];
      },
    });
  }

  loadPartners(): void {
    this.isLoading = true;
    const params: GetServicePartnersRequest = {
      pageNumber: this.page,
      pageSize: this.pageSize,
      sortBy: this.sortBy,
      sortDirection: this.sortOrder,
      ...this.filter,
    };

    this.adminServicePartnerService.getServicePartners(params).subscribe({
      next: (res: PagedResult<ServicePartnerListItem>) => {
        this.partners = res.items.map((p) => ({
          ...p,
          statusDisplay: `<span class="badge ${this.getStatusClass(p.status)}">${p.status}</span>`,
        }));
        this.totalCount = res.totalCount;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  getStatusClass(status: string): string {
    return ServicePartnerStatusClass[status as keyof typeof ServicePartnerStatusClass] ?? '';
  }

  onPageChange(page: number): void {
    this.page = page;
    this.loadPartners();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.page = 1;
    localStorage.setItem('support_pageSize', String(size));
    this.loadPartners();
  }

  onSort(event: { column: string; direction: string }): void {
    this.sortBy = event.column;
    this.sortOrder = event.direction as SortOrderType;
    this.loadPartners();
  }

  onFilterApply(values: Partial<GetServicePartnersRequest>): void {
    this.filter = {
      serviceTypeId: values.serviceTypeId ?? null,
      minJobsCompleted: values.minJobsCompleted ? Number(values.minJobsCompleted) : null,
      maxJobsCompleted: values.maxJobsCompleted ? Number(values.maxJobsCompleted) : null,
      status: values.status ?? null,
    };
    this.page = 1;
    this.loadPartners();
  }

  onRowClick(partner: ServicePartnerListItem): void {
    this.router.navigate(
      [
        `/${APP_ROUTES.ADMIN.ROOT}/${APP_ROUTES.ADMIN.USERS.ROOT}/${APP_ROUTES.ADMIN.USERS.PARTNERS}/${partner.id}`,
      ],
      {
        state: {
          page: this.page,
          pageSize: this.pageSize,
        },
      }
    );
  }

  onToggleStatus(partner: ServicePartnerListItem): void {
    this.selectedPartner = partner;
    this.showToggleModal = true;
  }

  closeToggleModal(): void {
    this.showToggleModal = false;
  }

  confirmToggle(): void {
    if (!this.selectedPartner) return;

    const newStatus =
      this.selectedPartner.status === ServicePartnerStatus.Inactive
        ? ServicePartnerStatus.Active
        : ServicePartnerStatus.Inactive;

    this.adminServicePartnerService.toggleStatus(this.selectedPartner.id, newStatus).subscribe({
      next: () => {
        this.global.showSuccess(
          newStatus === ServicePartnerStatus.Active
            ? ServicePartnerMessages.ACTIVATED
            : ServicePartnerMessages.DEACTIVATED
        );

        this.loadPartners();
        this.closeToggleModal();
        this.selectedPartner = null;
      },
    });
  }

  onDeletePartner(partner: ServicePartnerListItem): void {
    this.selectedPartner = partner;
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
  }

  confirmDelete(): void {
    if (!this.selectedPartner) return;

    this.adminServicePartnerService.deleteServicePartner(this.selectedPartner.id).subscribe({
      next: () => {
        this.global.showSuccess(ServicePartnerMessages.DELETED);
        this.loadPartners();
        this.closeDeleteModal();
        this.selectedPartner = null;
      },
    });
  }
}
