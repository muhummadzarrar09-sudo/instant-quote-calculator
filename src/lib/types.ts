export interface FormData {
  name: string;
  email: string;
  phone: string;
  windowCount: number;
  doorCount: number;
  windowSize: 'Standard (up to 36×48)' | 'Large (up to 48×72)' | 'Oversized / Custom';
  doorType: 'Entry Door' | 'Sliding Door' | 'French Door' | 'N/A — windows only';
  trimPreference: 'Standard Trim' | 'Custom Trim' | 'No Trim / Trim Not Needed';
  notes: string;
  interiorPhotoUrl?: string;
  exteriorPhotoUrl?: string;
}

export interface BreakdownItem {
  item: string;
  amount: number;
}

export interface EstimateResult {
  estimateLow: number;
  estimateHigh: number;
  subtotal: number;
  breakdown: BreakdownItem[];
}

export interface Submission extends FormData {
  id: string;
  createdAt: string;
  estimateLow: number;
  estimateHigh: number;
  measurementFeePaid: boolean;
  stripeSessionId?: string;
}
