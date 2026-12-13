import { Component } from '@angular/core';
import { APP_ROUTES } from '../../../core/constants/app-routes.constants';
import { Router } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css'],
})
export class FooterComponent {
  constructor(private router: Router) {}

  contactUs(): void {
    this.router.navigate([`/${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.CONTACT}`]);
  }

  partnerForm(): void {
    this.router.navigate([`/${APP_ROUTES.PARTNER.ROOT}/${APP_ROUTES.PARTNER.SIGNUP}`]);
  }

  home(): void {
    this.router.navigate([`/${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.HOME}`]);
  }
}
