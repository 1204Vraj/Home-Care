import { Observable } from 'rxjs';
import { ApiResponse, PagedResult } from '../../models/service_types.model';

export class PagedDataSource<T> {
  items: T[] = [];
  totalCount = 0;
  isLoading = false;
  isLastPage = false;
  errorMessage = '';

  onItemsLoaded?: (incoming: T[]) => void;

  private currentPage = 1;

  constructor(
    private readonly pageSize: number,
    private readonly fetchFn: (
      pageNumber: number,
      pageSize: number
    ) => Observable<ApiResponse<PagedResult<T>>>
  ) {}

  loadMore(): void {
    if (this.isLoading || this.isLastPage) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.fetchFn(this.currentPage, this.pageSize).subscribe({
      next: (res) => {
        const incoming: T[] = res.data.items ?? [];
        this.totalCount = res.data.totalCount;

        if (this.onItemsLoaded) {
          this.onItemsLoaded(incoming);
        } else {
          this.items = [...this.items, ...incoming];
        }

        const loadedCount = this.currentPage * this.pageSize;
        this.isLastPage = loadedCount >= this.totalCount;
        this.currentPage++;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load data.';
        this.isLoading = false;
      },
    });
  }

  reset(): void {
    this.items = [];
    this.totalCount = 0;
    this.currentPage = 1;
    this.isLoading = false;
    this.isLastPage = false;
    this.errorMessage = '';
  }

  reload(): void {
    this.reset();
    this.loadMore();
  }
}