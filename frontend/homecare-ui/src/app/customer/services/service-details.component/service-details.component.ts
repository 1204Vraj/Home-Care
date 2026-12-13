import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ServiceService } from '../../../services/service.service';
import { ServiceModel } from '../../../models/all_service/service.model';
import { APP_ROUTES } from '../../../core/constants/app-routes.constants';
import { PrimaryButton } from '../../../shared/components/buttons/primary-button/primary-button.component';
import { SecondaryButton } from '../../../shared/components/buttons/secondary-button/secondary-button.component';
import { SERVICE_MESSAGES } from '../../../core/constants/app-messages.constants';

@Component({
  selector: 'app-service-details',
  standalone: true,
  imports: [CommonModule, RouterModule, PrimaryButton, SecondaryButton],
  templateUrl: './service-details.component.html',
  styleUrls: ['./service-details.component.css'],
})
export class ServiceDetailsComponent implements OnInit {
  service: ServiceModel | null = null;
  relatedServices: ServiceModel[] = [];
  loading: boolean = true;
  error: string | null = null;
  selectedImageIndex: number = 0;
  showAllRelated: boolean = false;
  subCategoryName: string = 'Related';

  get validImages() {
    return (this.service?.serviceImages ?? []).filter(
      (img) => img.imageUrl && img.imageUrl.trim() !== ''
    );
  }

  get selectedImage() {
    if (!this.validImages.length) return null;
    return this.validImages[this.selectedImageIndex];
  }

  get displayedRelatedServices(): ServiceModel[] {
    return this.showAllRelated ? this.relatedServices : this.relatedServices.slice(0, 4);
  }

  get relatedSidebarTitle(): string {
    return `Other ${this.subCategoryName} Services`;
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private serviceApi: ServiceService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (id) {
        this.loadService(id);
      }
    });
  }

  private loadService(id: number): void {
    this.loading = true;
    this.error = null;

    this.serviceApi.getServiceDetails(id).subscribe({
      next: (data: ServiceModel) => {
        data.serviceImages = data.serviceImages ?? [];
        data.serviceIncludes = data.serviceIncludes ?? [];
        data.serviceExcludes = data.serviceExcludes ?? [];
        this.service = data;
        this.selectedImageIndex = 0;
        this.loading = false;

        this.subCategoryName =
          (data as any).serviceSubCategoryName || (data as any).subCategoryName || 'Related';

        this.loadRelated(data.serviceSubCategoryId, data.id);
      },
      error: () => {
        this.error = SERVICE_MESSAGES.DETAILS_LOAD_FAILED;
        this.loading = false;
      },
    });
  }

  private loadRelated(subCategoryId: number, currentId: number): void {
    this.serviceApi.getRelatedServices(subCategoryId).subscribe({
      next: (data: ServiceModel[]) => {
        const others = data.filter((s) => s.id !== currentId);

        if (others.length === 0) {
          this.relatedServices = [];
          return;
        }

        const detailRequests = others.map((s) =>
          this.serviceApi.getServiceDetails(s.id).pipe(
            map((detail: ServiceModel) => ({
              ...s,
              serviceImages: (detail.serviceImages ?? []).filter(
                (img) => img.imageUrl && img.imageUrl.trim() !== ''
              ),
            })),
            catchError(() => of({ ...s, serviceImages: [] }))
          )
        );

        forkJoin(detailRequests).subscribe({
          next: (enriched) => {
            this.relatedServices = enriched;
          },
          error: () => {
            this.relatedServices = others.map((s) => ({ ...s, serviceImages: [] }));
          },
        });
      },
      error: () => {
        this.relatedServices = [];
        this.error = SERVICE_MESSAGES.RELATED_LOAD_FAILED;
      },
    });
  }

  getRelatedImage(svc: ServiceModel): string {
    const images = (svc.serviceImages ?? []) as any[];
    const found = images.find((i: any) => i?.imageUrl && i.imageUrl.trim() !== '');
    return found ? found.imageUrl : 'assets/images/default.png';
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/images/default.png';
    img.onerror = null;
  }

  toggleRelated(): void {
    this.showAllRelated = !this.showAllRelated;
  }

  selectImage(index: number): void {
    this.selectedImageIndex = index;
  }

  goBack(): void {
    this.router.navigate(['..'], { relativeTo: this.route });
  }

  navigateToService(id: number): void {
    this.router.navigate([APP_ROUTES.CUSTOMER.ROOT, APP_ROUTES.CUSTOMER.SERVICE_DETAILS, id]);
  }

  addToCart(serviceId: number): void {
    this.router.navigate([APP_ROUTES.CUSTOMER.ROOT, APP_ROUTES.CUSTOMER.CHECKOUT, serviceId]);
  }
}
