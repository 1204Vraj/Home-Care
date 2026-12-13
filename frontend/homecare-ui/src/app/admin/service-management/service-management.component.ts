import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ServiceListingComponent } from './service-listing/service-listing.component';

@Component({
  selector: 'app-service-management',
  standalone: true,
  imports: [CommonModule, ServiceListingComponent],
  templateUrl: './service-management.component.html',
})
export class ServiceManagementComponent {}
