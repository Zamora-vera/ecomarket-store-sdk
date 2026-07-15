import { HttpClient } from "../client.js";

/**
 * PRODUCTOS + DIGITAL
 * -------------------
 * commerce_mode en metadata: physical | digital | rental | heavy
 * Público NO expone download_link; seller sí.
 */
export class ProductsApi {
  constructor(private http: HttpClient) {}

  /** GET /products/{slug} — detalle (is_digital, is_rental, rental, requires_shipping) */
  getBySlug(slug: string) {
    return this.http.get(`/products/${encodeURIComponent(slug)}`);
  }

  /**
   * POST /seller/products — crear (multipart)
   * Digital: commerce_mode=digital + download_link
   * Alquiler: commerce_mode=rental + rental_settings[*] o endpoint rental-settings
   */
  create(form: FormData) {
    return this.http.postForm("/seller/products", form);
  }

  /** POST /seller/products/{id} */
  update(id: number, form: FormData) {
    return this.http.postForm(`/seller/products/${id}`, form);
  }

  /**
   * GET /user/orders/items/{orderItemId}/digital-access
   * PARA QUÉ: entregar archivo/código SOLO si el pedido está pagado (completed)
   * CUÁNDO: pantalla “Descargar compra digital”
   * AUTH: Bearer customer (dueño del pedido)
   */
  digitalAccess(orderItemId: number) {
    return this.http.get(`/user/orders/items/${orderItemId}/digital-access`);
  }
}
