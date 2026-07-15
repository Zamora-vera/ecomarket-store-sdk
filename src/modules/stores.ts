import { HttpClient } from "../client.js";
import { ApiEnvelope, Store } from "../types.js";

/**
 * STORES (sucursales / negocios)
 * ------------------------------
 * PARA QUÉ: listar y ver tiendas; seller CRUD de sus sucursales.
 * CUÁNDO:
 *  - Cliente: al elegir negocio / ubicación
 *  - Seller: panel multi-sucursal
 */
export class StoresApi {
  constructor(private http: HttpClient) {}

  /** GET /stores — catálogo público */
  listPublic(params?: {
    page?: number;
    per_page?: number;
    recommended?: boolean;
  }) {
    return this.http.get("/stores", params as Record<string, number | boolean | undefined>);
  }

  /** GET /stores/search */
  search(params?: { search?: string; per_page?: number; zone_ids?: string }) {
    return this.http.get("/stores/search", params as Record<string, string | number | undefined>);
  }

  /** GET /stores/{slug} */
  getBySlug(slug: string, coords?: { latitude?: number; longitude?: number }) {
    return this.http.get<Store>(`/stores/${encodeURIComponent(slug)}`, coords);
  }

  /**
   * GET /delivery-zone/stores
   * PARA QUÉ: tiendas que entregan en el GPS del cliente
   */
  byLocation(params: {
    latitude: number;
    longitude: number;
    page?: number;
    per_page?: number;
    search?: string;
    recommended?: boolean;
  }) {
    return this.http.get("/delivery-zone/stores", params as Record<string, string | number | boolean | undefined>);
  }

  /**
   * POST /stores/map
   * PARA QUÉ: pins en mapa por bounds NE/SW
   */
  byMap(bounds: {
    ne_lat: number;
    ne_lng: number;
    sw_lat: number;
    sw_lng: number;
    latitude?: number;
    longitude?: number;
  }) {
    return this.http.postJson("/stores/map", bounds);
  }

  // --- Seller (requiere token seller) ---

  /** GET /seller/stores */
  listMine(params?: {
    page?: number;
    per_page?: number;
    search?: string;
    status?: string;
    visibility_status?: string;
    verification_status?: string;
  }) {
    return this.http.get("/seller/stores", params as Record<string, string | number | undefined>);
  }

  /** GET /seller/stores/enums — capabilities + commerce_modes */
  enums() {
    return this.http.get("/seller/stores/enums");
  }

  /** GET /seller/stores/{id} */
  getMine(id: number) {
    return this.http.get(`/seller/stores/${id}`);
  }

  /**
   * POST /seller/stores/{id}/status
   * body: { status: "online" | "offline" }
   */
  updateStatus(id: number, status: "online" | "offline") {
    return this.http.postJson(`/seller/stores/${id}/status`, { status });
  }

  /**
   * POST /seller/stores — multipart crear sucursal
   * Usa FormData (name, contact_email, latitude, store_logo, ...)
   */
  create(form: FormData): Promise<ApiEnvelope> {
    return this.http.postForm("/seller/stores", form);
  }

  /** POST /seller/stores/{id} — multipart update */
  update(id: number, form: FormData): Promise<ApiEnvelope> {
    return this.http.postForm(`/seller/stores/${id}`, form);
  }

  /** DELETE /seller/stores/{id} */
  destroy(id: number) {
    return this.http.delete(`/seller/stores/${id}`);
  }
}
