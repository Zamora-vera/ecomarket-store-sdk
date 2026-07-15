import { HttpClient } from "../client.js";
import {
  AzulInitResult,
  RentalCreateInput,
  RentalQuoteInput,
  RentalSettingsInput,
  RentalTransitionAction,
} from "../types.js";

/**
 * ALQUILER
 * --------
 * IMPORTANTE: un alquiler NO es un order de compra.
 * Flujo:
 *   quote → create booking → seller approve → pay (Azul) → activate → return → complete
 */
export class RentalsApi {
  constructor(private http: HttpClient) {}

  /**
   * POST /rentals/quote
   * PARA QUÉ: calcular subtotal + depósito sin crear reserva
   * AUTH: no
   */
  quote(input: RentalQuoteInput) {
    return this.http.postJson("/rentals/quote", input);
  }

  /**
   * POST /user/rentals
   * PARA QUÉ: crear solicitud (status=pending)
   * AUTH: Bearer customer
   * PRE: store.capabilities.rental = true
   */
  create(input: RentalCreateInput) {
    return this.http.postJson("/user/rentals", input);
  }

  /** GET /user/rentals */
  listMine(params?: { page?: number; per_page?: number }) {
    return this.http.get("/user/rentals", params as Record<string, number | undefined>);
  }

  /** GET /user/rentals/{id} */
  getMine(id: number) {
    return this.http.get(`/user/rentals/${id}`);
  }

  /** POST /user/rentals/{id}/cancel */
  cancel(id: number, reason?: string) {
    return this.http.postJson(`/user/rentals/${id}/cancel`, { reason });
  }

  /**
   * POST /user/rentals/{id}/pay
   * PARA QUÉ: iniciar pasarela Azul (depósito o total) — MISMA pasarela que órdenes
   * AUTH: Bearer customer
   *
   * RESPUESTA:
   *  - data.reference
   *  - data.payment_page = { action, method, fields }
   *  - data.next_steps
   *
   * SIGUIENTE:
   *  1) POST form a payment_page.action con payment_page.fields (WebView)
   *  2) GET /payments/azul/status/{reference}
   *  3) Si is_paid → GET /user/rentals/{id} (deposit_status=held)
   *
   * NUNCA envíes número de tarjeta ni CVV a este endpoint.
   */
  pay(
    id: number,
    body: { purpose?: "deposit" | "total"; channel?: string; customer_name?: string } = {},
  ) {
    return this.http.postJson<AzulInitResult>(`/user/rentals/${id}/pay`, {
      purpose: body.purpose ?? "deposit",
      channel: body.channel ?? "App",
      customer_name: body.customer_name,
    });
  }

  // --- Seller ---

  /** GET /seller/rentals */
  listSeller(params?: { status?: string; store_id?: number; page?: number; per_page?: number }) {
    return this.http.get("/seller/rentals", params as Record<string, string | number | undefined>);
  }

  /** GET /seller/rentals/{id} */
  getSeller(id: number) {
    return this.http.get(`/seller/rentals/${id}`);
  }

  /**
   * POST /seller/rentals/{id}/transition
   * actions: approve|reject|hold_deposit|waive_deposit|activate|mark_returned|complete|cancel
   * activate / mark_returned generan documento OTP+QR
   */
  transition(
    id: number,
    action: RentalTransitionAction,
    extra: Record<string, unknown> = {},
  ) {
    return this.http.postJson(`/seller/rentals/${id}/transition`, {
      action,
      ...extra,
    });
  }

  /** GET /seller/products/{productId}/rental-settings */
  getProductSettings(productId: number) {
    return this.http.get(`/seller/products/${productId}/rental-settings`);
  }

  /**
   * POST /seller/products/{productId}/rental-settings
   * PARA QUÉ: tarifas día/hora, depósito, cantidad disponible
   */
  upsertProductSettings(productId: number, settings: RentalSettingsInput) {
    return this.http.postJson(
      `/seller/products/${productId}/rental-settings`,
      settings,
    );
  }
}
