// HC-019 models — align with your existing Category / SubCategory / Service interfaces
export interface SubCategoryNav {
    id: number;
    name: string;
    imageUrl: string | null;
  }
  
  export interface CategoryNav {
    id: number;
    name: string;
    isExpanded: boolean;       // UI-only toggle state
    subCategories: SubCategoryNav[];
  }
  
  export interface ServiceCard {
    id: number;
    name: string;
    durationMinutes: number;
    price: number;
    description: string | null;
    imageUrl: string | null;
  }
  
  export interface ServiceListBySubCategory {
    subCategoryName: string;
    totalServices: number;
    services: ServiceCard[];
  }

  export interface ServiceDetail {
    id: number;
    name: string;
    durationMinutes: number;
    price: number;
    description: string | null;
    imageUrl: string | null;
    includes: string | null;    // stored as comma-separated string in DB
    excludes: string | null;    // stored as comma-separated string in DB
  
    // Computed getters — split DB string into array for *ngFor
    get includesList(): string[];
    get excludesList(): string[];
  }