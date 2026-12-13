import { Component, OnInit, HostListener } from '@angular/core';
import { AddressService } from '../../services/address.service';
import { CustomerService } from '../../services/customer.service';
import { GlobalService } from '../../core/services/global.service';
import { Address } from '../../models/address.model';
import { Customer } from '../../models/customer.model';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { SecondaryButton } from '../../shared/components/buttons/secondary-button/secondary-button.component';
import { PrimaryButton } from '../../shared/components/buttons/primary-button/primary-button.component';
import { InputsComponent } from '../../shared/components/inputs/inputs.components';
import { SelectAddressModalComponent } from '../checkout/select-address-modal/select-address-modal.component';
import { ADDRESS_MESSAGES } from '../../core/constants/app-messages.constants';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-profile',
  standalone: true,
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
  imports: [CommonModule, FormsModule, SecondaryButton, PrimaryButton, InputsComponent, SelectAddressModalComponent],
})
export class ProfileComponent implements OnInit {
  customer: Customer = {
    contactNumber: '',
    email: '',
  };

  addresses: Address[] = [];
  newAddress: Address = {
    addressLine: '',
    city: '',
    state: '',
    country: '',
    zipCode: '',
  };

  showPhonePopup = false;
  showAddAddressPopup = false;
  activeMenuIndex: number | null = null;
  newPhone = '';
  selectedAddress: Address | null = null;
  startView: 'list' | 'search' | 'map-form' = 'list';
  deleteTarget: Address | null = null;
  isDeleting = false;

  get displayedAddresses(): Address[] {
    return this.addresses.slice(0, 5);
  }

  get canAddAddress(): boolean {
    return this.addresses.length < 5;
  }

  constructor(
    private addressService: AddressService,
    private customerService: CustomerService,
    private globalService: GlobalService
  ) {}

  async ngOnInit(): Promise<void> {
    await this.loadCustomerProfile();
    await this.loadAddresses();
  }

  async loadCustomerProfile(): Promise<void> {
    this.customer = await firstValueFrom(this.customerService.getCustomerProfile());
  }

  async loadAddresses(): Promise<void> {
    try {
      this.addresses = await firstValueFrom(this.addressService.getAddresses());
    } catch (err) {
      console.error('Error loading addresses', err);
      this.globalService.showError(ADDRESS_MESSAGES.LOAD_FAILED);
    }
  }

  toggleMenu(index: number): void {
    this.activeMenuIndex = this.activeMenuIndex === index ? null : index;
  }
  openDeleteConfirm(address: Address): void {
    this.deleteTarget = address;
    this.activeMenuIndex = null; 
  }

  cancelDelete(): void {
    this.deleteTarget = null;
  }

  async confirmDelete(): Promise<void> {
    if (!this.deleteTarget) return;
    this.isDeleting = true;
    try {
      await firstValueFrom(this.addressService.deleteAddress(this.deleteTarget.id!));
      this.addresses = this.addresses.filter(a => a.id !== this.deleteTarget!.id);
      this.globalService.showSuccess(ADDRESS_MESSAGES.DELETED);
      this.deleteTarget = null;
    } catch (err) {
      console.error('Delete failed', err);
      this.globalService.showError(ADDRESS_MESSAGES.DELETE_FAILED);
      this.deleteTarget = null;
    } finally {
      this.isDeleting = false;
    }
  }

  openAddAddress(): void {
    if (!this.canAddAddress) {
      this.globalService.showWarning(ADDRESS_MESSAGES.MAX_LIMIT);
      return;
    }
    this.selectedAddress = null;
    this.startView = 'search';
    this.showAddAddressPopup = true;
  }

  openEditAddress(address: Address): void {
    this.activeMenuIndex = null;
    this.selectedAddress = address;
    this.startView = 'list';
    this.showAddAddressPopup = true;
  }

  closeAddAddress(): void {
    this.showAddAddressPopup = false;
    this.selectedAddress = null;
    this.startView = 'list';
    this.resetForm();
  }

  onAddressSelected(address: Address): void {
    this.loadAddresses();
    this.closeAddAddress();
  }

  openPhonePopup(): void {
    this.newPhone = this.customer.contactNumber;
    this.showPhonePopup = true;
  }

  cancelPhone(): void {
    this.showPhonePopup = false;
  }

  async savePhone(): Promise<void> {
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(this.newPhone)) {
      this.globalService.showError('Enter valid 10 digit mobile number');
      return;
    }
    if (this.newPhone === this.customer.contactNumber) {
      this.globalService.showWarning('This mobile number is already saved');
      return;
    }

    await firstValueFrom(this.customerService.updatePhone(this.newPhone));
    this.customer.contactNumber = this.newPhone;
    this.showPhonePopup = false;
    this.globalService.showSuccess('Mobile number updated successfully!');
  }

  resetForm(): void {
    this.newAddress = {
      addressLine: '',
      city: '',
      state: '',
      country: '',
      zipCode: '',
    };
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    this.activeMenuIndex = null;
  }
}
