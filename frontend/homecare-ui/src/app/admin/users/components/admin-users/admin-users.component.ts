import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminListResponse, UpdateAdminRequest, CreateAdminRequest } from '../../../../models/admin.model';
import { AdminService } from '../../../../services/admin.service';
import { GlobalService } from '../../../../core/services/global.service';
import { GridComponent, GridColumn } from '../../../../shared/components/grid/grid.component';
import { InputsComponent } from '../../../../shared/components/inputs/inputs.components';
import { PrimaryButton } from '../../../../shared/components/buttons/primary-button/primary-button.component';
import { SecondaryButton } from '../../../../shared/components/buttons/secondary-button/secondary-button.component';
import { ADMIN_MESSAGES } from '../../../../core/constants/app-messages.constants';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    GridComponent,
    InputsComponent,
    PrimaryButton,
    SecondaryButton,
  ],
  templateUrl: './admin-users.component.html',
  styleUrls: ['./admin-users.component.css'],
})
export class AdminUsersComponent implements OnInit {
  readonly msg = ADMIN_MESSAGES;
  private readonly STORAGE_KEY = 'admin_users_grid_state';

  columns: GridColumn[] = [
    { header: 'ID', field: 'id', sortable: true, formatter: (val) => String(val).padStart(3, '0')},
    { header: 'Name', field: 'name', sortable: true },
    { header: 'Email', field: 'email', sortable: true },
    { header: 'Action', field: 'action', type: 'action' },
  ];

  admins: AdminListResponse[] = [];
  totalRecords = 0;
  currentPage = 1;
  pageSize = 10;
  sortBy = 'id';
  sortDirection = 'asc';

  showModal = false;
  isEditMode = false;
  selectedAdminId: number | null = null;
  modalLoading = false;

  showDeleteConfirm = false;
  deleteTargetId: number | null = null;
  deleteLoading = false;

  adminForm!: FormGroup;
  loading = false;
  formKey = 0;

  private readonly passwordPattern = /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,15}$/;

  constructor(
    private adminService: AdminService,
    private fb: FormBuilder,
    private globalService: GlobalService
  ) {}

  ngOnInit(): void {
    this.restoreGridState();
    this.buildForm();
    this.loadAdmins();
  }

  buildForm(): void {
    this.adminForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(150)]],
      mobileNumber: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.pattern(this.passwordPattern)]],
      confirmPassword: ['', [Validators.required]],
    });
  }

  loadAdmins(): void {
    this.loading = true;
    this.adminService
      .getAdmins({
        pageNumber: this.currentPage,
        pageSize: this.pageSize,
        sortBy: this.sortBy,
        sortDirection: this.sortDirection,
      })
      .subscribe({
        next: (res) => {
          this.admins = res.data.items;
          this.totalRecords = res.data.totalCount;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.globalService.showError(this.msg.LOAD_FAILED);
        },
      });
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.saveGridState();
    this.loadAdmins();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.saveGridState();
    this.loadAdmins();
  }

  onSortChange(event: { column: string; direction: string }): void {
    this.sortBy = event.column;
    this.sortDirection = event.direction;
    this.saveGridState();
    this.loadAdmins();
  }

  openAddModal(): void {
    this.isEditMode = false;
    this.selectedAdminId = null;
    this.formKey++;

    this.adminForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(150)]],
      mobileNumber: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.pattern(this.passwordPattern)]],
      confirmPassword: ['', [Validators.required]],
    });

    this.showModal = true;
  }

  onEdit(row: Record<string, unknown>): void {
    const admin = row as unknown as AdminListResponse;
    this.isEditMode = true;
    this.selectedAdminId = admin.id;
    this.formKey++;

    this.adminForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(150)]],
      mobileNumber: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      email: ['', [Validators.required, Validators.email]],
    });

    this.adminService.getAdminById(admin.id).subscribe({
      next: (res) => {
        this.adminForm.patchValue({
          name: res.data.name,
          mobileNumber: res.data.mobileNumber,
          email: res.data.email,
        });
        this.showModal = true;
      },
      error: () => this.globalService.showError(this.msg.LOAD_DETAILS_FAILED),
    });
  }

  closeModal(): void {
    this.showModal = false;
    this.adminForm.reset();
  }

  saveAdmin(): void {
    if (this.adminForm.invalid) {
      this.adminForm.markAllAsTouched();
      return;
    }

    const { name, mobileNumber, email, password, confirmPassword } = this.adminForm.value;

    if (!this.isEditMode && password !== confirmPassword) {
      this.globalService.showError(this.msg.PASSWORDS_DO_NOT_MATCH);
      return;
    }

    this.modalLoading = true;

    if (this.isEditMode && this.selectedAdminId !== null) {
      const request: UpdateAdminRequest = { name, mobileNumber, email };
      this.adminService.updateAdmin(this.selectedAdminId, request).subscribe({
        next: () => {
          this.modalLoading = false;
          this.closeModal();
          this.globalService.showSuccess(this.msg.UPDATED);
          this.loadAdmins();
        },
        error: (err) => {
          this.modalLoading = false;
        },
      });
    } else {
      const request: CreateAdminRequest = { name, mobileNumber, email, password, confirmPassword };
      this.adminService.createAdmin(request).subscribe({
        next: () => {
          this.modalLoading = false;
          this.closeModal();
          this.globalService.showSuccess(this.msg.CREATED);
          this.loadAdmins();
        },
        error: (err) => {
          this.modalLoading = false;
        },
      });
    }
  }

  onDelete(row: Record<string, unknown>): void {
    const admin = row as unknown as AdminListResponse;
    this.deleteTargetId = admin.id;
    this.showDeleteConfirm = true;
  }

  confirmDelete(): void {
    if (this.deleteTargetId === null) return;
    this.deleteLoading = true;
    this.adminService.deleteAdmin(this.deleteTargetId).subscribe({
      next: () => {
        this.deleteLoading = false;
        this.showDeleteConfirm = false;
        this.deleteTargetId = null;
        this.globalService.showSuccess(this.msg.DELETED);
        if (this.admins.length === 1 && this.currentPage > 1) this.currentPage--;
        this.loadAdmins();
      },
      error: (err) => {
        this.deleteLoading = false;
        this.globalService.showError(err?.error?.message || this.msg.DELETE_FAILED);
      },
    });
  }

  cancelDelete(): void {
    this.showDeleteConfirm = false;
    this.deleteTargetId = null;
  }

  private saveGridState(): void {
    const state = {
      currentPage: this.currentPage,
      pageSize: this.pageSize,
      sortBy: this.sortBy,
      sortDirection: this.sortDirection,
    };
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
  }

  private restoreGridState(): void {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    if (raw) {
      try {
        const state = JSON.parse(raw);
        this.currentPage = state.currentPage ?? this.currentPage;
        this.pageSize = state.pageSize ?? this.pageSize;
        this.sortBy = state.sortBy ?? this.sortBy;
        this.sortDirection = state.sortDirection ?? this.sortDirection;
      } catch {
        localStorage.removeItem(this.STORAGE_KEY);
      }
    }
  }
}