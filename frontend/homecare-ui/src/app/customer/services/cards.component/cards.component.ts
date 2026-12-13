import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { APP_ROUTES } from '../../../core/constants/app-routes.constants';
import { ButtonPrimaryOutline } from '../../../shared/components/buttons/button-primary-outline/button-primary-outline.component';
import { ServiceModel, ServiceImage } from '../../../models/all_service/service.model';
import { environment } from '../../../../environments/environment';

const staticBase = environment.apiUrl.replace(/\/api\/?$/, '');

@Component({
  selector: 'app-cards',
  standalone: true,
  imports: [CommonModule, ButtonPrimaryOutline],
  templateUrl: './cards.component.html',
  styleUrls: ['./cards.component.css'],
})
export class CardsComponent {
  @Input() service!: ServiceModel;

  get primaryImage(): string | null {
    const images: ServiceImage[] = this.service?.serviceImages ?? [];

    if (images.length === 0) return null;

    const url = images[0]?.imageUrl?.trim();

    if (!url) return null;

    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }

    const cleanPath = url.startsWith('/') ? url.slice(1) : url;
    return `${staticBase}/${cleanPath}`;
  }

  readonly fallbackImg = "./assets/images/default.png";

  constructor(private router: Router) {}

  onImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.onerror = null;
    img.src = this.fallbackImg;
  }

  onViewDetails(): void {
    this.router.navigate([
      APP_ROUTES.CUSTOMER.ROOT,
      APP_ROUTES.CUSTOMER.SERVICE_DETAILS,
      this.service.id,
    ]);
  }

  onAdd(serviceId: number): void {
    this.router.navigate([APP_ROUTES.CUSTOMER.ROOT, APP_ROUTES.CUSTOMER.CHECKOUT, serviceId]);
  }
}
