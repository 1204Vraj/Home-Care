import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { APP_ROUTES } from '../constants/app-routes.constants';
import { CustomerAuthService } from '../../services/customer-auth.service';

@Injectable({
  providedIn: 'root',
})
export class GlobalService {
  constructor(
    private router: Router,
    private toastr: ToastrService,
    private customerAuthService: CustomerAuthService,
  ) {}

  showSuccess(message: string, title: string = 'Success') {
    this.toastr.success(message, title);
  }

  showError(message: string, title: string = 'Error') {
    this.toastr.error(message, title);
  }

  showWarning(message: string, title: string = 'Warning') {
    this.toastr.warning(message, title);
  }

  showInfo(message: string, title: string = 'Info') {
    this.toastr.info(message, title);
  }

  logout() {
    this.router.navigate([APP_ROUTES.AUTH.LOGIN]);
  }

  customerLogout() {
    this.customerAuthService.clearSession();
    this.router.navigate([`/${APP_ROUTES.CUSTOMER_AUTH.ROOT}/${APP_ROUTES.CUSTOMER_AUTH.SIGN_IN}`]);
  }
}