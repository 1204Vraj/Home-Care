export interface Offer {
    id: number;
    code: string;
    codeDescription: string;
    discountPercent: number;
    discountDisplay: string;     
    appliedCount: number;
    appliedDisplay: string;
    isActive: boolean;

    [key: string]: unknown;
}