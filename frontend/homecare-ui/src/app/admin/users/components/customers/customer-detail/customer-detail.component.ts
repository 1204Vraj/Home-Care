import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { AdminCustomerService } from '../../../../../services/admin-customer.service';
import {
  AdminCustomerDetail,
  AdminBookingGridItem,
  BookingFilterRequest,
  AvailableExpert,
  CustomerBookingFilter,
} from '../../../../../models/admin-customer.model';
import { CustomerBookingFilterComponent } from '../customer-booking-filter/customer-booking-filter.component';
import { ToastrService } from 'ngx-toastr';
import { APP_ROUTES } from '../../../../../core/constants/app-routes.constants';
import { ExpertTooltipComponent } from '../../../../booking-management/tooltip/expertTooltip/expert-tooltip.component';

@Component({
  selector: 'app-customer-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, CustomerBookingFilterComponent, ExpertTooltipComponent],
  templateUrl: './customer-detail.component.html',
  styleUrls: ['./customer-detail.component.css'],
})
export class CustomerDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  customerId!: number;
  customer: AdminCustomerDetail | null = null;
  customerLoading = true;

  bookings: AdminBookingGridItem[] = [];
  totalRecords = 0;
  currentPage = 1;
  pageSize = 10;
  sortColumn = 'SlotDate';
  sortDirection = 'asc';
  bookingsLoading = false;

  private activeFilter: CustomerBookingFilter = {};

  showConfirmModal = false;

  confirmModal: {
    type: 'complete' | 'delete' | 'cancel';
    title: string;
    message: string;
    confirmText: string;
    confirmClass: string;
    bookingId: number;
  } = { type: 'complete', title: '', message: '', confirmText: '', confirmClass: '', bookingId: 0 };

  showCancelModal = false;
  cancelBookingId = 0;
  cancelReason = '';

  activeDropdown: number | null = null;
  dropdownTop = 0;
  dropdownLeft = 0;
  activeTooltip: number | null = null;

  showExpertModal = false;
  expertModalBooking: AdminBookingGridItem | null = null;
  availableExperts: AvailableExpert[] = [];
  expertsLoading = false;
  selectedExpertId: number | null = null;
  assigningExpert = false;

  tooltipTop = 0;
  tooltipLeft = 0;

  addressTooltipVisible = false;
  addressTooltipText = '';
  addressTooltipTop = 0;
  addressTooltipLeft = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private adminCustomerService: AdminCustomerService,
    private toastr: ToastrService
  ) {}

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (target.closest('.tooltip-wrapper')) return;
    this.activeDropdown = null;
    this.activeTooltip = null;
  }

  toggleTooltip(bookingId: number, event: MouseEvent): void {
    if (this.activeTooltip === bookingId) {
      this.activeTooltip = null;
    } else {
      this.activeTooltip = bookingId;
      const target = event.currentTarget as HTMLElement;
      const rect = target.getBoundingClientRect();
      this.tooltipTop = rect.bottom + 6;
      this.tooltipLeft = rect.left;
    }
  }

  showAddressTooltip(event: MouseEvent, address: string): void {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.addressTooltipText = address;
    this.addressTooltipTop = rect.bottom + 6;
    this.addressTooltipLeft = rect.left;
    this.addressTooltipVisible = true;
  }

  hideAddressTooltip(): void {
    this.addressTooltipVisible = false;
  }

  ngOnInit(): void {
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      this.customerId = +params['id'];
      this.loadCustomerDetail();
      this.loadBookings();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCustomerDetail(): void {
    this.customerLoading = true;
    this.adminCustomerService
      .getCustomerDetail(this.customerId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.customer = data;
          this.customerLoading = false;
        },
        error: () => {
          this.customerLoading = false;
        },
      });
  }

  loadBookings(): void {
    this.bookingsLoading = true;
    const f = this.activeFilter;

    const filter: BookingFilterRequest = {
      pageNumber: this.currentPage,
      pageSize: this.pageSize,
      sortColumn: this.sortColumn || undefined,
      sortDirection: this.sortDirection || undefined,
      serviceType: f.serviceType || undefined,
      date: f.date || undefined,
      time: f.time || undefined,
      fromAmount: f.fromAmount != null ? f.fromAmount : undefined,
      toAmount: f.toAmount != null ? f.toAmount : undefined,
      paymentMethod: f.paymentMethod || undefined,
      status: f.status || undefined,
    };

    this.adminCustomerService
      .getCustomerBookings(this.customerId, filter)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (result) => {
          this.bookings = result.items;
          this.totalRecords = result.totalCount;
          this.bookingsLoading = false;
        },
        error: () => {
          this.bookingsLoading = false;
        },
      });
  }

  goBack(): void {
    this.router.navigate([
      APP_ROUTES.ADMIN.ROOT,
      APP_ROUTES.ADMIN.USERS.ROOT,
      APP_ROUTES.ADMIN.USERS.CUSTOMERS,
    ]);
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadBookings();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.loadBookings();
  }

  onSortChange(sort: { column: string; direction: string }): void {
    this.sortColumn = sort.column;
    this.sortDirection = sort.direction;
    this.loadBookings();
  }

  onFilterApplied(values: CustomerBookingFilter): void {
    this.activeFilter = values;
    this.currentPage = 1;
    this.loadBookings();
  }

  toggleDropdown(event: MouseEvent, bookingId: number): void {
    if (this.activeDropdown === bookingId) {
      this.activeDropdown = null;
      return;
    }
    const btn = event.currentTarget as HTMLElement;
    const rect = btn.getBoundingClientRect();
    const menuHeight = 160;
    const spaceBelow = window.innerHeight - rect.bottom;

    if (spaceBelow < menuHeight) {
      this.dropdownTop = rect.top - menuHeight - 4;
    } else {
      this.dropdownTop = rect.bottom + 4;
    }
    this.dropdownLeft = rect.right - 170;
    this.activeDropdown = bookingId;
  }

  onActionSelected(action: string, booking: AdminBookingGridItem): void {
    switch (action) {
      case 'changeExpert':
        this.openExpertModal(booking);
        break;
      case 'complete':
        this.openCompleteModal(booking);
        break;
      case 'cancel':
        this.openCancelModal(booking);
        break;
      case 'delete':
        this.openDeleteModal(booking);
        break;
    }
  }

  openExpertModal(booking: AdminBookingGridItem): void {
    this.expertModalBooking = booking;
    this.selectedExpertId = booking.assignedExpert?.id ?? null;
    this.showExpertModal = true;
    this.loadAvailableExperts(booking.serviceId);
  }

  closeExpertModal(): void {
    this.showExpertModal = false;
    this.expertModalBooking = null;
    this.selectedExpertId = null;
  }

  loadAvailableExperts(serviceId: number): void {
    this.expertsLoading = true;
    this.adminCustomerService
      .getAvailableExperts(serviceId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (experts) => {
          this.availableExperts = experts;
          this.expertsLoading = false;
        },
        error: () => {
          this.expertsLoading = false;
        },
      });
  }

  onConfirmExpertAssign(): void {
    if (!this.selectedExpertId || !this.expertModalBooking) return;
    this.assigningExpert = true;
    this.adminCustomerService
      .changeExpert(this.expertModalBooking.id, this.selectedExpertId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.toastr.success('Expert assigned successfully');
          this.assigningExpert = false;
          this.closeExpertModal();
          this.loadBookings();
        },
        error: () => {
          this.toastr.error('Failed to assign expert');
          this.assigningExpert = false;
        },
      });
  }

  openCompleteModal(booking: AdminBookingGridItem): void {
    this.confirmModal = {
      type: 'complete',
      title: 'Complete Booking',
      message: 'Are you sure you want to complete this booking?',
      confirmText: 'Complete',
      confirmClass: 'btn-confirm-success',
      bookingId: booking.id,
    };
    this.showConfirmModal = true;
  }

  openDeleteModal(booking: AdminBookingGridItem): void {
    this.confirmModal = {
      type: 'delete',
      title: 'Delete Booking',
      message: 'Are you sure you want to delete this booking? This action cannot be undone.',
      confirmText: 'Delete',
      confirmClass: 'btn-confirm-success',
      bookingId: booking.id,
    };
    this.showConfirmModal = true;
  }

  openCancelModal(booking: AdminBookingGridItem): void {
    this.cancelBookingId = booking.id;
    this.cancelReason = '';
    this.showCancelModal = true;
  }

  closeConfirmModal(): void {
    this.showConfirmModal = false;
  }

  closeCancelModal(): void {
    this.showCancelModal = false;
    this.cancelReason = '';
  }

  onConfirmAction(): void {
    if (this.confirmModal.type === 'complete') {
      this.adminCustomerService
        .completeBooking(this.confirmModal.bookingId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.toastr.success('Booking completed successfully');
            this.closeConfirmModal();
            this.loadBookings();
          },
          error: () => this.toastr.error('Failed to complete booking'),
        });
    } else if (this.confirmModal.type === 'delete') {
      this.adminCustomerService
        .deleteBooking(this.confirmModal.bookingId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.toastr.success('Booking deleted successfully');
            this.closeConfirmModal();
            this.loadBookings();
          },
          error: () => this.toastr.error('Failed to delete booking'),
        });
    }
  }

  onConfirmCancel(): void {
    if (!this.cancelReason.trim()) return;
    this.adminCustomerService
      .cancelBooking(this.cancelBookingId, this.cancelReason)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.toastr.success('Booking cancelled successfully');
          this.closeCancelModal();
          this.loadBookings();
        },
        error: () => this.toastr.error('Failed to cancel booking'),
      });
  }

  getStatusClass(status: string | null): string {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'badge-active';
      case 'confirmed':
        return 'badge-confirmed';
      case 'blocked':
        return 'badge-blocked';
      case 'inactive':
        return 'badge-inactive';
      case 'completed':
        return 'badge-completed';
      case 'pending':
        return 'badge-pending';
      case 'cancelled':
        return 'badge-cancelled';
      case 'inprogress':
        return 'badge-inprogress';
      default:
        return 'badge-default';
    }
  }

  getExpertInitials(name: string | null): string {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  onViewExpertDetail(expertId: number): void {
    if (!expertId) return;
    this.router.navigate([
      APP_ROUTES.ADMIN.ROOT,
      APP_ROUTES.ADMIN.USERS.ROOT,
      'partners',
      expertId,
    ]);
  }

  onCallExpert(contactNumber: string): void {
    window.location.href = `tel:${contactNumber}`;
  }

  getActionItems(
    booking: AdminBookingGridItem
  ): { label: string; action: string; icon: string; class?: string }[] {
    if (!booking.canTakeAction) return [];
    const items = [];
    items.push({ label: 'Change Expert', action: 'changeExpert', icon: 'assets/icons/Swap.svg' });
    items.push({
      label: 'Complete Booking',
      action: 'complete',
      icon: 'assets/icons/check_circle.svg',
    });
    items.push({ label: 'Cancel Booking', action: 'cancel', icon: 'assets/icons/X.svg' });
    items.push({ label: 'Delete', action: 'delete', icon: 'assets/icons/Trash.svg' });
    return items;
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.showConfirmModal = false;
    this.showCancelModal = false;
    this.showExpertModal = false;
  }

  truncate(text: string, max = 40): string {
    return text.length > max ? text.slice(0, max) + '...' : text;
  }
}
