/**
 * @codemorf/ecomarket-store-sdk
 * ============================
 * Versión SDK: 1.0.0
 * API Manager docs: 2.0.0
 * Base default: https://manager.ecomarket.uno/api
 *
 * Este SDK envuelve la API real de Manager (stores, digital, rental, Azul).
 * No inventa endpoints. Documentación viva:
 *  - GET /api/system-updates/store-integration
 *  - https://manager.ecomarket.uno/docs/store/api/openai.json
 *  - /admin/system-updates/docs/store
 */

import { HttpClient } from "./client.js";
import { AuthApi } from "./modules/auth.js";
import { StoresApi } from "./modules/stores.js";
import { FulfillmentApi } from "./modules/fulfillment.js";
import { ProductsApi } from "./modules/products.js";
import { RentalsApi } from "./modules/rentals.js";
import { AzulPaymentsApi } from "./modules/payments-azul.js";
import { DocsApi } from "./modules/docs.js";
import { EcoMarketClientOptions } from "./types.js";

export * from "./types.js";
export { HttpClient } from "./client.js";

/** Versión del paquete npm/sdk */
export const SDK_VERSION = "1.0.0";

/** Versión del documento de API Manager al que está alineado este SDK */
export const API_DOCS_VERSION = "2.0.0";

export const DEFAULT_API_BASE = "https://manager.ecomarket.uno/api";
export const OPENAPI_URL =
  "https://manager.ecomarket.uno/docs/store/api/openai.json";
export const INTEGRATION_JSON_URL =
  "https://manager.ecomarket.uno/api/system-updates/store-integration";
export const DOCS_DASHBOARD_PATH = "/admin/system-updates/docs/store";

/**
 * Cliente principal.
 *
 * @example
 * ```ts
 * import { EcoMarketClient } from "@codemorf/ecomarket-store-sdk";
 *
 * const em = new EcoMarketClient();
 * await em.auth.loginAsCustomer({ email: "c@x.com", password: "secret" });
 * const stores = await em.stores.byLocation({ latitude: 18.48, longitude: -69.93 });
 * ```
 */
export class EcoMarketClient {
  readonly http: HttpClient;
  readonly auth: AuthApi;
  readonly stores: StoresApi;
  readonly fulfillment: FulfillmentApi;
  readonly products: ProductsApi;
  readonly rentals: RentalsApi;
  readonly azul: AzulPaymentsApi;
  readonly docs: DocsApi;

  constructor(options: EcoMarketClientOptions = {}) {
    this.http = new HttpClient(options);
    this.auth = new AuthApi(this.http);
    this.stores = new StoresApi(this.http);
    this.fulfillment = new FulfillmentApi(this.http);
    this.products = new ProductsApi(this.http);
    this.rentals = new RentalsApi(this.http);
    this.azul = new AzulPaymentsApi(this.http);
    this.docs = new DocsApi(this.http);
  }

  /** Cambia o limpia el Bearer token */
  setToken(token: string | null): void {
    this.http.setToken(token);
  }

  get token(): string | null {
    return this.http.token;
  }

  get version() {
    return {
      sdk: SDK_VERSION,
      apiDocs: API_DOCS_VERSION,
      baseUrl: this.http.baseUrl,
    };
  }
}

export default EcoMarketClient;
