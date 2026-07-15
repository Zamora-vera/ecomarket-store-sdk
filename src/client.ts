import {
  EcoMarketApiError,
  EcoMarketClientOptions,
  ApiEnvelope,
} from "./types.js";

const DEFAULT_BASE = "https://manager.ecomarket.uno/api";

/**
 * Cliente HTTP base del SDK.
 *
 * TODAS las llamadas pasan por aquí:
 * - Añade Accept: application/json
 * - Añade Authorization: Bearer si hay token
 * - Parsea envelope { success, message, data }
 * - Lanza EcoMarketApiError si HTTP no OK o success=false (opcional)
 */
export class HttpClient {
  baseUrl: string;
  token: string | null;
  private fetchImpl: typeof fetch;
  private timeoutMs: number;

  constructor(options: EcoMarketClientOptions = {}) {
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE).replace(/\/$/, "");
    this.token = options.token ?? null;
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
    this.timeoutMs = options.timeoutMs ?? 30_000;
  }

  setToken(token: string | null): void {
    this.token = token;
  }

  /**
   * Request genérico.
   * @param path Ruta relativa al baseUrl, ej. "/stores" o "stores"
   */
  async request<T = unknown>(
    path: string,
    init: RequestInit & { query?: Record<string, string | number | boolean | undefined | null> } = {},
  ): Promise<ApiEnvelope<T>> {
    const { query, headers: initHeaders, ...rest } = init;
    const url = new URL(
      path.startsWith("http")
        ? path
        : `${this.baseUrl}/${path.replace(/^\//, "")}`,
    );
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v === undefined || v === null) continue;
        url.searchParams.set(k, String(v));
      }
    }

    const headers = new Headers(initHeaders);
    if (!headers.has("Accept")) headers.set("Accept", "application/json");
    if (this.token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${this.token}`);
    }
    // No forzar Content-Type en FormData
    const body = rest.body;
    if (body && !(body instanceof FormData) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const res = await this.fetchImpl(url.toString(), {
        ...rest,
        headers,
        signal: controller.signal,
      });
      const text = await res.text();
      let json: ApiEnvelope<T> | null = null;
      try {
        json = text ? (JSON.parse(text) as ApiEnvelope<T>) : null;
      } catch {
        throw new EcoMarketApiError(
          `Respuesta no JSON (${res.status})`,
          res.status,
          text,
        );
      }
      if (!res.ok) {
        throw new EcoMarketApiError(
          json?.message || `HTTP ${res.status}`,
          res.status,
          json,
        );
      }
      return json ?? { success: true, data: undefined as T };
    } finally {
      clearTimeout(timer);
    }
  }

  get<T = unknown>(path: string, query?: Record<string, string | number | boolean | undefined | null>) {
    return this.request<T>(path, { method: "GET", query });
  }

  postJson<T = unknown>(path: string, body?: unknown) {
    return this.request<T>(path, {
      method: "POST",
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  }

  postForm<T = unknown>(path: string, form: FormData) {
    return this.request<T>(path, { method: "POST", body: form });
  }

  delete<T = unknown>(path: string) {
    return this.request<T>(path, { method: "DELETE" });
  }
}
