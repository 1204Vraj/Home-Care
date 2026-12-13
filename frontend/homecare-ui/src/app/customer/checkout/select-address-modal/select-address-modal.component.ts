import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewChecked,
  Output,
  EventEmitter,
  Input,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as L from 'leaflet';
import { GlobalService } from '../../../core/services/global.service';
import { Address } from '../../../models/address.model';
import { AddressService } from '../../../services/address.service';
import { ADDRESS_MESSAGES } from '../../../core/constants/app-messages.constants';

const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

type AddressView = 'list' | 'search' | 'map-form';
type AddressWithUI = Address & { isNew?: boolean };

const RECENT_SEARCHES_KEY = 'recentAddressSearches';
const MAX_RECENT = 3;

@Component({
  selector: 'app-select-address-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './select-address-modal.component.html',
  styleUrls: ['./select-address-modal.component.css'],
})
export class SelectAddressModalComponent implements OnInit, OnDestroy, AfterViewChecked {
  @Input() editAddress: Address | null = null;
  @Input() startView: AddressView = 'list';
  @Output() onClose = new EventEmitter<void>();
  @Output() onSelected = new EventEmitter<Address>();

  currentView: AddressView = 'list';
  private mapNeedsInit = false;
  private selectedLat: number | null = null;
  private selectedLng: number | null = null;
  private editingId: number | null = null;

  get isEditMode(): boolean {
    return !!this.editingId;
  }
  private _skipNextGeocode = false;

  savedAddresses: AddressWithUI[] = [];

  newAddress: {
    addressLine: string;
    city: string | null;
    state: string | null;
    country: string | null;
    zipCode: string | null;
    houseNo: string;
    landmark: string | null;
    customLabel: string | null;
  } = this.blankForm();

  saveAsTag = 'Home';
  isGeocoding = false;
  isSaving = false;

  searchQuery = '';
  searchResults: { display_name: string; lat: string; lon: string }[] = [];
  isSearching = false;
  private searchTimer: any;

  recentSearches: { address: string; location: string; lat: number; lng: number }[] = [];

  private map!: L.Map;
  private marker!: L.Marker;
  private pendingLat = 20.5937;
  private pendingLng = 78.9629;

  constructor(
    private addressService: AddressService,
    private global: GlobalService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit(): Promise<void> {
    this.loadRecentSearches();

    this.addressService.getAddresses().subscribe({
      next: (res) => {
        this.savedAddresses = (res || []).map((addr) => ({
          ...addr,
          saveAs: addr.saveAs ?? (addr.label === 0 ? 'Home' : addr.saveAs),
        }));
      },
      error: () => {
        this.savedAddresses = [];
      },
    });

    if (this.editAddress) {
      this.editingId = this.editAddress.id ?? null;

      this.newAddress = {
        addressLine: this.editAddress.addressLine ?? '',
        city: this.editAddress.city ?? null,
        state: this.editAddress.state ?? null,
        country: this.editAddress.country ?? null,
        zipCode: this.editAddress.zipCode ?? null,
        houseNo: this.editAddress.houseNumber ?? '',
        landmark: this.editAddress.landmark ?? null,
        customLabel: this.editAddress.saveAs ?? null,
      };

      this.saveAsTag = this.editAddress.label === 1 ? 'Other' : 'Home';

      const lat = this.editAddress.latitude ?? this.pendingLat;
      const lng = this.editAddress.longitude ?? this.pendingLng;

      this.selectedLat = lat;
      this.selectedLng = lng;
      this.goToMapForm(lat, lng, true);
    } else {
      this.currentView = this.startView;
    }
  }

  ngAfterViewChecked(): void {
    if (this.mapNeedsInit) {
      this.mapNeedsInit = false;
      this.initMap(this.pendingLat, this.pendingLng);
    }
  }

  ngOnDestroy(): void {
    this.destroyMap();
  }

  private loadRecentSearches(): void {
    try {
      const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
      this.recentSearches = stored ? JSON.parse(stored) : [];
    } catch {
      this.recentSearches = [];
    }
  }

  private saveToRecentSearches(address: string, location: string, lat: number, lng: number): void {
    try {
      this.recentSearches = this.recentSearches.filter((r) => r.address !== address);
      this.recentSearches.unshift({ address, location, lat, lng });
      if (this.recentSearches.length > MAX_RECENT) {
        this.recentSearches = this.recentSearches.slice(0, MAX_RECENT);
      }
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(this.recentSearches));
    } catch {}
  }

  goToSearch(): void {
    if (!this.isEditMode && this.savedAddresses.length >= 5) {
      this.global.showWarning(ADDRESS_MESSAGES.MAX_LIMIT);
      return;
    }
    this.destroyMap();
    this.currentView = 'search';
  }

  goToMapForm(lat: number, lng: number, skipGeocode = false): void {
    this.pendingLat = lat;
    this.pendingLng = lng;
    this.destroyMap();
    this.currentView = 'map-form';
    this.mapNeedsInit = true;
    this._skipNextGeocode = skipGeocode;
    this.cdr.detectChanges();
  }

  selectSaved(address: Address): void {
    this.onSelected.emit(address);
  }

  onSearchInput(): void {
    clearTimeout(this.searchTimer);
    if (this.searchQuery.trim().length < 3) {
      this.searchResults = [];
      return;
    }
    this.searchTimer = setTimeout(() => this.runSearch(), 400);
  }

  private async runSearch(): Promise<void> {
    this.isSearching = true;
    try {
      const url =
        `https://nominatim.openstreetmap.org/search` +
        `?format=json&q=${encodeURIComponent(this.searchQuery)}&limit=5`;
      const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
      this.searchResults = await res.json();
    } catch {
      this.global.showError(ADDRESS_MESSAGES.SEARCH_FAILED);
    } finally {
      this.isSearching = false;
    }
  }

  pickSearchResult(result: { display_name: string; lat: string; lon: string }): void {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);

    this.saveToRecentSearches(result.display_name, result.display_name, lat, lng);

    this.newAddress.addressLine = result.display_name;
    this.searchResults = [];
    this.goToMapForm(lat, lng);
  }

  pickFromRecent(item: { address: string; location: string; lat: number; lng: number }): void {
    this.newAddress.addressLine = item.address;
    this.newAddress.city = item.location;
    this.goToMapForm(item.lat, item.lng);
  }

  useCurrentLocation(): void {
    if (!navigator.geolocation) {
      this.global.showError(ADDRESS_MESSAGES.LOCATION_UNSUPPORTED);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.goToMapForm(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        this.global.showError(ADDRESS_MESSAGES.LOCATION_DENIED);
      }
    );
  }

  private initMap(lat: number, lng: number): void {
    const el = document.getElementById('address-map');
    if (!el) return;

    this.map = L.map('address-map', { zoomControl: true }).setView([lat, lng], 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(this.map);

    this.marker = L.marker([lat, lng], { draggable: true }).addTo(this.map);

    if (this._skipNextGeocode) {
      this._skipNextGeocode = false;
      this.selectedLat = lat;
      this.selectedLng = lng;
    } else {
      this.reverseGeocode(lat, lng);
    }

    this.marker.on('dragend', () => {
      const { lat: newLat, lng: newLng } = this.marker.getLatLng();
      this.reverseGeocode(newLat, newLng);
    });

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.marker.setLatLng(e.latlng);
      this.reverseGeocode(e.latlng.lat, e.latlng.lng);
    });
  }

  private destroyMap(): void {
    if (this.map) {
      this.map.remove();
      this.map = undefined!;
    }
  }
  locateMe(): void {
    if (!navigator.geolocation) {
      this.global.showError(ADDRESS_MESSAGES.LOCATION_UNSUPPORTED);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        if (this.map && this.marker) {
          this.map.setView([lat, lng], 17);
          this.marker.setLatLng([lat, lng]);
          this.reverseGeocode(lat, lng);
        }
      },
      () => {
        this.global.showError(ADDRESS_MESSAGES.LOCATION_DENIED);
      }
    );
  }
    private async reverseGeocode(lat: number, lng: number): Promise<void> {
    this.selectedLat = lat;
    this.selectedLng = lng;
    this.isGeocoding = true;
    this.cdr.detectChanges();
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=19&addressdetails=1&namedetails=1`;
      const res  = await fetch(url, { headers: { 'Accept-Language': 'en' } });
      const data = await res.json();
      const a    = data.address ?? {};

      const roadName = a.road ?? a.pedestrian ?? a.footway ?? a.path ?? a.street ?? null;
      const placeName = (() => {
        const candidate =
          data.name  ??
          a.building ??
          a.amenity  ??
          a.shop     ??
          a.office   ??
          a.tourism  ??
          a.leisure  ??
          a.man_made ??
          null;

        if (
          candidate &&
          roadName &&
          candidate.trim().toLowerCase() === roadName.trim().toLowerCase()
        ) {
          return null;
        }
        return candidate;
      })();

      const addressParts = [
        placeName,                                              
        a.house_number,                                       
        roadName,                                              
        a.suburb ?? a.neighbourhood ?? a.quarter ?? null,     
        a.hamlet ?? a.locality ?? null,                       
        a.village ?? null,                                    
        a.county ?? null,                                    
      ].filter(Boolean);

      const shortLine = addressParts.length > 0
        ? addressParts.join(', ')
        : data.display_name;

      const city =
        a.city           ??  
        a.town           ??  
        a.municipality   ?? 
        a.city_district  ??  
        a.state_district ?? 
        null;
      const state = a.state ?? null;

      this.newAddress.addressLine = shortLine;
      this.newAddress.city        = city;
      this.newAddress.state       = state;
      this.newAddress.country     = a.country  ?? null;
      this.newAddress.zipCode     = a.postcode ?? null;

      if (this.recentSearches.length > 0) {
        const latest = this.recentSearches[0];
        if (latest.lat === lat && latest.lng === lng) {
          latest.location = [city, state, a.country].filter(Boolean).join(', ');
          localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(this.recentSearches));
        }
      }
    } catch {
      this.global.showError(ADDRESS_MESSAGES.GEOCODE_FAILED);
    } finally {
      this.isGeocoding = false;
      this.cdr.detectChanges();
    }
  }
  async saveNewAddress(): Promise<void> {
    const currentSaveAsTag = this.saveAsTag; 
  
    if (this.selectedLat == null || this.selectedLng == null) {
      this.global.showError(ADDRESS_MESSAGES.SELECT_LOCATION);
      return;
    }
    if (currentSaveAsTag === 'Other' && !this.newAddress.customLabel?.trim()) {
      this.global.showError(ADDRESS_MESSAGES.LABEL_REQUIRED);
      return;
    }
  
    if (!this.editingId && this.savedAddresses.length >= 5) {
      this.global.showWarning(ADDRESS_MESSAGES.MAX_LIMIT);
      return;
    }
  
    const nullIfEmpty = (v: string | null | undefined) =>
      v && v.trim().length > 0 ? v.trim() : null;
  
    const saveAsValue = currentSaveAsTag === 'Other'
      ? nullIfEmpty(this.newAddress.customLabel)
      : 'Home';
  
    const payload: Partial<Address> = {
      addressLine: nullIfEmpty(this.newAddress.addressLine) ?? '',
      city: nullIfEmpty(this.newAddress.city),
      state: nullIfEmpty(this.newAddress.state),
      country: nullIfEmpty(this.newAddress.country),
      zipCode: nullIfEmpty(this.newAddress.zipCode),
      latitude: this.selectedLat,
      longitude: this.selectedLng,
      houseNumber: nullIfEmpty(this.newAddress.houseNo),
      landmark: nullIfEmpty(this.newAddress.landmark) ?? '',
      label: currentSaveAsTag === 'Other' ? 1 : 0,
      saveAs: saveAsValue,
    };

    this.isSaving = true;

    const request$ = this.editingId
      ? this.addressService.updateAddress(this.editingId, payload)
      : this.addressService.addAddress(payload);

    request$.subscribe({
      next: (saved) => {
        this.global.showSuccess(this.editingId ? ADDRESS_MESSAGES.UPDATED : ADDRESS_MESSAGES.SAVED);

        if (!this.editingId) {
          this.savedAddresses.forEach((a) => (a.isNew = false));
          this.savedAddresses.unshift({ ...saved, isNew: true });
          setTimeout(() => {
            document.querySelector('.new-address')?.scrollIntoView({
              behavior: 'smooth',
              block: 'center',
            });
          }, 100);
        } else {
          const index = this.savedAddresses.findIndex((a) => a.id === this.editingId);
          if (index !== -1) {
            this.savedAddresses[index] = { ...saved };
          }
        }

        this.onSelected.emit(saved);
        this.onClose.emit();
        this.resetForm();
        this.currentView = 'list';
        this.isSaving = false;
      },

      error: (err) => {
        if (err?.error?.message?.includes('maximum 5')) {
          this.global.showWarning(ADDRESS_MESSAGES.MAX_LIMIT);
        }
        this.isSaving = false;
      },
    });
  }

  private blankForm() {
    return {
      addressLine: '',
      city: null as string | null,
      state: null as string | null,
      country: null as string | null,
      zipCode: null as string | null,
      houseNo: '',
      landmark: null as string | null,
      customLabel: null as string | null,
    };
  }

  private resetForm(): void {
    this.newAddress = this.blankForm();
    this.saveAsTag = 'Home';
    this.searchQuery = '';
    this.searchResults = [];
    this.selectedLat = null;
    this.selectedLng = null;
    this.editingId = null;
  }
}
