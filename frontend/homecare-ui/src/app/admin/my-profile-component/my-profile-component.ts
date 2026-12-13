import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { ChangePassword } from './components/change-password/change-password';
import { ContactInfo, EditContactInfo } from './components/edit-contact-info/edit-contact-info';
import { CommonModule } from '@angular/common';
import { AdminProfileDto, AdminProfileService } from './services/admin-profile.service';
import { SecondaryButton } from '../../shared/components/buttons/secondary-button/secondary-button.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { GlobalService } from '../../core/services/global.service';
import { ProfileConstants } from '../../core/constants/ProfileConstants';
import { ADMIN_MESSAGES } from '../../core/constants/app-messages.constants';
import { ConfirmationModalComponent } from '../../shared/components/confirmation-modal/confirmation-modal.component';

@Component({
  selector: 'app-my-profile-component',
  imports: [
    CommonModule,
    ChangePassword,
    EditContactInfo,
    SecondaryButton,
    ConfirmationModalComponent,
  ],
  templateUrl: './my-profile-component.html',
  styleUrl: './my-profile-component.css',
})
export class MyProfileComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  profile: AdminProfileDto | null = null;
  isLoading = true;
  photoHovered = false;

  isPasswordModalOpen = false;
  isContactModalOpen = false;
  successMessage: string = '';
  isDeletePhotoConfirmOpen: boolean = false;
  photoError: string = '';

  openPasswordModal(): void {
    this.isPasswordModalOpen = true;
  }
  closePasswordModal(): void {
    this.isPasswordModalOpen = false;
  }

  constructor(
    private profileService: AdminProfileService,
    private globalService: GlobalService,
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

  get contactInfo(): ContactInfo {
    return {
      mobileNumber: this.profile?.mobile ?? '',
      email: this.profile?.email ?? '',
      address: this.profile?.address ?? '',
    };
  }

  onSavePassword(data: { currentPassword: string; newPassword: string }): void {
    this.profileService.changePassword(data).subscribe({
      next: (response) => {
        this.isPasswordModalOpen = false;
        this.successMessage = response.message;
        this.globalService.showSuccess(this.successMessage);
      },
    });
  }
  // --- Edit Contact Info modal ---

  openContactModal(): void {
    this.isContactModalOpen = true;
  }
  closeContactModal(): void {
    this.isContactModalOpen = false;
  }

  onSaveContact(data: ContactInfo): void {
    this.profileService
      .updateContact({
        mobile: data.mobileNumber,
        email: data.email,
        address: data.address,
      })
      .subscribe({
        next: (response) => {
          this.successMessage = response.message;
          this.globalService.showSuccess(this.successMessage);
          this.isContactModalOpen = false;
        },
      });
  }
  get allowedPhotoExtensions(): string {
    return ProfileConstants.Photo.AllowedExtensions;
  }

  onPhotoFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    const file: File = input.files[0];

    const extension: string = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

    const allowedExtensionList: string[] = ProfileConstants.Photo.AllowedExtensions.split(',');

    if (!allowedExtensionList.includes(extension)) {
      this.globalService.showError(ADMIN_MESSAGES.IMAGE_FORMAT_ERROR);
      input.value = '';
      return;
    }

    if (file.size > ProfileConstants.Photo.MaxSizeBytes) {
      this.globalService.showError(ADMIN_MESSAGES.IMAGE_SIZE_ERROR);
      input.value = '';
      return;
    }

    this.profileService.uploadPhoto(file).subscribe({
      next: (response) => {
        input.value = '';
        this.successMessage = response.message;
        this.globalService.showSuccess(this.successMessage);
      },
    });
  }

  openDeletePhotoConfirm(): void {
    this.isDeletePhotoConfirmOpen = true;
  }

  closeDeletePhotoConfirm(): void {
    this.isDeletePhotoConfirmOpen = false;
  }

  onConfirmDeletePhoto(): void {
    this.isDeletePhotoConfirmOpen = false;
    this.profileService.deletePhoto().subscribe({
      next: (response) => {
        this.successMessage = response.message;
        this.globalService.showSuccess(this.successMessage);
      },
    });
  }
  get photoUrl(): string | null {
    return this.profileService.getPhotoUrl(this.profile);
  }

  get initials(): string {
    return this.profileService.getInitials(this.profile);
  }
}
