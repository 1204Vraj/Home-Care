import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  OnDestroy,
  HostListener,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ServiceManagementApiService } from '../../../services/service-management-api.service';

const STATIC_BADGES = [
  { label: 'Verified Professionals' },
  { label: 'Quality Service' },
];

@Component({
  selector: 'app-service-type-header',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './service-type-header.component.html',
  styleUrls: ['./service-type-header.component.css'],
})
export class ServiceTypeHeaderComponent implements OnChanges, OnDestroy {
  @Input() serviceTypeId!: number;
  @Output() searchQuery = new EventEmitter<string>();

  serviceTypeName = '';
  searchValue = '';
  private lastSearchedValue = '';
  badges = STATIC_BADGES;
  totalServiceCount = 0;

  isMobile = window.innerWidth <= 425;



  private destroy$ = new Subject<void>();

  @HostListener('window:resize')
  onResize() {
    this.isMobile = window.innerWidth <= 425;
  }

  constructor(private api: ServiceManagementApiService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['serviceTypeId'] && this.serviceTypeId) {
      this.searchValue = '';
      this.totalServiceCount = 0;
      this.serviceTypeName = '';
      this.loadServiceTypeName();
      this.loadTotalServiceCount();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadServiceTypeName(): void {
    this.api
      .getServiceTypeById(this.serviceTypeId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => (this.serviceTypeName = res.data?.name ?? ''),
        error: () => (this.serviceTypeName = ''),
      });
  }

  private loadTotalServiceCount(): void {
    this.api
      .getTotalServiceCountByServiceType(this.serviceTypeId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (count) => (this.totalServiceCount = count),
        error: () => (this.totalServiceCount = 0),
      });
  }

  onSearch(): void {
    const value = this.searchValue.trim();

    if (!value) return;
    if (value === this.lastSearchedValue) return;
    
    this.lastSearchedValue = value;
    this.searchQuery.emit(value);
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter') this.onSearch();
  }
}