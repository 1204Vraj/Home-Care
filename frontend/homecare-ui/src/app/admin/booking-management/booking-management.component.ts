import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

import { BookingSignalRService } from '../../services/booking-signalr.service';

import { ApiResponse } from '../../core/models/api-response.model';
import { PagedResult } from '../../models/shared/paged-result.model';
import {
  CustomerBookingFilterRequest,
  CustomerBookingSummaryDto,
  CustomerBookingDetailDto,
  NewBookingSignalRPayload,
  DetailRowState,
} from '../../models/admin-booking.models';
import { BOOKING_STATUS_LABELS } from '../../core/constants/admin-booking.constants';
import { AdminBookingService } from '../../services/admin-booking.service';
import { ChangeExpertModalComponent } from './modal/change-expert-modal.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ExpertTooltipComponent } from './tooltip/expertTooltip/expert-tooltip.component';
import { BookingFilterComponent } from './filter/booking-filter.component';
import { GlobalService } from '../../core/services/global.service';
import { SecondaryButton } from '../../shared/components/buttons/secondary-button/secondary-button.component';
import { PrimaryButton } from '../../shared/components/buttons/primary-button/primary-button.component';
import { AdminCustomerService } from '../../services/admin-customer.service';
import { APP_ROUTES } from '../../core/constants/app-routes.constants';
import { Router } from '@angular/router';
import { BOOKING_ACTION } from '../../core/constants/app-messages.constants';

import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
@Component({
  selector: 'app-booking-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ChangeExpertModalComponent,
    MatTooltipModule,
    ExpertTooltipComponent,
    BookingFilterComponent,
    SecondaryButton,
    PrimaryButton,
  ],
  templateUrl: './booking-management.component.html',
  styleUrls: ['./booking-management.component.css'],
})
export class BookingManagementComponent implements OnInit, OnDestroy {
  readonly BOOKING_STATUS_LABELS = BOOKING_STATUS_LABELS;
  readonly ADDRESS_PREVIEW_LIMIT: number = 30;
  readonly SERVICE_TYPE_LIMIT: number = 30;
  readonly SERVICE_NAME_LIMIT: number = 30;
  readonly DETAIL_PAGE_SIZE: number = 10;
  private destroy$ = new Subject<void>();

  pageSize: number = Number(localStorage.getItem('bm_page_size')) || 10;
  summaries: CustomerBookingSummaryDto[] = [];
  totalRecords: number = 0;

  expandedRowKey: string | null = null;

  detailsCache: Map<string, DetailRowState> = new Map();
  loadingDetails: Set<string> = new Set();

  page: number = 1;
  sortColumn: string = '';
  sortDirection: string = 'asc';

  activeFilter: Partial<CustomerBookingFilterRequest> = {};

  confirmDeleteCustomerId: number | null = null;

  activeActionBookingId: number | null = null;

  isLoading: boolean = false;

  changeExpertBookingId: number | null = null;
  changeExpertCurrentName: string = '';
  changeExpertId: number | null = null;
  changeExpertCurrentPhotoUrl: string | null = null;
  changeExpertCurrentServiceType: string = '';

  showCancelModal: boolean = false;
  cancelReason: string = '';
  pendingCancelBookingId: number | null = null;
  pendingCancelRowKey: string = '';

  showCompleteModal: boolean = false;
  pendingCompleteBookingId: number | null = null;
  pendingCompleteRowKey: string = '';

  showDeleteBookingModal: boolean = false;
  pendingDeleteBookingId: number | null = null;
  pendingDeleteRowKey: string = '';

  activeActionDetail: CustomerBookingDetailDto | null = null;

  dropdownTop: number = 0;
  dropdownLeft: number = 0;

  private signalRSub!: Subscription;

  constructor(
    private bookingService: AdminBookingService,
    private signalRService: BookingSignalRService,
    private customerService: AdminCustomerService,
    private globalService: GlobalService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadSummaries();
    this.signalRService.startConnection();

    this.signalRSub = this.signalRService.newBooking
      .pipe(takeUntil(this.destroy$))
      .subscribe((payload: NewBookingSignalRPayload) => {
        this.handleNewBookingArrived(payload);
      });

    document.addEventListener('scroll', this.closeDropdownOnScroll, true);
  }

  // Add this property at the top with other properties
  private readonly closeDropdownOnScroll = (): void => {
    this.activeActionBookingId = null;
    this.activeActionDetail = null;
  };

  private handleNewBookingArrived(payload: NewBookingSignalRPayload): void {
    const affectedKey: string = `${payload.customerId}_${payload.paymentMethod}`;
    this.globalService.showInfo(
      `New booking received: bookingId-${payload.bookingId} (${payload.serviceType})`,
    );

    if (this.page === 1) {
      this.refreshSummariesSilently(() => {
        if (this.expandedRowKey === affectedKey) {
          this.reloadDetailsForExpandedRow(affectedKey);
        } else {
          this.detailsCache.delete(affectedKey);
        }
      });
    } else {
      this.totalRecords++;
      if (this.expandedRowKey === affectedKey) {
        this.reloadDetailsForExpandedRow(affectedKey);
      } else {
        this.detailsCache.delete(affectedKey);
      }
    }
  }
  private refreshSummariesSilently(onComplete?: () => void): void {
    const request: CustomerBookingFilterRequest = {
      pageNumber: this.page,
      pageSize: this.pageSize,
      sortBy: this.sortColumn || undefined,
      sortDirection: this.sortDirection,
      ...this.activeFilter,
    };

    this.bookingService.getSummaries(request).subscribe({
      next: (res: ApiResponse<PagedResult<CustomerBookingSummaryDto>>) => {
        if (res.data) {
          this.summaries = res.data.items;
          this.totalRecords = res.data.totalCount;
        }
        onComplete?.();
      },
    });
  }

  rowKey(row: CustomerBookingSummaryDto): string {
    return `${row.customerId}_${row.paymentMethod}`;
  }

  loadSummaries(onComplete?: () => void): void {
    this.isLoading = true;
    const request: CustomerBookingFilterRequest = {
      pageNumber: this.page,
      pageSize: this.pageSize,
      sortBy: this.sortColumn || undefined,
      sortDirection: this.sortDirection,
      ...this.activeFilter,
    };

    this.bookingService.getSummaries(request).subscribe({
      next: (res: ApiResponse<PagedResult<CustomerBookingSummaryDto>>) => {
        if (res.data) {
          this.summaries = res.data.items;
          this.totalRecords = res.data.totalCount;
        }
        this.isLoading = false;
        onComplete?.();
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  toggleRow(row: CustomerBookingSummaryDto): void {
    const key: string = this.rowKey(row);
    if (this.expandedRowKey === key) {
      this.expandedRowKey = null;
      return;
    }
    this.expandedRowKey = key;

    if (this.detailsCache.has(key)) return;
    if (this.loadingDetails.has(key)) return;

    this.fetchDetailPage(row, 1);
  }

  private fetchDetailPage(row: CustomerBookingSummaryDto, pageNumber: number): void {
    const key: string = this.rowKey(row);
    this.loadingDetails.add(key);

    this.bookingService
      .getBookingDetails(
        row.customerId,
        row.paymentMethod,
        pageNumber,
        this.DETAIL_PAGE_SIZE,
        this.activeFilter.bookingStatus ?? undefined,
        this.activeFilter.serviceType?.toString() ?? undefined,
        this.activeFilter.date?.toString() ?? undefined,
        this.activeFilter.time?.toString() ?? undefined,
      )
      .subscribe({
        next: (res: ApiResponse<PagedResult<CustomerBookingDetailDto>>) => {
          const incoming: CustomerBookingDetailDto[] = res.data?.items ?? [];
          const totalCount: number = res.data?.totalCount ?? 0;
          const existing: DetailRowState | undefined = this.detailsCache.get(key);

          const updatedItems: CustomerBookingDetailDto[] = existing
            ? [...existing.items, ...incoming]
            : incoming;

          this.detailsCache.set(key, {
            items: updatedItems,
            currentPage: pageNumber,
            totalCount,
            isLoading: false,
            isLastPage: updatedItems.length >= totalCount,
          });
          this.loadingDetails.delete(key);
        },
        error: () => this.loadingDetails.delete(key),
      });
  }

  onDetailScroll(event: Event, row: CustomerBookingSummaryDto): void {
    this.activeActionBookingId = null; // ← add this line
    this.activeActionDetail = null;
    const el = event.target as HTMLElement;
    const threshold: number = 50;
    const atBottom: boolean = el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
    if (atBottom) {
      this.loadMoreDetails(row);
    }
  }

  loadMoreDetails(row: CustomerBookingSummaryDto): void {
    const key: string = this.rowKey(row);
    const state: DetailRowState | undefined = this.detailsCache.get(key);
    if (!state || state.isLastPage || this.loadingDetails.has(key)) return;
    this.fetchDetailPage(row, state.currentPage + 1);
  }

  getDetails(row: CustomerBookingSummaryDto): CustomerBookingDetailDto[] {
    return this.detailsCache.get(this.rowKey(row))?.items ?? [];
  }

  isDetailLastPage(row: CustomerBookingSummaryDto): boolean {
    return this.detailsCache.get(this.rowKey(row))?.isLastPage ?? false;
  }

  isLoadingMoreDetails(row: CustomerBookingSummaryDto): boolean {
    return this.loadingDetails.has(this.rowKey(row));
  }

  isExpanded(row: CustomerBookingSummaryDto): boolean {
    return this.expandedRowKey === this.rowKey(row);
  }

  isLoadingDetails(row: CustomerBookingSummaryDto): boolean {
    return this.loadingDetails.has(this.rowKey(row));
  }

  sortBy(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.page = 1;
    this.loadSummaries();
  }

  onPageChange(newPage: number): void {
    this.page = newPage;
    this.expandedRowKey = null;
    this.loadSummaries();
  }

  onPageSizeChange(event: Event): void {
    this.pageSize = Number((event.target as HTMLSelectElement).value);

    localStorage.setItem('bm_page_size', this.pageSize.toString());

    this.page = 1;
    this.expandedRowKey = null;
    this.loadSummaries();
  }

  get totalPages(): number {
    return Math.ceil(this.totalRecords / this.pageSize);
  }

  get totalPagesArray(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i);
  }

  getStartRecord(): number {
    return (this.page - 1) * this.pageSize + 1;
  }

  getEndRecord(): number {
    return Math.min(this.page * this.pageSize, this.totalRecords);
  }

  applyFilter(filterData: Partial<CustomerBookingFilterRequest>): void {
    this.activeFilter = filterData;
    this.page = 1;
    this.expandedRowKey = null;
    this.detailsCache.clear();
    this.loadSummaries();
  }

  promptCancelBooking(bookingId: number, rowKey: string): void {
    this.activeActionBookingId = null;
    this.pendingCancelBookingId = bookingId;
    this.pendingCancelRowKey = rowKey;
    this.cancelReason = '';
    this.showCancelModal = true;
  }

  promptCompleteBooking(bookingId: number, rowKey: string): void {
    this.activeActionBookingId = null;
    this.pendingCompleteBookingId = bookingId;
    this.pendingCompleteRowKey = rowKey;
    this.showCompleteModal = true;
  }

  confirmCompleteBooking(): void {
    if (this.pendingCompleteBookingId === null) return;

    this.customerService.completeBooking(this.pendingCompleteBookingId).subscribe(() => {
      this.updateDetailStatus(
        this.pendingCompleteRowKey,
        this.pendingCompleteBookingId!,
        'Completed',
      );
      this.globalService.showSuccess(BOOKING_ACTION.COMPLETES_BOOKING);
      this.closeCompleteModal();
    });
  }
  closeCompleteModal(): void {
    this.showCompleteModal = false;
    this.pendingCompleteBookingId = null;
    this.pendingCompleteRowKey = '';
  }

  promptDeleteBooking(bookingId: number, rowKey: string): void {
    this.activeActionBookingId = null;
    this.pendingDeleteBookingId = bookingId;
    this.pendingDeleteRowKey = rowKey;
    this.showDeleteBookingModal = true;
  }

  confirmCancelBooking(): void {
    if (this.pendingCancelBookingId === null) return;
    if (!this.cancelReason.trim()) {
      this.globalService.showWarning('Please enter a reason for cancelling.');
      return;
    }

    this.customerService
      .cancelBooking(this.pendingCancelBookingId, this.cancelReason)
      .subscribe(() => {
        this.updateDetailStatus(
          this.pendingCancelRowKey,
          this.pendingCancelBookingId!,
          'Cancelled',
        );
        this.globalService.showSuccess(BOOKING_ACTION.CANCLE_BOOKING);
        this.closeCancelModal();
      });
  }

  confirmDeleteBooking(): void {
    if (this.pendingDeleteBookingId === null) return;

    this.customerService.deleteBooking(this.pendingDeleteBookingId).subscribe(() => {
      const state: DetailRowState | undefined = this.detailsCache.get(this.pendingDeleteRowKey);
      if (state) {
        state.items = state.items.filter(
          (d: CustomerBookingDetailDto) => d.bookingId !== this.pendingDeleteBookingId,
        );
        state.totalCount--;
        state.isLastPage = state.items.length >= state.totalCount;
      }
      this.loadSummaries();
      this.globalService.showSuccess(BOOKING_ACTION.DELETE_BOOKING);
      this.closeDeleteBookingModal();
    });
  }
  closeDeleteBookingModal(): void {
    this.showDeleteBookingModal = false;
    this.pendingDeleteBookingId = null;
    this.pendingDeleteRowKey = '';
  }

  closeCancelModal(): void {
    this.showCancelModal = false;
    this.pendingCancelBookingId = null;
    this.pendingCancelRowKey = '';
    this.cancelReason = '';
  }
  promptDeleteCustomer(customerId: number): void {
    this.confirmDeleteCustomerId = customerId;
  }

  confirmDeleteCustomer(): void {
    if (this.confirmDeleteCustomerId == null) return;
    this.bookingService.deleteCustomer(this.confirmDeleteCustomerId).subscribe(() => {
      this.confirmDeleteCustomerId = null;
      this.globalService.showSuccess(BOOKING_ACTION.DELETE_CUSTOMER);
      const remainingOnPage = this.summaries.length - 1;
      if (remainingOnPage === 0 && this.page > 1) {
        this.page--;
      }

      this.expandedRowKey = null;
      this.loadSummaries();
    });
  }

  cancelDeleteCustomer(): void {
    this.confirmDeleteCustomerId = null;
  }
  toggleActionMenu(event: MouseEvent, bookingId: number, detail: CustomerBookingDetailDto): void {
    event.stopPropagation();

    if (this.activeActionBookingId === bookingId) {
      this.activeActionBookingId = null;
      this.activeActionDetail = null;
      return;
    }

    const btn = event.currentTarget as HTMLElement;
    const rect = btn.getBoundingClientRect();

    const DROPDOWN_HEIGHT = 168;
    const spaceBelow = window.innerHeight - rect.bottom;

    this.dropdownTop =
      spaceBelow >= DROPDOWN_HEIGHT ? rect.bottom + 4 : rect.top - DROPDOWN_HEIGHT - 4;

    this.dropdownLeft = rect.right - 180;
    this.activeActionBookingId = bookingId;
    this.activeActionDetail = detail;
  }
  formatBookingId(id: number): string {
    return id.toString().padStart(3, '0');
  }

  private updateDetailStatus(rowKey: string, bookingId: number, status: string): void {
    const state: DetailRowState | undefined = this.detailsCache.get(rowKey);
    if (!state) return;
    const idx: number = state.items.findIndex(
      (d: CustomerBookingDetailDto) => d.bookingId === bookingId,
    );
    if (idx >= 0) {
      state.items[idx].bookingStatus = status;
      state.items[idx].canTakeAction = status !== 'Completed' && status !== 'Cancelled';
    }
  }

  private reloadDetailsForExpandedRow(key: string): void {
    const row: CustomerBookingSummaryDto | undefined = this.summaries.find(
      (s: CustomerBookingSummaryDto) => this.rowKey(s) === key,
    );
    if (!row || this.loadingDetails.has(key)) return;

    this.fetchDetailPageSilently(row, 1);
  }
  getStatusBadge(status: string): { label: string; cssClass: string } {
    return BOOKING_STATUS_LABELS[status] ?? { label: status, cssClass: 'badge-default' };
  }

  openChangeExpert(detail: CustomerBookingDetailDto): void {
    this.activeActionBookingId = null;
    this.changeExpertBookingId = detail.bookingId;
    this.changeExpertCurrentName = detail.assignedExpert;
    this.changeExpertCurrentPhotoUrl = detail.expertPhotoUrl ?? null;
    this.changeExpertCurrentServiceType = detail.serviceType;
    this.changeExpertId = detail.servicePartnerId;
  }

  closeChangeExpert(): void {
    this.changeExpertBookingId = null;
    this.changeExpertId = null;
  }

  onChangeExpertConfirmed(partnerId: number): void {
    if (this.changeExpertBookingId === null) return;
    const bookingId: number = this.changeExpertBookingId;

    this.customerService.changeExpert(bookingId, partnerId).subscribe(() => {
      let affectedKey: string | null = null;

      for (const [key, state] of this.detailsCache.entries()) {
        if (state.items.some((d: CustomerBookingDetailDto) => d.bookingId === bookingId)) {
          affectedKey = key;
          this.detailsCache.delete(key);
          break;
        }
      }
      this.globalService.showSuccess(BOOKING_ACTION.CHANGE_EXPERT);

      this.closeChangeExpert();

      if (affectedKey !== null && this.expandedRowKey === affectedKey) {
        this.reloadDetailsForExpandedRow(affectedKey);
      }
    });
  }
  formatSlotTime(time: string): string {
    if (!time) return '';
    const [hourStr, minuteStr] = time.split(':');
    const hour: number = parseInt(hourStr, 10);
    const minute: string = minuteStr;
    const period: string = hour >= 12 ? 'PM' : 'AM';
    const hour12: number = hour % 12 === 0 ? 12 : hour % 12;
    return `${hour12}:${minute} ${period}`;
  }

  onViewPartnerDetail(partnerId: number): void {
    if (!partnerId) {
      return;
    }

    this.router.navigate([
      APP_ROUTES.ADMIN.ROOT,
      APP_ROUTES.ADMIN.USERS.ROOT,
      'partners',
      partnerId,
    ]);
  }
  onCallPartner(phone: string): void {
    window.location.href = `tel:${phone}`;
  }

  private fetchDetailPageSilently(row: CustomerBookingSummaryDto, pageNumber: number): void {
    const key: string = this.rowKey(row);
    this.loadingDetails.add(key);

    this.bookingService
      .getBookingDetails(
        row.customerId,
        row.paymentMethod,
        pageNumber,
        this.DETAIL_PAGE_SIZE,
        this.activeFilter.bookingStatus ?? undefined,
        this.activeFilter.serviceType?.toString() ?? undefined,
        this.activeFilter.date?.toString() ?? undefined,
        this.activeFilter.time?.toString() ?? undefined,
      )
      .subscribe({
        next: (res: ApiResponse<PagedResult<CustomerBookingDetailDto>>) => {
          const incoming: CustomerBookingDetailDto[] = res.data?.items ?? [];
          const totalCount: number = res.data?.totalCount ?? 0;

          this.detailsCache.set(key, {
            items: incoming,
            currentPage: pageNumber,
            totalCount,
            isLoading: false,
            isLastPage: incoming.length >= totalCount,
          });
          this.loadingDetails.delete(key);
        },
        error: () => this.loadingDetails.delete(key),
      });
  }

  ngOnDestroy(): void {
    document.removeEventListener('scroll', this.closeDropdownOnScroll, true);
    this.destroy$.next();
    this.destroy$.complete();
  }

  onWindowScroll(): void {
    this.activeActionBookingId = null;
    this.activeActionDetail = null;
  }

  @HostListener('document:click')
onDocumentClick(): void {
  this.activeActionBookingId = null;
  this.activeActionDetail = null;
}
}
