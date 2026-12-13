import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GridComponent, GridColumn } from '../../../../../shared/components/grid/grid.component';
import { FilterComponent, FilterField } from '../../../../../shared/components/filter/filter.component';
import { FilterFieldType } from '../../../../../shared/constants/filter-field-type.enum';
import { AdminServicePartnerService } from '../../../../../services/admin-service-partner.service';
import {
  AssignedServiceItem,
  AssignedServicesRequest,
} from '../../../../../models/assigned-service.model';
import { STORAGE_KEYS } from '../../../../../core/constants/storage.constants';

@Component({
  selector: 'app-service-partner-grid',
  standalone: true,
  imports: [CommonModule, FormsModule, GridComponent, FilterComponent],
  templateUrl: './service-partner-grid.component.html',
  styleUrls: ['./service-partner-grid.component.css'],
})
export class ServicePartnerGridComponent implements OnInit, OnDestroy {
  @Input() partnerId!: number;

  // ── Grid config ───────────────────────────────────────────────────────────
  columns: GridColumn[] = [
    { header: 'Name',       field: 'serviceName',    sortable: true  },
    { header: 'Customer',   field: 'customerName',   sortable: true  },
    { header: 'Date & Time',field: 'dateTime',        sortable: true  },
    { header: 'Address',    field: 'serviceAddress', sortable: false },
    { header: 'Status',     field: 'statusBadge',    sortable: false },
  ];

  // ── Filter config ─────────────────────────────────────────────────────────
  filterFields: FilterField[] = [
    {
      label: 'Date',
      field: 'date',
      type: FilterFieldType.Date,
    },
    {
      label: 'Time',
      field: 'time',
      type: FilterFieldType.Dropdown,
      options: [
        { label: '12:00 PM', value: '12:00' },
        { label: '01:00 PM', value: '13:00' },
        { label: '03:30 PM', value: '15:30' },
        { label: '05:30 PM', value: '17:30' },
      ],
    },
    {
      label: 'Status',
      field: 'bookingStatus',
      type: FilterFieldType.Dropdown,
      options: [
        { label: 'Pending',   value: '0' },
        { label: 'Confirmed', value: '1' },
        { label: 'Completed', value: '2' },
        { label: 'Cancelled', value: '3' },
      ],
    },
  ];

  // ── State ─────────────────────────────────────────────────────────────────
  data: Record<string, unknown>[] = [];
  totalRecords = 0;
  currentPage = 1;
  // Restore persisted page size on load; fall back to 5 if nothing stored
  pageSize: number = +(localStorage.getItem(STORAGE_KEYS.ASSIGNED_SERVICES_PAGE_SIZE) ?? 5);
  sortBy: string | null = null;
  sortDirection: string | null = null;
  activeFilters: Record<string, string | null> = {};
  isLoading = false;

  constructor(private partnerService: AdminServicePartnerService) {}

  ngOnInit(): void {
      this.loadData();
  }

  ngOnDestroy(): void {
    localStorage.removeItem(STORAGE_KEYS.ASSIGNED_SERVICES_PAGE_SIZE);
  }

  // ── Data loading ──────────────────────────────────────────────────────────
  loadData(): void {
    this.isLoading = true;

    const request: AssignedServicesRequest = {
      pageNumber: this.currentPage,
      pageSize:   this.pageSize,
      sortBy:     this.sortBy,
      sortDirection: this.sortDirection,
      date:          this.activeFilters['date'] ?? null,
      time:          this.activeFilters['time'] ?? null,
      bookingStatus: this.activeFilters['bookingStatus'] != null
        ? +this.activeFilters['bookingStatus']!
        : null,
    };

    this.partnerService.getAssignedServices(this.partnerId, request).subscribe({
      next: (result) => {
        this.data = result.items.map((item) => this.toGridRow(item));
        this.totalRecords = result.totalCount;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  // ── Grid events ───────────────────────────────────────────────────────────
  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadData();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    localStorage.setItem(STORAGE_KEYS.ASSIGNED_SERVICES_PAGE_SIZE, size.toString());
    this.currentPage = 1;
    this.loadData();
  }

  onSortChange(event: { column: string; direction: string }): void {
    this.sortBy        = event.column;
    this.sortDirection = event.direction;
    this.currentPage   = 1;
    this.loadData();
  }

  // ── Filter events ─────────────────────────────────────────────────────────
  onFilter(values: Record<string, string | null>): void {
    this.activeFilters = values;
    this.currentPage   = 1;
    this.loadData();
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  private toGridRow(item: AssignedServiceItem): Record<string, unknown> {
    return {
      bookingId:      item.bookingId,
      serviceName:    item.serviceName,
      customerName:   item.customerName,
      dateTime:       this.formatDateTime(item.slotDate, item.slotTime),
      serviceAddress: item.serviceAddress,
      statusBadge:    this.buildStatusBadge(item.bookingStatus),
    };
  }

  private formatDateTime(date: string, time: string): string {
    if (!date) return '—';
    const d = new Date(date);
    const formatted = d.toLocaleDateString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric',
    });
    const timePart = this.formatTime(time);
    return `${formatted} ${timePart}`;
  }

  private formatTime(time: string): string {
    if (!time) return '';
    const [h, m] = time.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const hour   = h % 12 || 12;
    return `${hour}:${String(m).padStart(2, '0')} ${period}`;
  }

  private buildStatusBadge(status: string): string {
    const map: Record<string, string> = {
      pending:   'badge-pending',
      confirmed: 'badge-confirmed',
      completed: 'badge-completed',
      cancelled: 'badge-cancelled',
    };
    const cls = map[status.toLowerCase()] ?? 'badge-pending';
    return `<span class="status-badge ${cls}"><span class="status-dot"></span>${status}</span>`;
  }
}