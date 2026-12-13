export interface CreateOfferRequest {
    code: string;
    codeDescription: string;
    discountPercent: number;
}

export interface UpdateOfferRequest {
    code: string;
    codeDescription: string;
    discountPercent: number;
    isActive: boolean;
}

export interface OfferFilterRequest {
    pageNumber: number;
    pageSize: number;
  
    sortBy?: string;
    sortDirection?: string;
    search?: string;
  
    discountPercent?: number;
    minAppliedCount?: number;
    maxAppliedCount?: number;
    isActive?: boolean;
}