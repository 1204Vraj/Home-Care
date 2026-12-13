import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CategoriesModalComponent } from '../../../../master-data/components/categories-modal/categories-modal.component';

@Component({
  selector: 'app-category-management',
  standalone: true,
  imports: [CommonModule, CategoriesModalComponent],
  template: `
    <app-categories-modal
      [isOpen]="isOpen"
      [serviceTypeName]="serviceTypeName"
      [serviceTypeId]="serviceTypeId"
      (close)="onClose()"
      (saved)="onSaved($event)"
    />
  `,
})
export class CategoryManagementComponent {
  private hasSavedChanges = false;
  private categoryChanged = false;
  private categoryAction: 'add' | 'delete' | null = null;

  @Input() isOpen = false;
  @Input() serviceTypeName = '';
  @Input() serviceTypeId: number | null = null;
  @Input() type: 'category' | 'subcategory' = 'category';

  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<{
    categoryChanged: boolean;
    action: 'add' | 'delete' | null;
  }>();

  onSaved(event: { type: 'category' | 'subcategory'; action: 'add' | 'delete' }): void {
    this.hasSavedChanges = true;
    if (event.type === 'category') {
      this.categoryChanged = true;
      this.categoryAction = event.action;
    }
    this.saved.emit({
      categoryChanged: this.categoryChanged,
      action: this.categoryAction,
    });
  }

  onClose(): void {
    this.hasSavedChanges = false;
    this.categoryChanged = false;
    this.categoryAction = null;
    this.close.emit();
  }
}
