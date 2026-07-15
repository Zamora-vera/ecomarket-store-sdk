import { HttpClient } from "../client.js";
import { AzulInitResult, AzulStatusResult } from "../types.js";

/**
 * PAGOS AZUL (Payment Page)
 * -------------------------
 * Pasarela principal EcoMarket RD.
 *
 * REGLA DE ORO:
 *   Nunca envíes card_number / CVV / PAN al backend.
 *   Solo usas payment_page para abrir el formulario hosted de Azul.
 *
 * Flujo orden de compra:
 *   1) crear order → order_id
 *   2) payments.azul.init({ order_id })
 *   3) WebView POST payment_page
 *   4) payments.azul.status(reference)
 *
 * Flujo alquiler (preferido):
 *   usa rentals.pay(bookingId) en vez de init directo
 *
 * Flujo bajo nivel alquiler:
 *   init({ amount, context: "rental_deposit", rental_booking_id })
 */
export class AzulPaymentsApi {
  constructor(private http: HttpClient) {}

  /**
   * POST /payments/azul/init
   * AUTH: Bearer customer
   */
  init(body: {
    order_id?: number;
    amount?: number;
    itbis?: number;
    context?: "order" | "wallet" | "rental_deposit" | "rental_total";
    rental_booking_id?: number;
    rental_payment_purpose?: "deposit" | "total";
    customer_name?: string;
    channel?: string;
    card_holder_info?: Record<string, unknown>;
  }) {
    return this.http.postJson<AzulInitResult>("/payments/azul/init", body);
  }

  /**
   * GET /payments/azul/status/{reference}
   * PARA QUÉ: saber si el pago fue aprobado después del WebView
   */
  status(reference: string) {
    return this.http.get<AzulStatusResult>(
      `/payments/azul/status/${encodeURIComponent(reference)}`,
    );
  }

  /**
   * GET /system-updates/integracion
   * PARA QUÉ: ¿Azul está enabled/configured?
   * AUTH: no
   */
  integrationStatus() {
    return this.http.get("/system-updates/integracion");
  }

  /**
   * Helper: construye un HTML form auto-submit para WebView / browser.
   * Útil en apps web o para depurar Payment Page.
   */
  buildAutoSubmitHtml(paymentPage: {
    action: string;
    method?: string;
    fields: Record<string, string>;
  }): string {
    const method = (paymentPage.method || "POST").toUpperCase();
    const inputs = Object.entries(paymentPage.fields || {})
      .map(
        ([k, v]) =>
          `<input type="hidden" name="${escapeHtml(k)}" value="${escapeHtml(String(v))}" />`,
      )
      .join("\n");
    return `<!doctype html><html><body>
<form id="azul" method="${method}" action="${escapeHtml(paymentPage.action)}">
${inputs}
</form>
<script>document.getElementById('azul').submit();</script>
</body></html>`;
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
