import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription, firstValueFrom } from 'rxjs';
import { BookingApiService } from '../../services/booking-api.service';
import { CustomerAuthService } from '../../services/customer-auth.service';
import { GlobalService } from '../../core/services/global.service';
import { BookingDto, BookingReceiptDto, BookingTab } from '../../models/booking.model';
import { APP_MESSAGES, SERVICE_MESSAGES } from '../../core/constants/app-messages.constants';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './booking.component.html',
  styleUrl: './booking.component.css',
})
export class BookingComponent implements OnInit, OnDestroy {
  activeTab: BookingTab = 'upcoming';
  bookings: BookingDto[] = [];
  isLoading = false;

  pageNumber = 1;
  pageSize = 10;
  totalCount = 0;

  showReceipt = false;
  receiptLoading = false;
  receipt: BookingReceiptDto | null = null;

  downloadingInvoice = false;

  private customerId!: number;
  private querySub!: Subscription;

  constructor(
    private bookingService: BookingApiService,
    private authService: CustomerAuthService,
    private globalService: GlobalService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.authService.currentUser;
    if (!user) {
      this.globalService.customerLogout();
      return;
    }
    this.customerId = user.id;

    this.querySub = this.route.queryParams.subscribe((params) => {
      const tab = params['tab'] === 'completed' ? 'completed' : 'upcoming';
      const page = Math.max(1, parseInt(params['page'], 10) || 1);

      this.activeTab = tab as BookingTab;
      this.pageNumber = page;
      this.loadBookings();
    });
  }

  ngOnDestroy(): void {
    this.querySub?.unsubscribe();
  }

  private navigate(tab: BookingTab, page: number): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab, page },
      queryParamsHandling: 'merge',
      replaceUrl: false,
    });
  }

  setTab(tab: BookingTab): void {
    if (this.activeTab === tab) return;
    this.navigate(tab, 1);
  }

  async loadBookings(): Promise<void> {
    
    if (!this.customerId || this.customerId <= 0) {
      this.globalService.showError('Invalid customer session. Please log in again.');
      this.globalService.customerLogout();
      return;
    }

    this.isLoading = true;
    this.bookings = [];
    this.totalCount = 0;
    try {
      const obs =
        this.activeTab === 'upcoming'
          ? this.bookingService.getUpcomingBookings(this.customerId, this.pageNumber, this.pageSize)
          : this.bookingService.getCompletedBookings(
              this.customerId,
              this.pageNumber,
              this.pageSize
            );

      const res = await firstValueFrom(obs);
      if (res.success && res.data) {
        this.bookings = res.data.items;
        this.totalCount = res.data.totalCount;
      } else {
        this.bookings = [];
        this.totalCount = 0;
      }
    } catch {
      this.globalService.showError(SERVICE_MESSAGES.DETAILS_LOAD_FAILED);
    } finally {
      this.isLoading = false;
    }
  }

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.navigate(this.activeTab, page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async openReceipt(booking: BookingDto): Promise<void> {
    this.receipt = null;
    this.showReceipt = true;
    this.receiptLoading = true;
    try {
      const res = await firstValueFrom(this.bookingService.getReceipt(booking.id, this.customerId));
      if (res.success && res.data) {
        this.receipt = res.data;
      } else {
        this.globalService.showError(APP_MESSAGES.SOMETHING_WENT_WRONG);
        this.showReceipt = false;
      }
    } catch {
      this.globalService.showError(SERVICE_MESSAGES.DETAILS_LOAD_FAILED);
      this.showReceipt = false;
    } finally {
      this.receiptLoading = false;
    }
  }

  closeReceipt(): void {
    this.showReceipt = false;
    this.receipt = null;
  }

  async downloadInvoice(booking: BookingDto): Promise<void> {
    await this.triggerPdfDownload(booking.id);
  }

  async downloadCurrentInvoice(): Promise<void> {
    if (!this.receipt) return;
    await this.triggerPdfDownload(this.receipt.bookingId);
  }

  private async triggerPdfDownload(bookingId: number): Promise<void> {
    if (this.downloadingInvoice) return;
    this.downloadingInvoice = true;

    try {
      const blob = await firstValueFrom(
        this.bookingService.downloadInvoiceMyBooking(bookingId, this.customerId)
      );

      const isPdf =
        blob.type === 'application/pdf' ||
        blob.type === 'application/octet-stream' ||
        blob.type === '';

      if (!isPdf || blob.size === 0) {
        const errorBody = await blob.text();
        console.error(
          `%c[HomeCare Invoice] Backend returned non-PDF for booking ${bookingId}`,
          'color:red;font-weight:bold'
        );
        console.error('Blob type :', blob.type);
        console.error('Blob size :', blob.size, 'bytes');
        console.error('Body      :', errorBody);

        let userMessage = APP_MESSAGES.SOMETHING_WENT_WRONG;
        try {
          const parsed = JSON.parse(errorBody);
          if (parsed?.message) userMessage = parsed.message;
          if (parsed?.Message) userMessage = parsed.Message;
          if (parsed?.error) userMessage = parsed.error;
        } catch {}

        this.globalService.showError(userMessage);
        return;
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `HomeCare-Invoice-${bookingId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error('[HomeCare Invoice] HTTP error:', err);
      this.globalService.showError(APP_MESSAGES.SOMETHING_WENT_WRONG);
    } finally {
      this.downloadingInvoice = false;
    }
  }

  callPartner(phone: string): void {
    window.location.href = `tel:${phone}`;
  }

  getDay(dateStr: string): string {
    return new Date(dateStr).getDate().toString().padStart(2, '0');
  }

  getMonth(dateStr: string): string {
    return new Date(dateStr).toLocaleString('en-US', { month: 'short' });
  }

  formatTime(timeStr: string): string {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }

  getStatusClass(label: string): string {
    const map: Record<string, string> = {
      Pending: 'status--pending',
      Confirmed: 'status--confirmed',
      Completed: 'status--completed',
      Cancelled: 'status--cancelled',
    };
    return map[label] ?? '';
  }

  getImageUrl(path: string | null): string {
    if (!path) return 'assets/images/default-avatar.svg';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    const base = environment.apiUrl.replace(/\/api$/, '');
    return `${base}/${path.replace(/^\//, '')}`;
  }
}
