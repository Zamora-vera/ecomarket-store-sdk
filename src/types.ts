/**
 * Tipos del SDK EcoMarket Store.
 * Alineados con API Manager docs v2.0.0
 */

export type Role = "customer" | "seller";

export interface ApiEnvelope<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  access_token?: string;
  token_type?: string;
  assigned_permissions?: string[];
}

export interface EcoMarketClientOptions {
  /** Default: https://manager.ecomarket.uno/api */
  baseUrl?: string;
  /** Bearer token (customer o seller) */
  token?: string | null;
  /** fetch personalizado (tests / React Native) */
  fetchImpl?: typeof fetch;
  /** Timeout ms (default 30000) */
  timeoutMs?: number;
}

export interface LoginCredentials {
  email?: string;
  mobile?: string | number;
  password: string;
}

export interface StoreCapabilities {
  physical: boolean;
  digital: boolean;
  rental: boolean;
  heavy_items: boolean;
  fulfillment_ecomarket: boolean;
}

export interface Store {
  id: number;
  name: string;
  slug: string;
  capabilities?: StoreCapabilities;
  fulfillment_center_id?: number | null;
  fulfillment_center?: Record<string, unknown> | null;
  address?: string;
  latitude?: string | number;
  longitude?: string | number;
  verification_status?: string;
  visibility_status?: string;
  [key: string]: unknown;
}

export interface AzulPaymentPage {
  action: string;
  method: string;
  fields: Record<string, string>;
}

export interface AzulInitResult {
  reference: string;
  uuid?: string;
  payment_page: AzulPaymentPage;
  is_paid?: boolean;
  amount_decimal?: number;
  rental_booking_id?: number;
  rental_code?: string;
  payment_purpose?: "deposit" | "total";
  next_steps?: Record<string, string>;
  [key: string]: unknown;
}

export interface AzulStatusResult {
  reference?: string;
  is_paid?: boolean;
  payment_status?: string;
  amount_decimal?: number;
  rental_booking_id?: number | null;
  context?: string;
  [key: string]: unknown;
}

export interface RentalQuoteInput {
  product_id: number;
  starts_at: string;
  ends_at: string;
  quantity?: number;
  period_unit?: "hour" | "day" | "week" | "month";
}

export interface RentalCreateInput {
  product_id: number;
  store_id: number;
  starts_at: string;
  ends_at: string;
  quantity?: number;
  period_unit?: "hour" | "day" | "week" | "month";
  needs_delivery?: boolean;
  needs_pickup?: boolean;
  delivery_fee?: number;
  delivery_address?: string;
  delivery_latitude?: number;
  delivery_longitude?: number;
  customer_name?: string;
  customer_phone?: string;
  customer_email?: string;
  customer_notes?: string;
  product_variant_id?: number;
  store_product_variant_id?: number;
}

export type RentalTransitionAction =
  | "approve"
  | "reject"
  | "hold_deposit"
  | "waive_deposit"
  | "activate"
  | "mark_returned"
  | "complete"
  | "cancel";

export interface RentalSettingsInput {
  is_enabled?: boolean;
  rate_hour?: number;
  rate_day?: number;
  rate_week?: number;
  rate_month?: number;
  deposit_type?: "fixed" | "percent" | "none";
  deposit_amount?: number;
  deposit_percent?: number;
  min_duration?: number;
  max_duration?: number;
  duration_unit?: "hour" | "day" | "week" | "month";
  quantity_available?: number;
  blocked_dates?: string[];
  terms?: string;
}

export class EcoMarketApiError extends Error {
  readonly status: number;
  readonly body: unknown;
  readonly success: boolean;

  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = "EcoMarketApiError";
    this.status = status;
    this.body = body;
    this.success = false;
  }
}
