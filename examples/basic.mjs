/**
 * Ejemplo Node 18+ sin build (importa TypeScript vía dist tras npm run build).
 *
 *   npm install && npm run build
 *   node examples/basic.mjs
 */
import {
  EcoMarketClient,
  SDK_VERSION,
  API_DOCS_VERSION,
  OPENAPI_URL,
} from "../dist/index.js";

const em = new EcoMarketClient();

console.log("SDK", SDK_VERSION, "API docs", API_DOCS_VERSION);
console.log("OpenAPI", OPENAPI_URL);

const integ = await em.docs.integrationJson();
console.log(
  "integration",
  integ.success,
  "version",
  integ.data?.version,
  "endpoints",
  integ.data?.endpoints?.length,
);

const stores = await em.stores.listPublic({ per_page: 2 });
console.log("stores success", stores.success);

const quote = await em.rentals.quote({
  product_id: 1,
  starts_at: "2026-07-20T10:00:00",
  ends_at: "2026-07-22T10:00:00",
});
console.log("quote", quote.success, quote.message, quote.data?.rental_subtotal);

const azul = await em.azul.integrationStatus();
console.log("azul status", azul.data?.status ?? azul.message);
