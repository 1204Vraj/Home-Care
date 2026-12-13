import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PrimaryButton } from '../../../../shared/components/buttons/primary-button/primary-button.component';
import { SecondaryButton } from '../../../../shared/components/buttons/secondary-button/secondary-button.component';
import { CategoryService } from '../../../../services/category.service';
import { Category, SubCategory } from '../../../../models/category.model';
import { InputsComponent } from '../../../../shared/components/inputs/inputs.components';
import { GlobalService } from '../../../../core/services/global.service';
import { CATEGORY_MESSAGES } from '../../../../core/constants/app-messages.constants';

@Component({
  selector: 'app-categories-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, PrimaryButton, SecondaryButton, InputsComponent],
  templateUrl: './categories-modal.component.html',
  styleUrl: './categories-modal.component.css',
})
export class CategoriesModalComponent implements OnChanges {
  @Input() isOpen = false;
  @Input() serviceTypeName = '';
  @Input() serviceTypeId: number | null = null;
  @Output() close = new EventEmitter<void>();
  
  @Output() saved = new EventEmitter<{
    type: 'category' | 'subcategory';
    action: 'add' | 'delete';
  }>();

  categories: Category[] = [];
  subCategories: SubCategory[] = [];
  selectedCategoryId: number | null = null;

  showAddCategoryPopup = false;
  newCategoryName = '';
  categoryNameError = '';

  showAddSubCategoryPopup = false;
  newSubCategoryName = '';
  subCategoryNameError = '';

  showDeleteConfirm = false;
  deleteTarget: { type: 'category' | 'subcategory'; id: number; name: string } | null = null;
  isDeleting = false;

  isSavingCategory = false;
  isSavingSubCategory = false;

  readonly MAX_NAME_LENGTH = 100;

  constructor(
    private categoryService: CategoryService,
    private globalService: GlobalService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen'] && this.isOpen && this.serviceTypeId) {
      this.loadCategories();
    }
    if (changes['isOpen'] && !this.isOpen) {
      this.resetAll();
    }
  }

  loadCategories(): void {
    this.categoryService.getByServiceType(this.serviceTypeId!, 1, 100).subscribe({
      next: (res) => {
        this.categories = res.data.items ?? [];
        this.subCategories = [];
        this.selectedCategoryId = this.categories[0]?.id ?? null;
        if (this.selectedCategoryId) {
          this.loadSubCategories(this.selectedCategoryId);
        }
      },
      error: () => {
        this.categories = [];
        this.globalService.showError(CATEGORY_MESSAGES.LOAD_FAILED);
      }
    });
  }

  loadSubCategories(categoryId: number): void {
    this.categoryService.getSubCategoriesByCategory(categoryId, 1, 100).subscribe({
      next: (res) => {
        const others = this.subCategories.filter(s => s.categoryId !== categoryId);
        this.subCategories = [...others, ...(res.data.items ?? [])];
      },
      error: () => {
        this.globalService.showError(CATEGORY_MESSAGES.SUBCATEGORY_LOAD_FAILED);
      }
    });
  }

  selectCategory(category: Category): void {
    this.selectedCategoryId = category.id;
    this.loadSubCategories(category.id);
  }

  get selectedSubCategories(): SubCategory[] {
    return this.subCategories.filter(s => s.categoryId === this.selectedCategoryId);
  }

  openAddCategoryPopup(): void {
    this.newCategoryName = '';
    this.categoryNameError = '';
    this.showAddCategoryPopup = true;
  }

  closeAddCategoryPopup(): void {
    this.showAddCategoryPopup = false;
    this.newCategoryName = '';
    this.categoryNameError = '';
  }

  validateCategoryName(): boolean {
    const name = this.newCategoryName.trim();
    if (!name) {
      this.categoryNameError = CATEGORY_MESSAGES.REQUIRED('Category');
      return false;
    }
    if (name.length > this.MAX_NAME_LENGTH) {
      this.categoryNameError = CATEGORY_MESSAGES.MAX_LENGTH('Category', this.MAX_NAME_LENGTH);
      return false;
    }
    const isDuplicate = this.categories.some(
      c => c.name.toLowerCase() === name.toLowerCase()
    );
    if (isDuplicate) {
      this.categoryNameError = CATEGORY_MESSAGES.DUPLICATE('Category');
      this.globalService.showError(this.categoryNameError); 
      return false;
    }
    this.categoryNameError = '';
    return true;
  }

  saveCategory(): void {
    if (!this.validateCategoryName()) return;
    this.isSavingCategory = true;

    this.categoryService.create({
      serviceTypeId: this.serviceTypeId!,
      name: this.newCategoryName.trim(),
    }).subscribe({
      next: () => {
        this.globalService.showSuccess('Category added successfully.');
        this.loadCategories();
        this.isSavingCategory = false;
        this.closeAddCategoryPopup();
        this.saved.emit({
          type: 'category',
          action: 'add'
        });
      },
      error: (err) => {
        this.categoryNameError = err?.error?.message ?? 'Failed to add category.';
        this.globalService.showError(this.categoryNameError);
        this.isSavingCategory = false;
      },
    });
  }

  openAddSubCategoryPopup(): void {
    this.newSubCategoryName = '';
    this.subCategoryNameError = '';
    this.showAddSubCategoryPopup = true;
  }

  closeAddSubCategoryPopup(): void {
    this.showAddSubCategoryPopup = false;
    this.newSubCategoryName = '';
    this.subCategoryNameError = '';
  }

  validateSubCategoryName(): boolean {
    const name = this.newSubCategoryName.trim();
    if (!name) {
      this.subCategoryNameError = CATEGORY_MESSAGES.REQUIRED('Sub Category');
      return false;
    }
    if (name.length > this.MAX_NAME_LENGTH) {
      this.subCategoryNameError = CATEGORY_MESSAGES.MAX_LENGTH('Sub Category', this.MAX_NAME_LENGTH);
      return false;
    }
    const isDuplicate = this.selectedSubCategories.some(
      s => s.name.toLowerCase() === name.toLowerCase()
    );
    if (isDuplicate) {
      this.subCategoryNameError = CATEGORY_MESSAGES.DUPLICATE('Sub Category');
      this.globalService.showError(this.subCategoryNameError); 
      return false;
    }
    this.subCategoryNameError = '';
    return true;
  }

  saveSubCategory(): void {
    if (!this.validateSubCategoryName()) return;
    this.isSavingSubCategory = true;

    this.categoryService.createSubCategory({
      categoryId: this.selectedCategoryId!,
      name: this.newSubCategoryName.trim(),
    }).subscribe({
      next: () => {
        this.globalService.showSuccess(CATEGORY_MESSAGES.CREATED('Sub Category'));
        this.loadSubCategories(this.selectedCategoryId!);
        this.isSavingSubCategory = false;
        this.closeAddSubCategoryPopup();
        this.saved.emit({
          type: 'subcategory',
          action: 'add'
        });
      },
      error: (err) => {
        this.categoryNameError = err?.error?.message || CATEGORY_MESSAGES.CREATE_FAILED('Sub Category');
        this.globalService.showError(this.categoryNameError);
      }
    });
  }

  openDeleteConfirm(type: 'category' | 'subcategory', id: number, name: string): void {
    this.deleteTarget = { type, id, name };
    this.showDeleteConfirm = true;
  }

  cancelDelete(): void {
    this.showDeleteConfirm = false;
    this.deleteTarget = null;
  }

  confirmDelete(): void {
    if (!this.deleteTarget) return;
    this.isDeleting = true;

    const delete$ = this.deleteTarget.type === 'category'
      ? this.categoryService.delete(this.deleteTarget.id)
      : this.categoryService.deleteSubCategory(this.deleteTarget.id);

    const targetId = this.deleteTarget.id;
    const targetType = this.deleteTarget.type;

    delete$.subscribe({
      next: () => {
        if (targetType === 'category') {
          this.categories = this.categories.filter(c => c.id !== targetId);
          this.subCategories = this.subCategories.filter(s => s.categoryId !== targetId);
          if (this.selectedCategoryId === targetId) {
            this.selectedCategoryId = this.categories[0]?.id ?? null;
            if (this.selectedCategoryId) {
              this.loadSubCategories(this.selectedCategoryId);
            }
          }
          this.globalService.showSuccess(CATEGORY_MESSAGES.DELETED('Category'));
        } else {
          this.subCategories = this.subCategories.filter(s => s.id !== targetId);
          this.globalService.showSuccess(CATEGORY_MESSAGES.DELETED('Sub Category'));
        }
        this.saved.emit({
          type: targetType,
          action: 'delete'
        });
        this.isDeleting = false;
        this.cancelDelete();
      },
      error: (err) => {
        const msg = err?.error?.message || CATEGORY_MESSAGES.DELETE_FAILED; 
        this.globalService.showError(msg);
        this.isDeleting = false;
        this.cancelDelete();
      },
    });
  }

  onClose(): void {
    this.close.emit();
  }

  private resetAll(): void {
    this.categories = [];
    this.subCategories = [];
    this.selectedCategoryId = null;
    this.showAddCategoryPopup = false;
    this.showAddSubCategoryPopup = false;
    this.showDeleteConfirm = false;
    this.deleteTarget = null;
    this.newCategoryName = '';
    this.newSubCategoryName = '';
    this.categoryNameError = '';
    this.subCategoryNameError = '';
  }
}