import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import {
  GridComponent,
  GridColumn,
  GridActionItem,
} from '../../../../shared/components/grid/grid.component';
import { CustomerFilterComponent } from '../../../../shared/components/customer-filter/customer-filter.component';
import { AdminCustomerService } from '../../../../services/admin-customer.service';
import {
  CustomerListItem,
  GetCustomersRequest,
  PagedResult,
} from '../../../../models/customer-list.model';
import { GlobalService } from '../../../../core/services/global.service';
import { PrimaryButton } from '../../../../shared/components/buttons/primary-button/primary-button.component';
import { SecondaryButton } from '../../../../shared/components/buttons/secondary-button/secondary-button.component';
import { InputsComponent } from '../../../../shared/components/inputs/inputs.components';
import {
  CustomerStatus,
  SortOrder,
  SortOrderType,
} from '../../../../shared/constants/customer.constants';
import { Router } from '@angular/router';
import { APP_ROUTES } from '../../../../core/constants/app-routes.constants';

export interface CustomerRow extends CustomerListItem, Record<string, unknown> {
  statusDisplay: string;
}

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    GridComponent,
    CustomerFilterComponent,
    PrimaryButton,
    SecondaryButton,
    InputsComponent,
  ],
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.css'],
})
export class CustomersComponent implements OnInit {
  readonly CustomerStatus = CustomerStatus;

  customers: CustomerRow[] = [];
  totalCount = 0;

  page = 1;
  pageSize = parseInt(localStorage.getItem('support_pageSize') ?? '10', 10);

  sortBy: string = 'id';
  sortOrder: SortOrderType = SortOrder.Asc;

  filter: Partial<GetCustomersRequest> = {};
  selectedCustomer: CustomerRow | null = null;

  showAddModal = false;
  showBlockModal = false;
  showDeleteModal = false;

  isLoading: boolean = true;

  newCustomer = { name: '', email: '', contactNumber: '' };

  readonly columns: GridColumn[] = [
    { header: 'ID', field: 'id', sortable: true, formatter: (val) => String(val).padStart(3, '0') },
    { header: 'Name', field: 'name', sortable: true },
    { header: 'Mobile Number', field: 'contactNumber' },
    { header: 'Email ID', field: 'email' },
    { header: 'Pending Bookings', field: 'pendingBookings', sortable: true },
    { header: 'Total Bookings', field: 'totalBookings', sortable: true },
    { header: 'Status', field: 'statusDisplay' },
    { header: 'Action', field: 'actions', type: 'action' },
  ];

  getActionItems(row: CustomerRow): GridActionItem[] {
    const isActive = row.status === CustomerStatus.Active;
    return [
      {
        label: isActive ? 'Block' : 'Unblock',
        icon: 'assets/icons/Prohibit.svg',
        emit: 'edit',
      },
      { label: 'Delete', icon: 'assets/icons/Delete.svg', emit: 'delete' },
    ];
  }

  constructor(
    private readonly adminCustomerService: AdminCustomerService,
    private readonly global: GlobalService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.isLoading = true;
    const params: GetCustomersRequest = {
      pageNumber: this.page,
      pageSize: this.pageSize,
      sortBy: this.sortBy,
      sortDirection: this.sortOrder,
      ...this.filter,
    };

    this.adminCustomerService.getCustomers(params).subscribe({
      next: (res: PagedResult<CustomerListItem>) => {
        this.customers = res.items.map((c) => ({
          ...c,
          statusDisplay:
            c.status === CustomerStatus.Active
              ? `<span class="badge-active">${CustomerStatus.Active}</span>`
              : `<span class="badge-blocked">${CustomerStatus.Blocked}</span>`,
        }));
        this.totalCount = res.totalCount;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  onRowClick(row: CustomerRow): void {
    this.router.navigate([
      APP_ROUTES.ADMIN.ROOT,
      APP_ROUTES.ADMIN.USERS.ROOT,
      APP_ROUTES.ADMIN.USERS.CUSTOMERS,
      row.id,
    ]);
  }

  onPageChange(page: number): void {
    this.page = page;
    this.loadCustomers();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.page = 1;
    localStorage.setItem('support_pageSize', String(size));
    this.loadCustomers();
  }

  onSort(event: { column: string; direction: string }): void {
    this.sortBy = event.column;
    this.sortOrder = event.direction as SortOrderType;
    this.loadCustomers();
  }

  onFilterApply(values: Partial<GetCustomersRequest>): void {
    this.filter = {
      minBookings: values.minBookings ? Number(values.minBookings) : null,
      maxBookings: values.maxBookings ? Number(values.maxBookings) : null,
      status: values.status ?? null,
    };
    this.page = 1;
    this.loadCustomers();
  }

  onEditAction(customer: CustomerRow): void {
    this.selectedCustomer = customer;
    this.showBlockModal = true;
  }

  onDeleteCustomer(customer: CustomerRow): void {
    this.selectedCustomer = customer;
    this.showDeleteModal = true;
  }

  openAddModal(): void {
    this.newCustomer = { name: '', email: '', contactNumber: '' };
    this.showAddModal = true;
  }

  closeAddModal(): void {
    this.showAddModal = false;
  }

  closeBlockModal(): void {
    this.showBlockModal = false;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
  }

  saveCustomer(form: NgForm): void {
    if (form.invalid) {
      form.form.markAllAsTouched();
      return;
    }

    this.adminCustomerService.addCustomer(this.newCustomer).subscribe({
      next: () => {
        this.global.showSuccess('Customer added successfully.');
        this.loadCustomers();
        this.closeAddModal();
      },
    });
  }

  confirmBlock(): void {
    if (!this.selectedCustomer) return;

    const isActive = this.selectedCustomer.status !== CustomerStatus.Active;

    this.adminCustomerService.blockCustomer(this.selectedCustomer.id, isActive).subscribe({
      next: () => {
        this.global.showSuccess(`Customer ${!isActive ? 'blocked' : 'unblocked'} successfully.`);
        this.loadCustomers();
        this.closeBlockModal();
        this.selectedCustomer = null;
      },
    });
  }

  confirmDelete(): void {
    if (!this.selectedCustomer) return;

    this.adminCustomerService.deleteCustomer(this.selectedCustomer.id).subscribe({
      next: () => {
        this.global.showSuccess('Customer deleted successfully.');
        this.loadCustomers();
        this.closeDeleteModal();
        this.selectedCustomer = null;
      },
    });
  }
}
