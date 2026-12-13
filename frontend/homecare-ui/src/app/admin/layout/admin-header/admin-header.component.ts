import {
  Component,
  HostListener,
  ElementRef,
  EventEmitter,
  Output,
  inject,
  DestroyRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterModule } from '@angular/router';
import {
  AdminProfileDto,
  AdminProfileService,
} from '../../my-profile-component/services/admin-profile.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../../core/services/auth.service';
import { APP_ROUTES } from '../../../core/constants/app-routes.constants';
import { GlobalService } from '../../../core/services/global.service';

@Component({
  selector: 'app-admin-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterModule],
  templateUrl: './admin-header.component.html',
  styleUrls: ['./admin-header.component.css'],
})
export class AdminHeaderComponent {
  private readonly destroyRef = inject(DestroyRef);
  profile: AdminProfileDto | null = null;
  @Output() menuClick = new EventEmitter<void>();
  isDropdownOpen = false;
  isLoading = true;

  constructor(
    private elementRef: ElementRef,
    private profileService: AdminProfileService,
    private authService: AuthService,
    private router: Router,
    private globalService: GlobalService
  ) {}

  ngOnInit(): void {
    this.profileService.profile$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((profile) => {
      this.profile = profile;
      this.isLoading = false;
    });

    this.profileService.loadProfile().subscribe({
      error: () => {
        this.isLoading = false;
      },
    });
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isDropdownOpen = false;
    }
  }

  get photoUrl(): string | null {
    return this.profileService.getPhotoUrl(this.profile);
  }

  get initials(): string {
    return this.profileService.getInitials(this.profile);
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        this.globalService.showSuccess('You have been logged out successfully.'); 
        this.router.navigate([APP_ROUTES.AUTH.LOGIN]);
      },
      error: () => {
        this.router.navigate([APP_ROUTES.AUTH.LOGIN]);
      },
    });
  }
}
