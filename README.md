# @codemorf/ecomarket-store-sdk

**SDK JavaScript/TypeScript oficial** para la API de **EcoMarket Manager**  
(sucursales, catálogo, digital, alquiler y **pagos Azul**).

| | |
|---|---|
| **Versión SDK** | `1.0.0` |
| **API docs Manager** | `2.0.0` |
| **Base URL default** | `https://manager.ecomarket.uno/api` |
| **OpenAPI** | https://manager.ecomarket.uno/docs/store/api/openai.json |
| **JSON integración** | https://manager.ecomarket.uno/api/system-updates/store-integration |
| **Dashboard admin** | https://manager.ecomarket.uno/admin/system-updates/docs/store |
| **Repo** | https://github.com/CodeMorf/ecomarket-store-sdk |

---

## ¿Qué es esto?

Un cliente HTTP tipado que llama **solo** a endpoints reales de Manager.  
Sirve para:

- Apps cliente (React / Flutter Web / Node)
- Apps seller
- Integraciones AI / bots que **no deben inventar rutas**

**No es** un backend nuevo. Es un wrapper de la API ya desplegada.

---

## Instalación

```bash
npm install @codemorf/ecomarket-store-sdk
# o clonar este repo y npm install && npm run build
```

Node **≥ 18** (usa `fetch` nativo).

---

## Versiones (explicado)

| Concepto | Valor | Significado |
|----------|-------|-------------|
| **SDK `1.0.0`** | SemVer del paquete npm/git | Cambia cuando cambia el código del SDK |
| **API docs `2.0.0`** | Versión del catálogo en Manager | Documentación A–Z + OpenAPI en el servidor |
| Compatibilidad | SDK 1.x → API docs 2.x | Este release está alineado con playbooks A–E (stores, Azul, digital, rental, fulfillment) |

Si el Manager sube a docs `2.1.0` y rompe algo, subimos SDK a `1.1.0` o `2.0.0`.

---

## Inicio rápido

```ts
import { EcoMarketClient, SDK_VERSION, API_DOCS_VERSION } from "@codemorf/ecomarket-store-sdk";

console.log({ SDK_VERSION, API_DOCS_VERSION });
// { SDK_VERSION: '1.0.0', API_DOCS_VERSION: '2.0.0' }

const em = new EcoMarketClient({
  baseUrl: "https://manager.ecomarket.uno/api",
});

// 1) Login cliente — el token se guarda solo en el cliente
await em.auth.loginAsCustomer({
  email: "cliente@ejemplo.com",
  password: "secret",
});

// 2) Tiendas cerca del usuario
const near = await em.stores.byLocation({
  latitude: 18.4861,
  longitude: -69.9312,
  per_page: 10,
});
console.log(near.success, near.data);

// 3) Cotizar alquiler (público, sin token también se puede)
const quote = await em.rentals.quote({
  product_id: 1,
  starts_at: "2026-07-20T10:00:00",
  ends_at: "2026-07-22T10:00:00",
});
console.log(quote.data);
```

---

## Módulos (mapa mental)

| Módulo | Clase | Para qué |
|--------|--------|----------|
| `em.auth` | AuthApi | Login customer/seller, logout |
| `em.stores` | StoresApi | Listar/buscar/CRUD sucursales |
| `em.fulfillment` | FulfillmentApi | Centros Fulfillment EcoMarket |
| `em.products` | ProductsApi | Productos + digital-access |
| `em.rentals` | RentalsApi | Quote, booking, pay, transitions |
| `em.azul` | AzulPaymentsApi | Payment Page Azul (órdenes) |
| `em.docs` | DocsApi | JSON integración / bootstrap AI |

---

## Playbook: alquiler + pago Azul (el que más confunde a las AI)

```ts
const em = new EcoMarketClient();

// A) Cliente
await em.auth.loginAsCustomer({ email: "c@x.com", password: "***" });

// B) Cotizar (no crea reserva)
const q = await em.rentals.quote({
  product_id: 12,
  starts_at: "2026-08-01T09:00:00",
  ends_at: "2026-08-03T09:00:00",
});
// q.data.rental_subtotal, q.data.deposit_required

// C) Crear reserva
const booking = await em.rentals.create({
  product_id: 12,
  store_id: 3,
  starts_at: "2026-08-01T09:00:00",
  ends_at: "2026-08-03T09:00:00",
});
const bookingId = booking.data.id;

// D) Seller aprueba (otro token seller)
// await em.auth.loginAsSeller({ email: "s@x.com", password: "***" });
// await em.rentals.transition(bookingId, "approve");

// E) Cliente paga DEPÓSITO con la MISMA pasarela Azul
await em.auth.loginAsCustomer({ email: "c@x.com", password: "***" });
const pay = await em.rentals.pay(bookingId, { purpose: "deposit", channel: "App" });
/*
pay.data = {
  reference: "uuid-sesion-azul",
  payment_page: { action: "https://...azul...", method: "POST", fields: { MerchantId, AuthHash, ... } },
  next_steps: { "1": "...", "2": "..." }
}
*/

// F) En la app: WebView hace POST a payment_page.action con payment_page.fields
//    NUNCA envíes el número de tarjeta al backend EcoMarket.

// G) Tras el return de Azul, consultar estado
const st = await em.azul.status(pay.data.reference);
// st.data.is_paid === true  →  depósito held en el booking

// H) Seller: activate → mark_returned → complete
```

### Orden de compra normal (no alquiler)

```ts
// 1) crear orden (carrito) → order_id  [tus endpoints de cart/order]
// 2) pagar:
const init = await em.azul.init({ order_id: 123, channel: "Flutter" });
// 3) WebView payment_page
// 4) await em.azul.status(init.data.reference)
```

---

## Auth — errores típicos de AI

| Incorrecto | Correcto |
|------------|----------|
| `data.token` | `access_token` en la **raíz** |
| Un solo login para seller y customer | `/login` vs `/seller/login` |
| Inventar `/api/v2/...` | Solo rutas del OpenAPI / este SDK |
| Mandar PAN/CVV a `/payments/azul/init` | Solo `order_id` / `amount` + Payment Page |

---

## Para integradores AI (copiar/pegar)

```
Usa el SDK @codemorf/ecomarket-store-sdk v1.0.0
o lee:
  GET https://manager.ecomarket.uno/api/system-updates/store-integration
  OpenAPI: https://manager.ecomarket.uno/docs/store/api/openai.json

Reglas:
1. Base URL: https://manager.ecomarket.uno/api
2. Token: Authorization: Bearer {access_token} (raíz del login)
3. Alquiler ≠ order → em.rentals.* luego em.rentals.pay()
4. Pagos tarjeta = Azul Payment Page (payment_page), nunca tarjeta al API
5. No inventes endpoints
6. Sigue playbooks del integration JSON: A, B, C, D, E
```

Más detalle: [docs/INTEGRATION.md](./docs/INTEGRATION.md) · [docs/API-REFERENCE.md](./docs/API-REFERENCE.md)

---

## Desarrollo local (este repo)

```bash
git clone https://github.com/CodeMorf/ecomarket-store-sdk.git
cd ecomarket-store-sdk
npm install
npm run build
```

Push (SSH o HTTPS):

```bash
git remote add origin git@github.com:CodeMorf/ecomarket-store-sdk.git
# o: https://github.com/CodeMorf/ecomarket-store-sdk.git
git branch -M main
git push -u origin main
```

---

## Estructura

```
src/
  index.ts              # EcoMarketClient + versiones
  client.ts             # HTTP + Bearer
  types.ts
  modules/
    auth.ts
    stores.ts
    fulfillment.ts
    products.ts
    rentals.ts
    payments-azul.ts
    docs.ts
docs/
  INTEGRATION.md        # playbooks paso a paso
  API-REFERENCE.md      # cada método explicado
examples/
  basic.mjs
```

---

## Changelog

### 1.0.0 (2026-07-15)
- Primer release público
- Auth customer/seller
- Stores público + seller
- Fulfillment centers
- Productos + digital-access
- Alquiler quote/booking/pay/transition
- Pagos Azul Payment Page
- Alineado a API docs Manager **2.0.0**

---

## Licencia

MIT © CodeMorf / EcoMarket
