import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { PaymentTransactionService } from '../../../services/payments.service';
import { PaymentDetails, OtherPayment } from '../../../models/payment-details';
import { GridComponent, GridColumn } from '../../../shared/components/grid/grid.component';
import { PaymentMessages } from '../../../core/constants/payment-details.constants';
import { GlobalService } from '../../../core/services/global.service';

@Component({
  selector: 'app-payment-details',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink, GridComponent],
  templateUrl: './payment-details.component.html',
  styleUrls: ['./payment-details.component.css'],
})
export class PaymentDetailsComponent implements OnInit {
  readonly PaymentMessages = PaymentMessages;

  details: PaymentDetails | null = null;
  loading = false;
  error = '';
  showDeleteModal = false;
  selectedItem: OtherPayment | null = null;
  isDeleting = false;
  page = 1;
  pageSize = 10;
  allOtherPayments: OtherPayment[] = [];

  readonly columns: GridColumn[] = [
    { header: 'Transaction ID', field: 'transactionId' },
    { header: 'Service', field: 'serviceName' },
    { header: 'Amount', field: 'amount', type: 'currency' },
    { header: 'Payment Method', field: 'paymentMethodLabel' },
    { header: 'Action', field: 'actions', type: 'action' },
  ];

  constructor(
    private route: ActivatedRoute,
    private paymentService: PaymentTransactionService,
    private globalService: GlobalService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.error = PaymentMessages.INVALID_ID;
      return;
    }

    this.loading = true;

    this.paymentService.getPaymentDetails(+id).subscribe({
      next: (res: PaymentDetails) => {
        this.details = res;
        this.allOtherPayments = (res.otherPayments ?? []).map((p) => ({
          ...p,
          paymentMethodLabel: p.paymentMethod,
        }));

        this.loading = false;
      },
      error: () => {
        this.error = PaymentMessages.LOAD_FAILED;
        this.loading = false;
      },
    });
  }
  get pagedOtherPayments(): OtherPayment[] {
    const start = (this.page - 1) * this.pageSize;
    return this.allOtherPayments.slice(start, start + this.pageSize);
  }

  get totalOtherPayments(): number {
    return this.allOtherPayments.length;
  }

  onPageChange(page: number): void {
    this.page = page;
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.page = 1;
  }

  openDeleteConfirm(item: OtherPayment): void {
    this.selectedItem = item;
    this.showDeleteModal = true;
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.selectedItem = null;
  }

  confirmDelete(): void {
    if (!this.selectedItem) return;

    this.isDeleting = true;

    this.paymentService.deletePayment(this.selectedItem.paymentId).subscribe({
      next: () => {
        this.allOtherPayments = this.allOtherPayments.filter(
          (p) => p.paymentId !== this.selectedItem!.paymentId
        );
        if (this.details) {
          this.details.otherPayments = this.allOtherPayments;
        }
        this.isDeleting = false;
        this.showDeleteModal = false;
        this.selectedItem = null;
        this.globalService.showSuccess(PaymentMessages.DELETE_SUCCESS);
      },
      error: () => {
        this.globalService.showError(PaymentMessages.DELETE_FAILED);
        this.isDeleting = false;
      },
    });
  }
}
