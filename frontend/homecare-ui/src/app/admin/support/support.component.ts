import { Component, OnInit } from '@angular/core';
import { GridComponent, GridColumn } from '../../shared/components/grid/grid.component';
import { FilterComponent } from '../../shared/components/filter/filter.component';
import { GRID_FIELDS } from '../../shared/constants/grid-fields.constants';
import { ContactService } from '../../services/contact.service';
import { FilterFieldType } from '../../shared/constants/filter-field-type.enum';
import { ContactUsListItem } from '../../models/contact-us.model';
import { SupportRequest } from '../../models/support-request.model';
import { ApiResponse } from '../../core/models/api-response.model';
import { PagedResult } from '../../models/shared/paged-result.model';

@Component({
  selector: 'app-support',
  standalone: true,
  imports: [GridComponent, FilterComponent],
  templateUrl: './support.component.html',
  styleUrls: ['./support.component.css'],
})
export class SupportComponent implements OnInit {
  constructor(private contactService: ContactService) {}

  columns: GridColumn[] = [
    {
      header: 'Ticket ID',
      field: 'id',
      sortable: true,
      formatter: (val) => String(val).padStart(3, '0'),
    },
    { header: 'User Name', field: 'firstName', sortable: true },
    { header: 'Email', field: 'email', sortable: true },
    { header: 'Mobile', field: 'phone', sortable: false },
    { header: 'Description', field: 'message', sortable: false, type: 'truncate' },
    { header: 'Submission Date', field: 'createdAt', sortable: true, type: 'date' },
  ];

  filterFields = [
    { label: 'User Name', field: 'name', type: FilterFieldType.Text },
    { label: 'Submission Date', field: 'createdAt', type: FilterFieldType.Date },
  ];

  tickets: Record<string, unknown>[] = [];
  totalRecords = 0;

  page = 1;
  pageSize = parseInt(localStorage.getItem('support_pageSize') ?? '10', 10);

  sortColumn = '';
  sortDirection = 'asc';

  filters: Record<string, string | null> = {};

  isLoading: boolean = true;

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;
    const params: SupportRequest = {
      pageNumber: this.page,
      pageSize: this.pageSize,
      sortBy: this.sortColumn,
      sortDirection: this.sortDirection,
    };

    if (this.filters['name']) {
      params.userName = this.filters['name'];
    }

    if (this.filters['createdAt']) {
      const date = new Date(this.filters['createdAt']);
      const formatted =
        date.getFullYear() +
        '-' +
        String(date.getMonth() + 1).padStart(2, '0') +
        '-' +
        String(date.getDate()).padStart(2, '0');

      params.submissionDate = formatted;
    }

    this.contactService
      .getPagedContacts(params)
      .subscribe((res: ApiResponse<PagedResult<ContactUsListItem>>) => {
        const pageData = res.data;

        if (!pageData) {
          this.isLoading = false;
          return;
        }

        this.tickets = pageData.items as unknown as Record<string, unknown>[];
        this.totalRecords = pageData.totalCount;
        this.isLoading = false;
      });
  }

  onPageChange(page: number): void {
    this.page = page;
    this.loadData();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.page = 1;
    localStorage.setItem('support_pageSize', String(size));
    this.loadData();
  }

  onSortChange(sort: { column: string; direction: string }): void {
    console.log(sort);
    this.sortDirection = sort.direction;
    this.sortColumn = sort.column;
    this.loadData();
  }

  applyFilter(filterData: Record<string, string | null>): void {
    this.filters = filterData;
    this.page = 1;
    this.loadData();
  }
}
