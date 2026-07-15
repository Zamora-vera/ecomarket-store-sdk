import { HttpClient } from "../client.js";

/**
 * FULFILLMENT ECOMARKET
 * ---------------------
 * PARA QUÉ: centros desde donde EcoMarket prepara pedidos (no es carrier del seller).
 * CUÁNDO: mostrar origen de pickup; seller setea dispatch_origin en pricing.
 */
export class FulfillmentApi {
  constructor(private http: HttpClient) {}

  /** GET /fulfillment-centers */
  list() {
    return this.http.get("/fulfillment-centers");
  }

  /** GET /fulfillment-centers/{id} */
  get(id: number) {
    return this.http.get(`/fulfillment-centers/${id}`);
  }
}
