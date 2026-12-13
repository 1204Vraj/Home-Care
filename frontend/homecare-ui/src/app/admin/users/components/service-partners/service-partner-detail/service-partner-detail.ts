import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { PartnerDetailData, PartnerDocument, PartnerExperience } from '../../../../../models/partner.models';
import { APP_ROUTES } from '../../../../../core/constants/app-routes.constants';
import { PartnerApiService } from '../../../../../services/partner_api.service';
import { ServicePartnerGridComponent } from '../service-partner-grid/service-partner-grid.component';
import { SERVICE_PARTNER_ADMIN_MESSAGES } from '../../../../../core/constants/app-messages.constants';

@Component({
  selector: 'app-service-partner-detail',
  standalone: true,
  imports: [CommonModule, ServicePartnerGridComponent],
  templateUrl: './service-partner-detail.html',
  styleUrls: ['./service-partner-detail.css']
})
export class ServicePartnerDetailComponent implements OnInit {
  partner: PartnerDetailData | null = null;
  isLoading = true;
  error: string | null = null;

  isApproving = false;
  isRejecting = false;
  actionMessage: { type: 'success' | 'error'; text: string } | null = null;

  currentStatus: string = 'Pending';

  fileSizes: Record<number, string> = {};

  private listState: { page: number; pageSize: number } | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private partnerApi: PartnerApiService
  ) {}

  ngOnInit(): void {
    const state = history.state;
    if (state?.page != null) {
      this.listState = { page: state.page, pageSize: state.pageSize ?? 10 };
    }

    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.loadPartnerDetail(+id);
  }

  loadPartnerDetail(id: number): void {
    this.isLoading = true;
    this.error = null;

    this.partnerApi.getById(id).subscribe({
      next: (response) => {
        if (response.success) {
          this.partner = response.data;
          this.currentStatus = this.partner.status
            ?? (this.partner.isActive ? 'Active' : 'Pending');
          this.resolveFileSizes(this.partner.documents ?? []);
        } else {
          this.error = response.message || SERVICE_PARTNER_ADMIN_MESSAGES.LOAD_FAILED;
        }
        this.isLoading = false;
      },
      error: () => {
        this.error = SERVICE_PARTNER_ADMIN_MESSAGES.FETCH_ERROR;
        this.isLoading = false;
      }
    });
  }

  get showApproveReject(): boolean {
    return this.currentStatus === 'Pending';
  }

  approve(): void {
    if (!this.partner || this.isApproving || this.isRejecting) return;
    this.isApproving = true;
    this.actionMessage = null;

    this.partnerApi.approve(this.partner.id).subscribe({
      next: (response) => {
        this.isApproving = false;
        if (response.success) {
          this.actionMessage = { type: 'success', text: response.message };
          this.currentStatus = 'Active';
          if (this.partner) {
            this.partner.isActive = true;
            this.partner.status   = 'Active';
          }
        } else {
          this.actionMessage = {
            type: 'error',
            text: response.message || SERVICE_PARTNER_ADMIN_MESSAGES.APPROVAL_FAILED
          };
        }
      },
      error: () => {
        this.isApproving = false;
        this.actionMessage = { type: 'error', text: SERVICE_PARTNER_ADMIN_MESSAGES.APPROVAL_ERROR };
      }
    });
  }
  reject(): void {
    if (!this.partner || this.isApproving || this.isRejecting) return;
    this.isRejecting = true;
    this.actionMessage = null;

    this.partnerApi.reject(this.partner.id).subscribe({
      next: (response) => {
        this.isRejecting = false;
        if (response.success) {
          this.actionMessage = { type: 'success', text: response.message };
          this.currentStatus = 'Rejected';
          if (this.partner) {
            this.partner.isActive = false;
            this.partner.status   = 'Rejected';
          }
        } else {
          this.actionMessage = {
            type: 'error',
            text: response.message || SERVICE_PARTNER_ADMIN_MESSAGES.REJECTION_FAILED
          };
        }
      },
      error: () => {
        this.isRejecting = false;
        this.actionMessage = { type: 'error', text: SERVICE_PARTNER_ADMIN_MESSAGES.REJECTION_ERROR };
      }
    });
  }

  goBack(): void {
    this.router.navigate(
      [APP_ROUTES.ADMIN.ROOT, APP_ROUTES.ADMIN.USERS.ROOT, APP_ROUTES.ADMIN.USERS.PARTNERS],
      { state: this.listState ?? {} }
    );
  }

  dismissMessage(): void {
    this.actionMessage = null;
  }

  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'active':   return 'status-active';
      case 'inactive': return 'status-inactive';
      case 'rejected': return 'status-rejected';
      default:         return 'status-pending';
    }
  }

  getProfileImageUrl(): string {
    if (this.partner?.profileImageUrl) {
      return `${this.getFileServerBase()}${this.partner.profileImageUrl}`;
    }
    const name = encodeURIComponent(this.partner?.fullName ?? 'SP');
    return `https://ui-avatars.com/api/?name=${name}&background=e5e7eb&color=374151&size=96&bold=true`;
  }

  onAvatarError(event: Event): void {
    const img  = event.target as HTMLImageElement;
    const name = encodeURIComponent(this.partner?.fullName ?? 'SP');
    img.src    = `https://ui-avatars.com/api/?name=${name}&background=e5e7eb&color=374151&size=96&bold=true`;
  }

  private resolveFileSizes(docs: PartnerDocument[]): void {
    docs.forEach(doc => {
      const url = `${this.getFileServerBase()}${doc.fileUrl}`;
      fetch(url, { method: 'HEAD' })
        .then(res => {
          const bytes = res.headers.get('Content-Length');
          this.fileSizes[doc.id] = bytes
            ? this.formatFileSize(Number(bytes))
            : SERVICE_PARTNER_ADMIN_MESSAGES.FILE_SIZE_UNKNOWN;
        })
        .catch(() => {
          this.fileSizes[doc.id] = SERVICE_PARTNER_ADMIN_MESSAGES.FILE_SIZE_UNKNOWN;
        });
    });
  }

  formatFileSize(bytes: number): string {
    if (!bytes || bytes === 0) return '—';
    if (bytes < 1024)               return `${bytes} B`;
    if (bytes < 1024 * 1024)        return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  }

  getFileSize(doc: PartnerDocument): string {
    return this.fileSizes[doc.id] ?? SERVICE_PARTNER_ADMIN_MESSAGES.FILE_SIZE_LOADING;
  }

  private getDurationMonths(exp: PartnerExperience): number {
    const from = new Date(exp.fromDate);
    const to   = exp.toDate ? new Date(exp.toDate) : new Date();
    return Math.max(1,
      (to.getFullYear() - from.getFullYear()) * 12 +
      (to.getMonth()    - from.getMonth())
    );
  }

  getDurationLabel(exp: PartnerExperience): string {
    const totalMonths = this.getDurationMonths(exp);
    const years  = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    return `${years}.${months.toString().padStart(2, '0')}`;
  }

  getTotalExperience(): string {
    if (!this.partner?.experiences?.length) return '0.00 yrs';
    const totalMonths = this.partner.experiences.reduce(
      (sum, exp) => sum + this.getDurationMonths(exp), 0
    );
    const years  = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    return `${years}.${months.toString().padStart(2, '0')} ${years <= 1 ? 'yr' : 'yrs'}`;
  }

  getExperienceParts(exp: PartnerExperience): { value: string; label: string } {
    const totalMonths = this.getDurationMonths(exp);
    const years  = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    return {
      value: `${years}.${months.toString().padStart(2, '0')}`,
      label: years <= 1 ? 'yr' : 'yrs'
    };
  }

  downloadDocument(doc: PartnerDocument): void {
    const url = `${this.getFileServerBase()}${doc.fileUrl}`;
    fetch(url)
      .then(res => { if (!res.ok) throw new Error(); return res.blob(); })
      .then(blob => {
        const objectUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objectUrl; a.download = doc.fileName;
        document.body.appendChild(a); a.click();
        document.body.removeChild(a); URL.revokeObjectURL(objectUrl);
      })
      .catch(() => {
        this.actionMessage = {
          type: 'error',
          text: SERVICE_PARTNER_ADMIN_MESSAGES.DOWNLOAD_FAILED(doc.fileName)
        };
      });
  }

  getFileExt(fileName: string): string {
    return fileName.split('.').pop()?.toUpperCase() ?? 'FILE';
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  }

  private getFileServerBase(): string {
    return window.location.hostname === 'localhost'
      ? 'http://localhost:5081'
      : window.location.origin;
  }
}