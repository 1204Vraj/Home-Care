import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  NgZone,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ServiceManagementApiService } from '../../../services/service-management-api.service';
import { Category } from '../../../models/service-management/category.model';
import { SubCategory } from '../../../models/service-management/subcategory.model';

const CAT_PAGE_SIZE = 4;
const SUB_PAGE_SIZE = 3;

@Component({
  selector: 'app-left-nav',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './left-nav.component.html',
  styleUrls: ['./left-nav.component.css'],
})
export class LeftNavComponent implements OnChanges, AfterViewInit, OnDestroy {
  @Input() serviceTypeId!: number;
  @Input() clearSelection = false;
  @Output() subCategorySelected = new EventEmitter<SubCategory>();

  private allCategories: Category[] = [];
  private allSubCategoriesMap: Record<number, SubCategory[]> = {};

  visibleCategories: Category[] = [];
  visibleSubsMap: Record<number, SubCategory[]> = {};

  private catPage = 0;
  hasMoreCategories = false;
  private subPageMap: Record<number, number> = {};
  hasMoreSubsMap: Record<number, boolean> = {};

  expandedCategoryId: number | null = null;
  loadingSubsFor: number | null = null;
  selectedSubCategoryId: number | null = null;
  isCategoriesLoading = true;

  @ViewChild('navRef') navRef!: ElementRef<HTMLElement>;
  private scrollListener!: () => void;

  constructor(private api: ServiceManagementApiService, private ngZone: NgZone) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['clearSelection'] && this.clearSelection) {
      this.selectedSubCategoryId = null;
    }
    if (changes['serviceTypeId'] && this.serviceTypeId) {
      this.resetState();
      this.loadCategories();
    }
  }

  ngAfterViewInit(): void {
    this.attachNavScrollListener();
  }

  ngOnDestroy(): void {
    this.detachNavScrollListener();
  }

  loadCategories(): void {
    this.isCategoriesLoading = true;
    this.api.getCategories(this.serviceTypeId).subscribe({
      next: (res) => {
        this.allCategories = this.toArray<Category>(res.data);
        this.isCategoriesLoading = false;
        this.catPage = 0;
        this.visibleCategories = [];
        this.loadNextCategoryChunk();
      },
      error: () => {
        this.allCategories = [];
        this.isCategoriesLoading = false;
      },
    });
  }

  loadNextCategoryChunk(): void {
    const start = this.catPage * CAT_PAGE_SIZE;
    const chunk = this.allCategories.slice(start, start + CAT_PAGE_SIZE);
    this.visibleCategories = [...this.visibleCategories, ...chunk];
    this.catPage++;
    this.hasMoreCategories = this.visibleCategories.length < this.allCategories.length;

    if (this.catPage === 1 && chunk.length > 0) {
      this.expandCategory(chunk[0]);
    }
  }

  expandCategory(cat: Category): void {
    if (this.expandedCategoryId === cat.id) {
      this.expandedCategoryId = null;
      return;
    }

    this.expandedCategoryId = cat.id;

    if (this.allSubCategoriesMap[cat.id]) {
      if ((this.visibleSubsMap[cat.id] ?? []).length === 0) {
        this.initSubChunk(cat.id);
      }
      return;
    }

    this.loadingSubsFor = cat.id;
    this.api.getSubCategories(cat.id).subscribe({
      next: (res) => {
        this.allSubCategoriesMap[cat.id] = this.toArray<SubCategory>(res.data);
        this.loadingSubsFor = null;
        this.initSubChunk(cat.id);
      },
      error: () => {
        this.allSubCategoriesMap[cat.id] = [];
        this.loadingSubsFor = null;
      },
    });
  }

  private initSubChunk(catId: number): void {
    this.subPageMap[catId] = 0;
    this.visibleSubsMap[catId] = [];
    this.loadNextSubChunk(catId);

    const first = this.allSubCategoriesMap[catId]?.[0];
    if (first) this.selectSubCategory(first);
  }

  loadNextSubChunk(catId: number): void {
    const page = this.subPageMap[catId] ?? 0;
    const start = page * SUB_PAGE_SIZE;
    const all = this.allSubCategoriesMap[catId] ?? [];
    const chunk = all.slice(start, start + SUB_PAGE_SIZE);

    this.visibleSubsMap = {
      ...this.visibleSubsMap,
      [catId]: [...(this.visibleSubsMap[catId] ?? []), ...chunk],
    };
    this.subPageMap[catId] = page + 1;
    this.hasMoreSubsMap = {
      ...this.hasMoreSubsMap,
      [catId]: (this.visibleSubsMap[catId]?.length ?? 0) < all.length,
    };
  }

  private attachNavScrollListener(): void {
    if (!this.navRef?.nativeElement) return;
    this.ngZone.runOutsideAngular(() => {
      this.scrollListener = () => {
        const el = this.navRef.nativeElement;
        const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 80;
        if (nearBottom && this.hasMoreCategories) {
          this.ngZone.run(() => this.loadNextCategoryChunk());
        }
      };
      this.navRef.nativeElement.addEventListener('scroll', this.scrollListener, { passive: true });
    });
  }

  private detachNavScrollListener(): void {
    if (this.navRef?.nativeElement && this.scrollListener) {
      this.navRef.nativeElement.removeEventListener('scroll', this.scrollListener);
    }
  }

  selectSubCategory(sub: SubCategory): void {
    this.selectedSubCategoryId = sub.id;
    this.subCategorySelected.emit(sub);
  }

  isExpanded(catId: number): boolean {
    return this.expandedCategoryId === catId;
  }

  getSubsFor(catId: number): SubCategory[] {
    return this.visibleSubsMap[catId] ?? [];
  }

  hasMoreSubs(catId: number): boolean {
    return this.hasMoreSubsMap[catId] ?? false;
  }

  private toArray<T>(data: unknown): T[] {
    if (!data) return [];
    if (Array.isArray(data)) return data as T[];
    if (
      typeof data === 'object' &&
      'items' in data &&
      Array.isArray((data as Record<string, unknown>)['items'])
    ) {
      return (data as Record<string, unknown>)['items'] as T[];
    }
    return [];
  }

  private resetState(): void {
    this.allCategories = [];
    this.allSubCategoriesMap = {};
    this.visibleCategories = [];
    this.visibleSubsMap = {};
    this.catPage = 0;
    this.subPageMap = {};
    this.hasMoreCategories = false;
    this.hasMoreSubsMap = {};
    this.expandedCategoryId = null;
    this.loadingSubsFor = null;
    this.selectedSubCategoryId = null;
  }
}
