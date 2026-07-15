# Guía de integración (humanos + AI)

**SDK:** `1.0.0` · **API docs:** `2.0.0` · **Base:** `https://manager.ecomarket.uno/api`

## 0. Bootstrap (haz esto primero)

```http
GET https://manager.ecomarket.uno/api/system-updates/store-integration
Accept: application/json
```

O con el SDK:

```ts
const meta = await em.docs.integrationJson();
// meta.data.integration_playbooks
// meta.data.payment_azul
// meta.data.rental_payment
// meta.data.endpoints[]
```

OpenAPI (Postman / codegen):

```
https://manager.ecomarket.uno/docs/store/api/openai.json
```

---

## Playbook A — Listar negocios

| # | Llamada | Para qué |
|---|---------|----------|
| 1 | `GET /delivery-zone/stores?latitude=&longitude=` | Tiendas que entregan en el GPS del usuario |
| 2 | `GET /stores/{slug}` | Ficha de la tienda |
| 3 | Productos por zona / store-wise | Catálogo |

```ts
await em.stores.byLocation({ latitude: 18.48, longitude: -69.93 });
await em.stores.getBySlug("by-ecomarket");
```

---

## Playbook B — Compra física + Azul

| # | Llamada | Para qué |
|---|---------|----------|
| 1 | `POST /login` | Token cliente |
| 2 | Cart `/user/cart/*` | Armar carrito (endpoints nativos Manager) |
| 3 | `POST /user/orders` | Crear orden → `order_id` |
| 4 | `POST /payments/azul/init` `{ order_id }` | Sesión Payment Page |
| 5 | WebView POST `payment_page` | Cliente paga en Azul |
| 6 | `GET /payments/azul/status/{reference}` | Confirmar `is_paid` |

```ts
await em.auth.loginAsCustomer({ email, password });
const init = await em.azul.init({ order_id: 123, channel: "App" });
// abrir WebView con init.data.payment_page
const st = await em.azul.status(init.data.reference);
```

---

## Playbook C — Producto digital

| # | Llamada | Para qué |
|---|---------|----------|
| 0 | Admin: capability `digital` ON en la sucursal | Gate |
| 1 | Seller `POST /seller/products` `commerce_mode=digital` + `download_link` | Publicar |
| 2 | Cliente compra + paga (playbook B) | Pago completed |
| 3 | `GET /user/orders/items/{id}/digital-access` | Entregar archivo/código |

```ts
await em.products.digitalAccess(orderItemId);
```

---

## Playbook D — Alquiler + depósito Azul

| # | Llamada | Para qué |
|---|---------|----------|
| 0 | Admin: capability `rental` ON | Gate |
| 1 | Seller `POST /seller/products/{id}/rental-settings` | Tarifas |
| 2 | `POST /rentals/quote` | Precio (sin auth) |
| 3 | `POST /user/rentals` | Crear booking pending |
| 4 | Seller `transition approve` | Aprobar |
| 5 | `POST /user/rentals/{id}/pay` `{purpose:"deposit"}` | **Azul** |
| 6 | WebView Payment Page | Pago |
| 7 | `GET /payments/azul/status/{reference}` | Confirmar |
| 8 | Backend auto: `deposit_status=held` | Side effect |
| 9 | Seller `activate` → `mark_returned` → `complete` | Operación |

**Clave:** alquiler **no** es `order`. No uses `/payments/azul/init` con `order_id` para alquiler; usa `rentals.pay`.

---

## Playbook E — Fulfillment EcoMarket

| # | Acción | Para qué |
|---|--------|----------|
| 0 | Admin: capability `fulfillment_ecomarket` + centro | Habilitar |
| 1 | `GET /fulfillment-centers` | Listar centros |
| 2 | Pricing producto `dispatch_origin=fulfillment_center` | Origen de despacho |
| 3 | Al crear order item → `pickup_address_snapshot` | Logística EcoMarket |

```ts
await em.fulfillment.list();
```

---

## Errores comunes

| Síntoma | Causa | Fix |
|---------|-------|-----|
| 401 | Sin token o token malo | `loginAsCustomer` / `loginAsSeller` |
| 403 digital-access | Pedido no pagado o no es dueño | Esperar `payment_status=completed` |
| 422 rental pay | `deposit_required=0` o ya held | Revisar booking |
| 422 product digital | Falta link/code | Enviar `download_link` |
| 422 store create | Lat/lng fuera de zona | Coordenadas en delivery zone |
| Azul no ready | Credenciales off | `GET /system-updates/integracion` |

---

## Headers siempre

```
Accept: application/json
Authorization: Bearer {access_token}   # si la ruta lo requiere
Content-Type: application/json        # si body JSON (no FormData)
```
