export type Language = "en" | "hi";

export interface MedicineAnalysis {
  medicine_name: string;
  active_salt: string;
  purpose_plain: string;
  purpose_plain_hi?: string;
  dosage_timing: string;
  dosage_timing_hi?: string;
  expiry_date: string | null;
  warnings: string[];
  warnings_hi?: string[];
  confidence: "high" | "medium" | "low";
  source?: "bedrock" | "demo-catalog";
}

export type MedicineExpiryStatus = "Safe" | "Expiring Soon" | "Expired" | null;

export type MedicineLookupSuccess = Omit<MedicineAnalysis, "confidence"> & {
  isMedicine: true;
  confidence: "high" | "medium";
  reason: string;
  status: MedicineExpiryStatus;
};

export type MedicineLookupErrorCode =
  | "not_found"
  | "not_medicine_image"
  | "service_unavailable"
  | "invalid_response"
  | "analysis_error";

export interface MedicineLookupFailure {
  isMedicine: false;
  code: MedicineLookupErrorCode;
  message: string;
  reason?: string;
}

export type MedicineLookupResponse =
  | MedicineLookupSuccess
  | MedicineLookupFailure;

export interface CabinetMedicine {
  id: string;
  user_id?: string;
  medicine_name: string;
  active_salt: string;
  purpose_plain: string;
  dosage_timing: string | null;
  expiry_date: string | null;
  language: Language;
  created_at: string;
}

export interface PharmacyResult {
  place_id: string;
  store_name: string;
  address: string;
  distance_km: number;
  is_open: boolean;
  closing_soon?: boolean;
  hours_label: string;
  phone: string;
  lat: number;
  lng: number;
  stock_signal?: {
    in_stock: boolean;
    verified_by_role: "community" | "pharmacy";
    updated_at: string;
    label: string;
  } | null;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface ToastItem {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}
