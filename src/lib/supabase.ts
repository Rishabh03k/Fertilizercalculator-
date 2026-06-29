import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!url || !anonKey) {
  throw new Error('Missing Supabase env vars. Check .env for VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
}

export const supabase = createClient(url, anonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export type Role = 'farmer' | 'retailer' | 'officer' | 'admin';

export interface Profile {
  id: string;
  full_name: string;
  role: Role;
  phone: string | null;
  location: string | null;
  created_at: string;
}

export interface Crop {
  id: string;
  name: string;
  scientific_name: string | null;
  n_per_acre: number;
  p_per_acre: number;
  k_per_acre: number;
  category: string;
  icon: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Fertilizer {
  id: string;
  name: string;
  n_percent: number;
  p_percent: number;
  k_percent: number;
  bag_weight_kg: number;
  price_per_bag: number;
  is_custom: boolean;
  is_active: boolean;
  created_at: string;
}

export interface Calculation {
  id: string;
  user_id: string;
  crop_name: string;
  area_value: number;
  area_unit: 'acre' | 'hectare';
  mode: 'manual' | 'automatic';
  input_n: number;
  input_p: number;
  input_k: number;
  result: CalculationResult;
  label: string | null;
  created_at: string;
}

export interface FertilizerLine {
  fertilizerName: string;
  nutrientPercents: { n: number; p: number; k: number };
  quantityKg: number;
  bags: number;
  cost: number;
  suppliedN: number;
  suppliedP: number;
  suppliedK: number;
}

export interface PlanResult {
  planName: string;
  baseFertilizer: string;
  lines: FertilizerLine[];
  totalKg: number;
  totalBags: number;
  totalCost: number;
  remainingN: number;
  remainingP: number;
  remainingK: number;
  balancedScore: number; // 0-100, higher = more balanced
}

export interface CalculationResult {
  cropName: string;
  areaValue: number;
  areaUnit: 'acre' | 'hectare';
  mode: 'manual' | 'automatic';
  requiredN: number;
  requiredP: number;
  requiredK: number;
  plans: PlanResult[];
  cheapestPlanName: string;
  leastBagsPlanName: string;
  balancedPlanName: string;
}
