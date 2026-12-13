import { AfterViewInit, Component, OnInit, OnDestroy, HostListener, ElementRef } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterModule, Router } from '@angular/router';
import { NgIf } from '@angular/common';
import { Subscription } from 'rxjs';
import { PrimaryButton } from '../../components/buttons/primary-button/primary-button.component';
import { ButtonPrimaryOutline } from '../../components/buttons/button-primary-outline/button-primary-outline.component';
import Collapse from 'bootstrap/js/dist/collapse';
import { CustomerAuthService } from '../../../services/customer-auth.service';
import { GlobalService } from '../../../core/services/global.service';
import { HEADER_MESSAGES } from '../../../core/constants/app-messages.constants';
import { APP_ROUTES } from '../../../core/constants/app-routes.constants';
import { SecondaryButton } from '../../components/buttons/secondary-button/secondary-button.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [PrimaryButton, ButtonPrimaryOutline, SecondaryButton, RouterLink, RouterModule, RouterLinkActive, NgIf],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent implements AfterViewInit, OnInit, OnDestroy {
  isLoggedIn = false;
  collapseInstance: Collapse | null = null;
  private authSub!: Subscription;

  constructor(
    private router: Router,
    private customerAuthService: CustomerAuthService,
    private global: GlobalService,
    private el: ElementRef
  ) {}

  ngOnInit(): void {
    this.authSub = this.customerAuthService.currentUser$.subscribe(
      (user) => (this.isLoggedIn = user !== null)
    );
  }

  ngAfterViewInit(): void {
    const collapseElement = document.getElementById('navMenu');
    if (collapseElement) {
      this.collapseInstance = new Collapse(collapseElement, { toggle: false });
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    // Check if the menu is actually open before trying to close it
    const menuElement = document.getElementById('navMenu');
    const isExpanded = menuElement?.classList.contains('show');

    // If the click is OUTSIDE the header and the menu is open, close it
    if (isExpanded && !this.el.nativeElement.contains(event.target)) {
      this.collapseInstance?.hide();
    }
  }

  ngOnDestroy(): void {
    this.authSub.unsubscribe();
  }

  toggleMenu(): void {
    this.collapseInstance?.toggle();
  }

  signIn(): void {
    this.router.navigate([
      `/${APP_ROUTES.CUSTOMER_AUTH.ROOT}/${APP_ROUTES.CUSTOMER_AUTH.SIGN_IN}`,
    ]);
  }

  openLogoutModal(): void {
    const modal = new (window as any).bootstrap.Modal(
      document.getElementById('logoutModal')
    );
    modal.show();
  }

  closeLogoutModal(): void {
    const modal = (window as any).bootstrap.Modal.getInstance(
      document.getElementById('logoutModal')
    );
    modal?.hide();
  }

  confirmLogout(): void {
    this.closeLogoutModal();
    this.customerAuthService.logout().subscribe({
      next: () => {
        this.global.showSuccess(HEADER_MESSAGES.LOGOUT_SUCCESS);
        this.router.navigate([
          `/${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.HOME}`,
        ]);
      },
      error: () => {
        localStorage.removeItem('recentAddressSearches');
        this.global.showError(HEADER_MESSAGES.LOGOUT_FAILED);
        this.router.navigate([
          `/${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.HOME}`,
        ]);
      },
    });
  }

  closeMenu(): void {
    this.collapseInstance?.hide();
  }
}