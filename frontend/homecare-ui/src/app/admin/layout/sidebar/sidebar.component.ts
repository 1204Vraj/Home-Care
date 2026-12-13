import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { APP_ROUTES } from '../../../core/constants/app-routes.constants';
import { Subscription, filter } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit, OnDestroy {

  @Input() collapsed = false;
  @Input() mobileOpen = false;

  @Output() closeSidebar = new EventEmitter<void>();

  private readonly userMenuRoutes = [
    '/admin/users/customers',
    '/admin/users/partners',
    '/admin/users/admin-users',
  ];

  isUserMenuOpen = false;

  private routerSub!: Subscription;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.isUserMenuOpen = this.isUserRoute(this.router.url);
    this.routerSub = this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((e: NavigationEnd) => {
        if (this.isUserRoute(e.urlAfterRedirects)) {
          this.isUserMenuOpen = true;
        }
      });
  }

  ngOnDestroy(): void {
    this.routerSub?.unsubscribe();
  }

  private isUserRoute(url: string): boolean {
    return this.userMenuRoutes.some(route => url.startsWith(route));
  }

  toggleUserMenu() {
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }

  onOverlayClick() {
    this.closeSidebar.emit();
  }

  closeIfMobile() {
    if (window.innerWidth < 992) {
      this.closeSidebar.emit();
    }
  }
}