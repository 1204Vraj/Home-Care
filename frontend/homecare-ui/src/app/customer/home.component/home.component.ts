import { Component } from '@angular/core';
import { JoinUsBannerComponent } from '../../shared/layout/join-us-banner/join-us-banner.component';
import { ServiceDiscoveryComponent } from '../services_discovery/service-discovery.component';
import { ServicesCarouselComponent } from './services-carousel/services-carousel.component';

@Component({
  selector: 'app-home',
  imports: [JoinUsBannerComponent, ServiceDiscoveryComponent, ServicesCarouselComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {}
