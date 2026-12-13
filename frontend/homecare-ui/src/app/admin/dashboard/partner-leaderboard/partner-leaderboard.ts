import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { APP_ROUTES } from '../../../core/constants/app-routes.constants';
import { ButtonPrimaryOutline } from '../../../shared/components/buttons/button-primary-outline/button-primary-outline.component';
import { MedalType } from '../../../core/enums/medal-type.enum';
import { MEDAL_IMAGE } from '../../../core/constants/medal-image.constants';
import { TopPartner } from '../../../models/dashboard.model';

@Component({
  selector: 'app-partner-leaderboard',
  standalone: true,
  imports: [CommonModule, ButtonPrimaryOutline],
  templateUrl: './partner-leaderboard.html',
  styleUrl: './partner-leaderboard.css',
})
export class PartnerLeaderboard {
  readonly partners = input.required<TopPartner[]>();

  readonly isLoading = input<boolean>(false);

  constructor(private readonly router: Router) {}

  navigateToPartners(): void {
    this.router.navigate([
      APP_ROUTES.ADMIN.ROOT,
      APP_ROUTES.ADMIN.USERS.ROOT,
      APP_ROUTES.ADMIN.USERS.PARTNERS,
    ]);
  }

  getMedalSrc(medalType: MedalType | null): string | null {
    if (medalType === null) return null;
    return MEDAL_IMAGE[medalType] ?? null;
  }
}
