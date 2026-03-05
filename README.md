# CostaRica Tenders

Sistema de monitoreo automático de licitaciones gubernamentales de Costa Rica, compuesto por un web scrapper sobre SICOP y una API REST para consulta y gestión de alertas por empresa.

---

## 🤖 Scrapper — `run_scraper()`

`run_scraper()` es la función principal del ciclo de scraping. Se ejecuta automáticamente al iniciar el proceso y luego **cada 2 horas** mediante el scheduler.

### ¿Qué hace?

1. **Establece conexión a la BD** — abre una conexión MySQL/MariaDB usando las variables del `.env`.
2. **Scraping de SICOP** — abre Chrome con Selenium, navega al portal [sicop.go.cr](https://www.sicop.go.cr/app/), aplica filtro de fechas dinámico (desde la licitación más reciente en BD hasta hoy) y extrae todas las licitaciones paginadas disponibles.
3. **Filtrado** — filtra únicamente licitaciones cuya descripción contenga alguno de los tipos de licitación configurados: `[LN], [LI], [LA], [LY], [LE], [LD]`.
4. **Extracción de detalle e inserción en BD** — por cada licitación filtrada, navega a su página individual en SICOP y extrae: entidad, fechas de apertura/cierre, presupuesto estimado, descripción, plazo, estado y tabla completa de productos solicitados. Inserta todo en las tablas `ENTIDADES`, `LICITACIONES` y `PRODUCTOS_SOLICITADOS`.
5. **Matching con clientes** — consulta los clientes registrados en `EMPRESA` y sus productos asociados en `PRODUCTOS_EMPRESA`. Para cada cliente, identifica qué licitaciones nuevas contienen al menos uno de sus productos.
6. **Notificaciones por email** — envía un correo a cada cliente con las licitaciones relevantes que aún no hayan sido notificadas, y registra el envío en `NOTIFICACIONES` para evitar duplicados.
7. **Cierre limpio** — cierra el driver de Chrome y la conexión a BD al finalizar, incluso si ocurre un error.

---

## 🌐 API REST — Node.js

**Base URL:** `http://localhost:{PORT}`

Las rutas protegidas requieren el header:
```
Authorization: Bearer {token}
```
El token se obtiene en `POST /empresa/login` y tiene vigencia de **7 días**.

---

## `/empresa` — Gestión de Empresas

### `POST /empresa/register`
Registra una nueva empresa en el sistema.

**Autenticación:** No requerida

**Body (JSON):**
```json
{
  "name": "Distribuidora ABC S.A.",
  "mail": "contacto@abc.com",
  "password": "miPassword123"
}
```

**Respuesta exitosa `201`:**
```json
{
  "id": 5,
  "name": "Distribuidora ABC S.A.",
  "mail": "contacto@abc.com"
}
```

**Respuesta error `400`:**
```json
{ "error": "Error al registrar la empresa: El correo ya está registrado" }
```

---

### `POST /empresa/login`
Autentica a la empresa y devuelve un JWT.

**Autenticación:** No requerida

**Body (JSON):**
```json
{
  "mail": "contacto@abc.com",
  "password": "miPassword123"
}
```

**Respuesta exitosa `200`:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "empresa": {
    "id": 5,
    "name": "Distribuidora ABC S.A.",
    "mail": "contacto@abc.com"
  }
}
```

**Respuesta error `401`:**
```json
{ "error": "Credenciales inválidas" }
```

---

### `POST /empresa/logout`
Invalida el token JWT actual agregándolo a la blacklist.

**Autenticación:** ✅ Requerida

**Body:** ninguno

**Respuesta exitosa `200`:**
```json
{ "message": "Sesión cerrada correctamente" }
```

---

### `POST /empresa/products`
Registra un producto del catálogo SICOP en el perfil de la empresa. El `prodId` debe ser el `IDPROD` interno de la tabla `PRODUCTOS` (se obtiene con `GET /products/search`).

**Autenticación:** ✅ Requerida

**Body (JSON):**
```json
{
  "prodId": 1042
}
```

**Respuesta exitosa `201`:**
```json
{
  "id": 18,
  "prodId": 1042,
  "empId": 5
}
```

**Respuesta error `400`:**
```json
{ "error": "Producto no encontrado" }
```
```json
{ "error": "El producto ya está registrado para esta empresa" }
```

---

### `DELETE /empresa/products/:prodId`
Elimina un producto del perfil de la empresa. El `prodId` va en la URL como parámetro de ruta.

**Autenticación:** ✅ Requerida

**Ejemplo de URL:**
```
DELETE /empresa/products/1042
```

**Respuesta exitosa `200`:**
```json
{ "deleted": true }
```

**Respuesta error `400`:**
```json
{ "error": "Error al eliminar el producto: El producto no está registrado para esta empresa" }
```

---

### `GET /empresa/products`
Retorna todos los productos registrados para la empresa autenticada.

**Autenticación:** ✅ Requerida

**Ejemplo de URL:**
```
GET /empresa/products
```

**Respuesta exitosa `200`:**
```json
[
  {
    "IDPROD": 1042,
    "CODPROD": "8014170192163163",
    "NAMEPROD": "Arroz blanco grano largo 1kg"
  },
  {
    "IDPROD": 1089,
    "CODPROD": "2517250392235372",
    "NAMEPROD": "Aceite vegetal 1 litro"
  }
]
```

---

## `/tenders` — Consulta de Licitaciones

### `GET /tenders`
Retorna las licitaciones relevantes para la empresa autenticada, basadas en los productos que tiene registrados. Si la empresa no tiene productos registrados, devuelve todas las licitaciones activas.

**Autenticación:** ✅ Requerida

**Query params opcionales:**

| Parámetro | Tipo | Descripción |
|---|---|---|
| `status` | `string` | Filtra por estado de la licitación (búsqueda parcial) |

**Ejemplos de URL:**
```
GET /tenders
GET /tenders?status=recepción
```

**Respuesta exitosa `200`:**
```json
[
  {
    "IDLIC": 394,
    "IDOF": "2026LE-000001-0025700001",
    "APTIMEOF": "2026-02-15T08:00:00.000Z",
    "ENDTIMEOF": "2026-03-04T16:00:00.000Z",
    "STATUSOF": "En recepción de ofertas",
    "DESCOF": "Suministro de abarrotes y alimentos frescos para el CECUDI"
  }
]
```

---

### `GET /tenders/:id`
Retorna el detalle completo de una licitación específica, incluyendo todos los productos solicitados.

**Autenticación:** ✅ Requerida

**Parámetro de ruta:**

| Parámetro | Tipo | Descripción |
|---|---|---|
| `id` | `integer` | `IDLIC` interno de la licitación |

**Ejemplo de URL:**
```
GET /tenders/394
```

**Respuesta exitosa `200`:**
```json
{
  "tender": {
    "IDOF": "2026LE-000001-0025700001",
    "APTIMEOF": "2026-02-15T08:00:00.000Z",
    "ENDTIMEOF": "2026-03-04T16:00:00.000Z",
    "STATUSOF": "En recepción de ofertas",
    "DESCOF": "Suministro de abarrotes y alimentos frescos para el CECUDI",
    "ESTMONTOOF": "₡4.500.000",
    "PLAZOOF": "12 meses"
  },
  "products": [
    {
      "IDPROD": 1042,
      "CODPROD": "8014170192163163",
      "NAMEPROD": "Arroz blanco grano largo 1kg",
      "CANTIDADSOL": 120,
      "PRECIOUNI": null
    }
  ]
}
```

**Respuesta error `404`:**
```json
{ "error": "Error al obtener detalles de la licitación: Licitación no encontrada" }
```

---

## `/products` — Catálogo de Productos

### `GET /products/search`
Busca productos en el catálogo de SICOP por nombre o código. Usar para encontrar el `IDPROD` antes de registrar un producto en la empresa.

**Autenticación:** ✅ Requerida

**Query params:**

| Parámetro | Tipo | Descripción |
|---|---|---|
| `query` | `string` | (**Requerido**) Término de búsqueda |

**Ejemplo de URL:**
```
GET /products/search?query=arroz
```

**Respuesta exitosa `200`:**
```json
[
  {
    "IDPROD": 1042,
    "CODPROD": "8014170192163163",
    "NAMEPROD": "Arroz blanco grano largo 1kg"
  },
  {
    "IDPROD": 1043,
    "CODPROD": "8014170192163170",
    "NAMEPROD": "Arroz integral 900g"
  }
]
```

**Respuesta error `400`:**
```json
{ "error": "Query requerido" }
```
