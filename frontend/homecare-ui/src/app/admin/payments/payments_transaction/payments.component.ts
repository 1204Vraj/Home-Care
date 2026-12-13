import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PaymentsRequest, PaymentTransaction } from '../../../models/payments.model';
import { GridColumn, GridComponent } from '../../../shared/components/grid/grid.component';
import { PaymentTransactionService } from '../../../services/payments.service';
import { ApiResponse } from '../../../core/models/api-response.model';
import { PagedResult } from '../../../models/shared/paged-result.model';
import { Router } from '@angular/router';
import {
  PaymentsFilterComponent,
  PaymentsFilterOutput,
} from '../payments-filter/payments-filter.component';

const PAYMENTS_PAGE_SIZE_KEY = 'payments_page_size';

function dashIfEmpty(value: unknown): unknown {
  if (value === null || value === undefined || value === '') return 'N/A';
  return value;
}

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [CommonModule, FormsModule, GridComponent, PaymentsFilterComponent],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.css',
})
export class PaymentsComponent implements OnInit {
  transactions: Record<string, unknown>[] = [];
  totalRecords = 0;
  isLoading: boolean = true;

  page = 1;
  pageSize = +(localStorage.getItem(PAYMENTS_PAGE_SIZE_KEY) ?? 10);
  sortColumn = '';
  sortDirection = 'asc';

  private amountMin: number | null = null;
  private amountMax: number | null = null;
  private paymentMethod: string | null = null;

  columns: GridColumn[] = [
    { header: 'User', field: 'userName', sortable: true },
    { header: 'Transaction ID', field: 'transactionId', type: 'truncate' },
    { header: 'Mobile Number', field: 'mobileNumber' },
    { header: 'Service', field: 'serviceName', type: 'truncate' },
    { header: 'Amount', field: 'amount' },
    { header: 'Payment Method', field: 'paymentMethod', sortable: true },
  ];

  constructor(private paymentService: PaymentTransactionService, private router: Router) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;

    const req: PaymentsRequest = {
      pageNumber: this.page,
      pageSize: this.pageSize,
      sortBy: this.sortColumn || undefined,
      sortDirection: this.sortDirection || undefined,
    };

    if (this.amountMin != null) req.amountMin = this.amountMin;
    if (this.amountMax != null) req.amountMax = this.amountMax;
    if (this.paymentMethod != null) req.paymentMethod = Number(this.paymentMethod);

    this.paymentService.getPayments(req).subscribe({
      next: (res: ApiResponse<PagedResult<PaymentTransaction>>) => {
        const pageData = res.data;
        if (!pageData) {
          console.error('Payments API returned no data payload', res);
          this.transactions = [];
          this.totalRecords = 0;
          this.isLoading = false;
          return;
        }

        this.transactions = (pageData.items ?? []).map((item: PaymentTransaction) => {
          const row: Record<string, unknown> = { ...item };

          for (const key of Object.keys(row)) {
            if (key !== 'amount') row[key] = dashIfEmpty(row[key]);
          }

          if (row['amount'] != null) {
            row['amount'] = `+$${Number(row['amount']).toFixed(2)}`;
          }

          return row;
        });

        this.totalRecords = pageData.totalCount ?? 0;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load payments.', err);
        this.transactions = [];
        this.totalRecords = 0;
        this.isLoading = false;
      },
    });
  }

  onPageChange(page: number): void {
    this.page = page;
    this.loadData();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    localStorage.setItem(PAYMENTS_PAGE_SIZE_KEY, size.toString());
    this.page = 1;
    this.loadData();
  }

  onSortChange(sort: { column: string; direction: string }): void {
    this.sortColumn = sort.column;
    this.sortDirection = sort.direction;
    this.page = 1;
    this.loadData();
  }

  applyFilter(event: PaymentsFilterOutput): void {
    this.amountMin = event.amountMin ?? null;
    this.amountMax = event.amountMax ?? null;
    this.paymentMethod = event.paymentMethod ?? null;
    this.page = 1;
    this.loadData();
  }

  onRowClick(row: Record<string, unknown>): void {
    const id = row['paymentId'];
    this.router.navigate(['/admin/payments', id]);
  }
}