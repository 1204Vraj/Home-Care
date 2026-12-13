import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { APP_ROUTES } from '../../../core/constants/app-routes.constants';
import { ServiceType } from '../../../models/service_types.model';
import { ServiceTypeService } from '../../../services/service_types.service';
import { PagedDataSource } from '../../../shared/utils/paged-data-source';
import { InfiniteScrollDirective } from '../../../shared/directives/infinite-scroll.directive';
import { forkJoin } from 'rxjs';
import { BookingApiService } from '../../../services/booking-api.service';

export interface ServiceCard extends ServiceType {
  bookings: number;
}

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [CommonModule, InfiniteScrollDirective],
  templateUrl: './service-type-grid.component.html',
  styleUrl: './service-type-grid.component.css',
})
export class ServiceTypeGridComponent implements OnInit {
  ds!: PagedDataSource<ServiceType>;
  serviceCards: ServiceCard[] = [];

  constructor(
    private serviceTypeService: ServiceTypeService,
    private bookingApiService: BookingApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.ds = new PagedDataSource<ServiceType>(
      8,
      (page, size) => this.serviceTypeService.getAll(page, size)
    );

    this.ds.onItemsLoaded = (incoming: ServiceType[]) => {
      const countRequests = incoming.map((t) =>
        this.bookingApiService.getBookingCountByServiceType(t.id)
      );
      forkJoin(countRequests).subscribe((counts) => {
        const mapped: ServiceCard[] = incoming.map((t, i) => ({
          ...t,
          bookings: counts[i],
        }));
        this.serviceCards = [...this.serviceCards, ...mapped];
      });
    };

    this.ds.loadMore();
  }

  formatBookings(count: number): string {
    if (count >= 1000) {
      return `${Math.floor(count / 1000)}k+`;
    }
    return `${count}`;
  }

  navigateToServiceTypeMain(service: ServiceCard): void {
    this.router.navigate([
      APP_ROUTES.CUSTOMER.ROOT,
      APP_ROUTES.CUSTOMER.SERVICE_TYPE_MAIN,
      service.id,
    ]);
  }

  onImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/icons/service_tab_default_icon.svg';
    img.onerror = null;
  }
}