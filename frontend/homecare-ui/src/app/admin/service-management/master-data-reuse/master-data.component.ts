import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ServiceType } from '../../../models/service-management/service-type.model';
import { AddServiceTypeComponent } from './components/add-service-type/add-service-type.component';
import { CategoryManagementComponent } from './components/category-management/category-management.component';

@Component({
  selector: 'app-service-master-data',
  standalone: true,
  imports: [CommonModule, AddServiceTypeComponent, CategoryManagementComponent],
  templateUrl: './master-data.component.html',
  styleUrl: './master-data.component.css',
})
export class ServiceMasterDataComponent {
  @Input() isAddModalOpen = false;
  @Input() isManageModalOpen = false;
  @Input() managingServiceType: ServiceType | null = null;
  @Input() serviceTypes: ServiceType[] = [];
  @Input() currentType: 'category' | 'subcategory' = 'category';

  @Output() addModalClosed = new EventEmitter<void>();
  @Output() manageModalClosed = new EventEmitter<void>();
  @Output() serviceTypeSaved = new EventEmitter<void>();
  @Output() categorySaved = new EventEmitter<{
    categoryChanged: boolean;
    action: 'add' | 'delete' | null;
  }>();

  get serviceTypeNames(): string[] {
    return this.serviceTypes.map((t) => t.name);
  }

  onAddModalClosed(): void {
    this.addModalClosed.emit();
  }

  onServiceTypeSaved(): void {
    this.serviceTypeSaved.emit();
    this.addModalClosed.emit();
  }

  onManageModalClosed(): void {
    this.manageModalClosed.emit();
  }

  onCategorySaved(event: { categoryChanged: boolean; action: 'add' | 'delete' | null }): void {
    this.categorySaved.emit(event);
  }
}
