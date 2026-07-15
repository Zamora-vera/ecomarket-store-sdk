# API Reference del SDK

Todos los métodos devuelven el envelope del backend:

```ts
{ success: boolean, message?: string, data?: T, access_token?: string }
```

Si HTTP no es 2xx → lanza `EcoMarketApiError` con `.status` y `.body`.

---

## `new EcoMarketClient(options?)`

| Option | Default | Descripción |
|--------|---------|-------------|
| `baseUrl` | `https://manager.ecomarket.uno/api` | Base API |
| `token` | `null` | Bearer inicial |
| `timeoutMs` | `30000` | Timeout |
| `fetchImpl` | `globalThis.fetch` | Fetch custom |

- `setToken(token | null)`
- `version` → `{ sdk, apiDocs, baseUrl }`

---

## `auth`

| Método | HTTP | Auth | Para qué |
|--------|------|------|----------|
| `loginAsCustomer({email\|mobile, password})` | `POST /login` | No | Token cliente; lo guarda en el client |
| `loginAsSeller({email\|mobile, password})` | `POST /seller/login` | No | Token seller |
| `loginCustomerRaw(...)` | igual | No | Envelope completo |
| `loginSellerRaw(...)` | igual | No | Envelope completo |
| `logoutCustomer()` | `POST /logout` | Bearer | Cerrar sesión cliente |
| `logoutSeller()` | `POST /seller/logout` | Bearer | Cerrar sesión seller |

---

## `stores`

| Método | HTTP | Auth | Para qué |
|--------|------|------|----------|
| `listPublic(params?)` | `GET /stores` | No | Listado público |
| `search(params?)` | `GET /stores/search` | No | Lookup |
| `getBySlug(slug, coords?)` | `GET /stores/{slug}` | No | Detalle |
| `byLocation({latitude, longitude, ...})` | `GET /delivery-zone/stores` | No | Por GPS |
| `byMap(bounds)` | `POST /stores/map` | No | Bounds mapa |
| `listMine(params?)` | `GET /seller/stores` | Seller | Mis sucursales |
| `enums()` | `GET /seller/stores/enums` | Seller | Enums + capabilities |
| `getMine(id)` | `GET /seller/stores/{id}` | Seller | Detalle propia |
| `updateStatus(id, "online"\|"offline")` | `POST .../status` | Seller | Toggle |
| `create(FormData)` | `POST /seller/stores` | Seller | Crear (multipart) |
| `update(id, FormData)` | `POST /seller/stores/{id}` | Seller | Update |
| `destroy(id)` | `DELETE /seller/stores/{id}` | Seller | Borrar |

---

## `fulfillment`

| Método | HTTP | Auth | Para qué |
|--------|------|------|----------|
| `list()` | `GET /fulfillment-centers` | No | Centros activos |
| `get(id)` | `GET /fulfillment-centers/{id}` | No | Detalle centro |

---

## `products`

| Método | HTTP | Auth | Para qué |
|--------|------|------|----------|
| `getBySlug(slug)` | `GET /products/{slug}` | No | PDP (flags digital/rental) |
| `create(FormData)` | `POST /seller/products` | Seller | Crear producto |
| `update(id, FormData)` | `POST /seller/products/{id}` | Seller | Update |
| `digitalAccess(orderItemId)` | `GET /user/orders/items/{id}/digital-access` | Customer | Entrega digital post-pago |

---

## `rentals`

| Método | HTTP | Auth | Para qué |
|--------|------|------|----------|
| `quote(input)` | `POST /rentals/quote` | No | Cotizar sin reservar |
| `create(input)` | `POST /user/rentals` | Customer | Crear booking |
| `listMine()` | `GET /user/rentals` | Customer | Mis reservas |
| `getMine(id)` | `GET /user/rentals/{id}` | Customer | Detalle |
| `cancel(id, reason?)` | `POST .../cancel` | Customer | Cancelar |
| **`pay(id, {purpose, channel})`** | **`POST .../pay`** | **Customer** | **Iniciar Azul depósito/total** |
| `listSeller(params?)` | `GET /seller/rentals` | Seller | Panel |
| `getSeller(id)` | `GET /seller/rentals/{id}` | Seller | Detalle |
| `transition(id, action, extra?)` | `POST .../transition` | Seller | approve/activate/… |
| `getProductSettings(productId)` | `GET /seller/products/{id}/rental-settings` | Seller | Leer tarifas |
| `upsertProductSettings(productId, settings)` | `POST .../rental-settings` | Seller | Guardar tarifas |

### Actions de `transition`

`approve | reject | hold_deposit | waive_deposit | activate | mark_returned | complete | cancel`

---

## `azul`

| Método | HTTP | Auth | Para qué |
|--------|------|------|----------|
| `init({order_id, amount, context, ...})` | `POST /payments/azul/init` | Customer | Sesión Payment Page |
| `status(reference)` | `GET /payments/azul/status/{reference}` | Customer | ¿Pagado? |
| `integrationStatus()` | `GET /system-updates/integracion` | No | ¿Azul ready? |
| `buildAutoSubmitHtml(payment_page)` | — | — | HTML form auto-submit |

---

## `docs`

| Método | Para qué |
|--------|----------|
| `integrationJson()` | Bootstrap A–Z + playbooks |
| `openApi()` | Spec OpenAPI 3 |

---

## Constantes exportadas

```ts
SDK_VERSION          // "1.0.0"
API_DOCS_VERSION     // "2.0.0"
DEFAULT_API_BASE
OPENAPI_URL
INTEGRATION_JSON_URL
DOCS_DASHBOARD_PATH
```
