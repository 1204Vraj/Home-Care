import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GridColumn, GridComponent } from '../../shared/components/grid/grid.component';
import { OfferService } from '../../services/offer.service';
import { Offer } from '../../models/offer.model';
import { OfferFilterRequest } from '../../models/offer-request.model';
import { RouterModule } from '@angular/router';
import { PrimaryButton } from '../../shared/components/buttons/primary-button/primary-button.component';
import { SecondaryButton } from '../../shared/components/buttons/secondary-button/secondary-button.component';
import { OfferFilterComponent } from '../../shared/components/offer-filter/offer-filter.component';
import { InputsComponent } from '../../shared/components/inputs/inputs.components';
import { GlobalService } from '../../core/services/global.service';
import { OFFER_MESSAGES, OFFER_INPUT_ERRORS, OFFER_VALIDATION, APP_MESSAGES } from '../../core/constants/app-messages.constants';
import { STORAGE_KEYS } from '../../core/constants/storage.constants';

declare var bootstrap: any;

@Component({
  selector: 'app-offers.component',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    GridComponent,
    OfferFilterComponent,
    RouterModule,
    PrimaryButton,
    SecondaryButton,
    InputsComponent
  ],
  templateUrl: './offers.component.html',
  styleUrl: './offers.component.css',
})
export class OffersComponent implements OnInit, OnDestroy {

  offers: Offer[] = [];
  totalRecords: number = 0;
  isLoading: boolean = true; // ← start true so spinner shows immediately

  currentPage: number = +(localStorage.getItem(STORAGE_KEYS.OFFERS_PAGE_NUMBER) ?? 1);
  pageSize: number = +(localStorage.getItem(STORAGE_KEYS.OFFERS_PAGE_SIZE) ?? 10);

  sortBy: string = '';
  sortDirection: string = 'asc';

  offer = {
    couponCode: '',
    description: '',
    discount: ''
  };

  filterRequest: OfferFilterRequest = {
    pageNumber: 1,
    pageSize: this.pageSize
  };

  columns: GridColumn[] = [
    { header: 'Coupon Code', field: 'code', sortable: true },
    { header: 'Coupon Description', field: 'codeDescription', type: 'truncate' },
    { header: 'Coupon Discount', field: 'discountDisplay', sortable: true },
    { header: 'Coupon Applied', field: 'appliedDisplay', sortable: true },
    { header: 'Status', field: 'statusDisplay' },
    { header: 'Action', field: 'action', type: 'action' }
  ];

  private readonly sortFieldMap: Record<string, string> = {
    code: 'Code',
    discountDisplay: 'DiscountPercent',
    appliedDisplay: 'AppliedCount',
  };

  editOffer = {
    id: 0,
    couponCode: '',
    description: '',
    discount: 0,
    isActive: true
  };

  deleteOfferData: Offer | null = null;

  couponCodeErrors = OFFER_INPUT_ERRORS.couponCode;
  descriptionErrors = OFFER_INPUT_ERRORS.description;
  discountErrors = OFFER_INPUT_ERRORS.discount;

  constructor(
    private offerService: OfferService,
    private global: GlobalService
  ) {}

  ngOnInit(): void {
    this.loadOffers();
  }

  ngOnDestroy(): void {
    localStorage.removeItem(STORAGE_KEYS.OFFERS_PAGE_NUMBER);
    localStorage.removeItem(STORAGE_KEYS.OFFERS_PAGE_SIZE);
  }

  openAddModal() {
    const modal = new bootstrap.Modal(document.getElementById('addOfferModal'));
    modal.show();
  }

  saveOffer() {
    const discount = Number(this.offer.discount);

    if (!this.offer.couponCode || !this.offer.description || !this.offer.discount) {
      if (discount == 0) {
        this.global.showWarning(OFFER_MESSAGES.DISCOUNT_ZERO);
        return;
      } else {
        this.global.showWarning(OFFER_MESSAGES.REQUIRED_ALL);
        return;
      }
    }

    if (isNaN(discount) || discount < OFFER_VALIDATION.MIN_DISCOUNT || discount > OFFER_VALIDATION.MAX_DISCOUNT) {
      this.global.showError(OFFER_MESSAGES.DISCOUNT_RANGE);
      return;
    }

    const request = {
      code: this.offer.couponCode,
      codeDescription: this.offer.description,
      discountPercent: Number(this.offer.discount)
    };

    this.offerService.create(request).subscribe({
      next: () => {
        this.global.showSuccess(OFFER_MESSAGES.CREATED);
        this.loadOffers();
        this.closeModal();
        this.offer = { couponCode: '', description: '', discount: '' };
      }
    });
  }

  loadOffers(): void {
    this.isLoading = true; // ← set true before every API call

    this.filterRequest.pageNumber = this.currentPage;
    this.filterRequest.pageSize = this.pageSize;
    this.filterRequest.sortBy = this.sortBy;
    this.filterRequest.sortDirection = this.sortDirection;

    this.offerService.getOffers(this.filterRequest).subscribe({
      next: (response) => {
        if (!response.success || !response.data) {
          this.offers = [];
          this.totalRecords = 0;
          this.isLoading = false; // ← done
          return;
        }

        this.offers = (response.data.items ?? []).map((o: Offer) => ({
          ...o,
          statusDisplay: `
            <span class="badge ${o.isActive ? 'badge-active' : 'badge-inactive'}">
              ${o.isActive ? '● Active' : '● Inactive'}
            </span>
          `
        }));
        this.totalRecords = response.data.totalCount ?? 0;
        this.isLoading = false; // ← done
      },
      error: () => {
        this.isLoading = false; // ← done even on error
      }
    });
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    localStorage.setItem(STORAGE_KEYS.OFFERS_PAGE_NUMBER, page.toString());
    this.loadOffers();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    localStorage.setItem(STORAGE_KEYS.OFFERS_PAGE_SIZE, size.toString());
    this.currentPage = 1;
    localStorage.setItem(STORAGE_KEYS.OFFERS_PAGE_NUMBER, '1');
    this.loadOffers();
  }

  onSortChange(event: { column: string; direction: string }): void {
    this.sortBy = this.sortFieldMap[event.column] ?? event.column;
    this.sortDirection = event.direction;
    this.currentPage = 1;
    localStorage.setItem(STORAGE_KEYS.OFFERS_PAGE_NUMBER, '1');
    this.loadOffers();
  }

  onFilter(values: Record<string, string | null>): void {
    this.filterRequest = {
      pageNumber: 1,
      pageSize: this.pageSize,
      sortBy: this.sortBy,
      sortDirection: this.sortDirection
    };

    this.filterRequest.discountPercent =
      values['discountPercent'] ? +values['discountPercent'] : undefined;

    this.filterRequest.minAppliedCount =
      values['minAppliedCount'] ? +values['minAppliedCount'] : undefined;

    this.filterRequest.maxAppliedCount =
      values['maxAppliedCount'] ? +values['maxAppliedCount'] : undefined;

    if (values['isActive'] === 'true') {
      this.filterRequest.isActive = true;
    } else if (values['isActive'] === 'false') {
      this.filterRequest.isActive = false;
    } else {
      this.filterRequest.isActive = undefined;
    }

    this.currentPage = 1;
    localStorage.setItem(STORAGE_KEYS.OFFERS_PAGE_NUMBER, '1');
    this.loadOffers();
  }

  closeModal() {
    const modal = bootstrap.Modal.getInstance(document.getElementById('addOfferModal'));
    modal?.hide();
  }

  onEdit(offer: Offer) {
    this.editOffer = {
      id: offer.id,
      couponCode: offer.code,
      description: offer.codeDescription,
      discount: offer.discountPercent,
      isActive: offer.isActive
    };
    const modal = new bootstrap.Modal(document.getElementById('editOfferModal'));
    modal.show();
  }

  saveEditOffer() {
    const discount = Number(this.editOffer.discount);

    if (!this.editOffer.couponCode || !this.editOffer.description || !this.editOffer.discount) {
      if (discount == 0) {
        this.global.showWarning(OFFER_MESSAGES.DISCOUNT_ZERO);
        return;
      } else {
        this.global.showWarning(OFFER_MESSAGES.REQUIRED_ALL);
        return;
      }
    }

    if (isNaN(discount) || discount < OFFER_VALIDATION.MIN_DISCOUNT || discount > OFFER_VALIDATION.MAX_DISCOUNT) {
      this.global.showError(OFFER_MESSAGES.DISCOUNT_RANGE);
      return;
    }

    const request = {
      code: this.editOffer.couponCode,
      codeDescription: this.editOffer.description,
      discountPercent: Number(this.editOffer.discount),
      isActive: this.editOffer.isActive
    };

    this.offerService.update(this.editOffer.id, request).subscribe({
      next: () => {
        this.global.showSuccess(OFFER_MESSAGES.UPDATED);
        this.loadOffers();
        this.closeEditModal();
      }
    });
  }

  closeEditModal() {
    const modal = bootstrap.Modal.getInstance(document.getElementById('editOfferModal'));
    modal?.hide();
  }

  onDelete(offer: Offer) {
    this.deleteOfferData = offer;
    const modal = new bootstrap.Modal(document.getElementById('deleteOfferModal'));
    modal.show();
  }

  confirmDelete() {
    if (!this.deleteOfferData) return;

    this.offerService.delete(this.deleteOfferData.id).subscribe({
      next: () => {
        this.global.showSuccess(OFFER_MESSAGES.DELETED);
        this.loadOffers();
        this.closeDeleteModal();
        this.deleteOfferData = null;
      },
      error: (err) => {
        const message = err?.error?.message || OFFER_MESSAGES.DELETE_FAILED;
        this.global.showError(message);
      }
    });
  }

  closeDeleteModal() {
    const modal = bootstrap.Modal.getInstance(document.getElementById('deleteOfferModal'));
    modal?.hide();
  }
}