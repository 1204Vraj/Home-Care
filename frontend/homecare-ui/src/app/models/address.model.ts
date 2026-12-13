export interface Address {
  id?: number;
  customerId?: number;
  addressLine: string;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  zipCode?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  houseNumber?: string | null;
  landmark?: string;
  label?: number | null;   
  saveAs?: string | null;  
  createdAt?: string;
}