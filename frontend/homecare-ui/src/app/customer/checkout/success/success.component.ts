import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule, NavigationStart } from '@angular/router';
import { Subject, firstValueFrom } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { BookingConfirmation } from '../../../models/success.model';
import { BookingApiService } from '../../../services/booking-api.service';
import { APP_ROUTES } from '../../../core/constants/app-routes.constants';
import { APP_MESSAGES } from '../../../core/constants/app-messages.constants';
import { GlobalService } from '../../../core/services/global.service';
import { CustomerAuthService } from '../../../services/customer-auth.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-booking-success',
  templateUrl: './success.component.html',
  styleUrls: ['./success.component.css'],
  standalone: true,
  imports: [CommonModule, RouterModule],
})
export class BookingSuccessComponent implements OnInit, OnDestroy {
  booking: BookingConfirmation | null = null;
  isLoading = true;
  hasError = false;
  invoiceDownloading = false;

  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bookingService: BookingApiService,
    private globalService: GlobalService,
    private authService: CustomerAuthService
  ) {}

  ngOnInit(): void {
    const bookingId = this.route.snapshot.queryParamMap.get('bookingId');

    if (!bookingId) {
      this.hasError = true;
      this.isLoading = false;
      return;
    }

    this.bookingService
      .getConfirmation(bookingId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.booking = data;
          this.isLoading = false;
        },
        error: () => {
          this.hasError = true;
          this.isLoading = false;
          console.error(APP_MESSAGES.SOMETHING_WENT_WRONG);
        },
      });

    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationStart),
        filter((event) => (event as NavigationStart).navigationTrigger === 'popstate'),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.router.navigate([APP_ROUTES.CUSTOMER.ROOT, APP_ROUTES.CUSTOMER.HOME]);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getPartnerImageUrl(relativePath: string | null | undefined): string {
    if (!relativePath) return 'assets/images/avatar-default-svgrepo-com.svg';
    if (relativePath.startsWith('http')) return relativePath;
    const url = new URL(environment.apiUrl);
    const origin = url.origin;
    return `${origin}${relativePath}`;
  }

  get durationLabel(): string {
    if (!this.booking?.durationMinutes) return '';
    return `${this.booking.durationMinutes} Min`;
  }

  get formattedDate(): string {
    if (!this.booking?.slotDate) return '';
    const d = new Date(`${this.booking.slotDate}T00:00:00`);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  }

  get formattedTime(): string {
    if (!this.booking?.slotTime) return '';
    const [h, m] = this.booking.slotTime.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
  }

  get formattedAmount(): string {
    if (!this.booking) return '';
    return `${this.booking.currencySymbol}${this.booking.totalAmountPaid.toFixed(2)}`;
  }

  async downloadInvoice(): Promise<void> {
    if (!this.booking) return;
    await this.triggerPdfDownload(this.booking.bookingId);
  }

  private async triggerPdfDownload(bookingId: string | number): Promise<void> {
    if (this.invoiceDownloading) return;
    this.invoiceDownloading = true;
    const numericBookingId = Number(bookingId);
    const customerId = this.authService.currentUser?.id || 0;

    try {
      const blob = await firstValueFrom(
        this.bookingService.downloadInvoiceMyBooking(numericBookingId, customerId)
      );

      const isPdf =
        blob.type === 'application/pdf' ||
        blob.type === 'application/octet-stream' ||
        blob.type === '';

      if (!isPdf || blob.size === 0) {
        const errorBody = await blob.text();
        console.error(
          `%c[HomeCare Invoice] Backend returned non-PDF for booking ${numericBookingId}`,
          'color:red;font-weight:bold'
        );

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
      const downloadLink = document.createElement('a');
      downloadLink.href = url;
      downloadLink.download = `HomeCare-Invoice-${numericBookingId}.pdf`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      this.globalService.showError(APP_MESSAGES.SOMETHING_WENT_WRONG);
    } finally {
      this.invoiceDownloading = false;
    }
  }

  goToMyBookings(): void {
    this.router.navigate([APP_ROUTES.CUSTOMER.ROOT, APP_ROUTES.CUSTOMER.BOOKINGS]);
  }

  goToAddServices(): void {
    this.router.navigate([APP_ROUTES.CUSTOMER.ROOT, APP_ROUTES.CUSTOMER.SERVICES]);
  }
}