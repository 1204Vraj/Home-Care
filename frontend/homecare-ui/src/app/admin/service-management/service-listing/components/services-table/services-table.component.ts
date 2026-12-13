import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Service } from '../../../../../models/service-management/service.model';
import { CommonModule } from '@angular/common';
import { GridComponent } from '../../../../../shared/components/grid/grid.component';
import { GridColumn } from '../../../../../shared/components/grid/grid.component';
import { APP_ROUTES } from '../../../../../core/constants/app-routes.constants';
import { Router } from '@angular/router';

@Component({
  selector: 'app-services-table',
  standalone: true,
  imports: [CommonModule, GridComponent],
  templateUrl: './services-table.component.html',
  styleUrl: './services-table.component.css',
})
export class ServicesTable {
  @Input() services: Service[] = [];
  @Input() totalRecords = 0;
  @Input() currentPage = 1;
  @Input() pageSize = 10;
  @Output() edit = new EventEmitter<number>();
  @Output() toggleAvailability = new EventEmitter<Service>();
  @Output() delete = new EventEmitter<Service>();
  @Output() pageChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();

  constructor(private router: Router) {}

  get gridData(): (Service & Record<string, unknown>)[] {
    return this.services as (Service & Record<string, unknown>)[];
  }

  columns: GridColumn[] = [
    { field: 'id', header: 'ID', formatter: (val) => String(val).padStart(3, '0') },
    { field: 'serviceName', header: 'Service Name' },
    { field: 'subCategoryName', header: 'Sub Category' },
    { field: 'price', header: 'Price', type: 'currency' },
    { field: 'commission', header: 'Commission', type: 'percent' },
    { field: 'isActive', header: 'Availability', type: 'toggle' },
    { field: 'actions', header: 'Action', type: 'action' },
  ];

  editService(row: Service) {
    this.edit.emit(row.id);
  }

  deleteService(row: Service) {
    this.delete.emit(row);
  }

  onToggle(row: Service) {
    this.toggleAvailability.emit(row);
  }

  viewDetail(row: Service): void {
    this.router.navigate([APP_ROUTES.ADMIN.ROOT, 'services', row.id]);
  }
}
