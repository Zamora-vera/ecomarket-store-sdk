import { HttpClient } from "../client.js";

/**
 * DOCS / BOOTSTRAP
 * ----------------
 * La fuente de verdad viva del Manager.
 * Una AI debe empezar por integrationJson().
 */
export class DocsApi {
  constructor(private http: HttpClient) {}

  /**
   * GET /system-updates/store-integration
   * Catálogo A–Z + playbooks + payment_azul + rental_payment
   */
  integrationJson() {
    return this.http.get("/system-updates/store-integration");
  }

  /**
   * OpenAPI 3.0 público (sin login admin)
   * https://manager.ecomarket.uno/docs/store/api/openai.json
   * Nota: no usa el envelope {success,data}; es JSON OpenAPI puro.
   */
  async openApi(publicBase = "https://manager.ecomarket.uno"): Promise<unknown> {
    const url = `${publicBase.replace(/\/$/, "")}/docs/store/api/openai.json`;
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) {
      throw new Error(`OpenAPI HTTP ${res.status}`);
    }
    return res.json();
  }
}
