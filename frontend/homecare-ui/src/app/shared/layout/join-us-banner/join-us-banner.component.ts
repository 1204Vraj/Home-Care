import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { APP_ROUTES } from '../../../core/constants/app-routes.constants';


@Component({
  selector: 'app-join-us-banner',
  standalone: true,
  templateUrl: './join-us-banner.component.html',
  styleUrls: ['./join-us-banner.component.css']
})
export class JoinUsBannerComponent {

  constructor(private router: Router) {}
  
  onJoinNow(): void {
    this.router.navigate([
      APP_ROUTES.PARTNER.ROOT,
      APP_ROUTES.PARTNER.SIGNUP
    ]);
  }
}