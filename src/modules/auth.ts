import { HttpClient } from "../client.js";
import { ApiEnvelope, LoginCredentials } from "../types.js";

/**
 * AUTH
 * ----
 * PARA QUÉ: obtener access_token Sanctum.
 * CUÁNDO: antes de cualquier ruta /user/* o /seller/* protegida.
 *
 * IMPORTANTE: el token viene en la RAÍZ del JSON:
 *   { success, access_token, token_type: "Bearer", data }
 * NO uses data.token.
 */
export class AuthApi {
  constructor(private http: HttpClient) {}

  /**
   * POST /api/login — cliente / comprador
   * @returns access_token y deja el token en el cliente HTTP
   */
  async loginAsCustomer(credentials: LoginCredentials): Promise<string> {
    const res = await this.http.postJson("/login", credentials);
    const token = res.access_token;
    if (!token) {
      throw new Error(
        `Login cliente sin access_token. message=${res.message ?? ""}`,
      );
    }
    this.http.setToken(token);
    return token;
  }

  /**
   * POST /api/seller/login — vendedor
   * @returns access_token seller
   */
  async loginAsSeller(credentials: LoginCredentials): Promise<string> {
    const res = await this.http.postJson("/seller/login", credentials);
    const token = res.access_token;
    if (!token) {
      throw new Error(
        `Login seller sin access_token. message=${res.message ?? ""}`,
      );
    }
    this.http.setToken(token);
    return token;
  }

  /** Login crudo (envelope completo) — cliente */
  loginCustomerRaw(credentials: LoginCredentials): Promise<ApiEnvelope> {
    return this.http.postJson("/login", credentials);
  }

  /** Login crudo — seller */
  loginSellerRaw(credentials: LoginCredentials): Promise<ApiEnvelope> {
    return this.http.postJson("/seller/login", credentials);
  }

  /** POST /api/seller/logout */
  logoutSeller(): Promise<ApiEnvelope> {
    return this.http.postJson("/seller/logout", {});
  }

  /** POST /api/logout (customer) */
  logoutCustomer(): Promise<ApiEnvelope> {
    return this.http.postJson("/logout", {});
  }
}
