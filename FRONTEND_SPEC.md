# Frontend Specification — CostaRica Tenders

Este documento define la arquitectura, módulos, flujos y conexiones a la API para el desarrollo del frontend de la aplicación.

---

## Stack sugerido

- **Framework:** React (Vite) o Next.js
- **Estilos:** Tailwind CSS
- **HTTP Client:** Axios (con interceptor de JWT)
- **Routing:** React Router v6
- **State:** Context API o Zustand (para auth)

---

## Base URL API

```
http://localhost:3000/api
```

Todas las rutas protegidas requieren el header:
```
Authorization: Bearer {token}
```

El token se almacena en `localStorage` bajo la clave `tender_token`.

---

## Arquitectura de Rutas del Frontend

| Ruta | Módulo | Protegida |
|---|---|---|
| `/login` | Login | ❌ |
| `/` | Home | ✅ |
| `/busqueda` | Búsqueda (tabla completa) | ✅ |
| `/licitacion/:id` | Detalle de licitación | ✅ |
| `/productos` | Catálogo de productos | ✅ |

### Protección de rutas

Implementar un componente `<ProtectedRoute>` que verifique si existe `tender_token` en `localStorage`. Si no existe, redirigir a `/login`. Envolver todas las rutas excepto `/login` con este componente.

```
// Flujo de autenticación
Sin token → /login
Con token → acceso normal
Logout → borrar token → redirect /login
```

---

## Layout General

El layout base (visible en todas las rutas protegidas) incluye:

- **Sidebar izquierdo** con iconos de navegación:
  - Home (`/`)
  - Búsqueda (`/busqueda`)
  - Catálogo de Productos (`/productos`)
- **Header superior** con:
  - Nombre de la empresa (obtenido del JWT decodificado o almacenado en localStorage al hacer login)
  - Botón de **Logout** (esquina superior derecha)

### Botón Logout

- Llama a `POST /api/empresa/logout` con el token en el header
- Independientemente de la respuesta, borrar `tender_token` de localStorage
- Redirigir a `/login`

```js
// Ejemplo
const handleLogout = async () => {
  try {
    await axios.post('/api/empresa/logout', {}, { headers: { Authorization: `Bearer ${token}` } });
  } finally {
    localStorage.removeItem('tender_token');
    navigate('/login');
  }
};
```

---

## Módulo 1: Login (`/login`)

### Descripción
Página pública. Formulario simple de autenticación.

### UI
- Input: `Correo electrónico` (tipo email)
- Input: `Contraseña` (tipo password)
- Botón: `Iniciar sesión`
- Mensaje de error si las credenciales son inválidas

### Conexión API

**Request:**
```
POST /api/empresa/login
Content-Type: application/json

{
  "mail": "contacto@abc.com",
  "password": "miPassword123"
}
```

**Respuesta exitosa `200`:**
```json
{
  "token": "eyJhbGci...",
  "empresa": {
    "id": 5,
    "name": "Distribuidora ABC S.A.",
    "mail": "contacto@abc.com"
  }
}
```

### Acción post-login
1. Guardar `token` en `localStorage` como `tender_token`
2. Guardar `empresa.name` en `localStorage` como `tender_empresa` (para mostrar en el header)
3. Redirigir a `/`

### Errores
- `401` → Mostrar mensaje: *"Correo o contraseña incorrectos"*

---

## Módulo 2: Home (`/`)

### Descripción
Pantalla principal. Muestra un saludo con el nombre de la empresa y una tabla de los **primeros 5 negocios sugeridos** según los productos registrados.

### UI

```
┌─────────────────────────────────────────────┐
│  Buenas [tardes/mañanas], {empresa.name}          │
│                                                 │
│  Negocios sugeridos              [Ver más →]    │
│  ┌────────┬──────────┬────────┬───────┬──────┐ │
│  │ ID     │ Nombre   │ Comprador│ Monto │ Cierre│ │
│  ├────────┼──────────┼────────┼───────┼──────┤ │
│  │ ...    │ ...      │ ...      │ ...   │ ...   │ │
│  └────────┴──────────┴────────┴───────┴──────┘ │
└─────────────────────────────────────────────┘
```

### Conexión API

**Request:**
```
GET /api/tenders
Authorization: Bearer {token}
```

**Renderizado:** Tomar solo los primeros 5 elementos del array retornado (`result.slice(0, 5)`).

### Columnas de la tabla

| Columna | Campo API |
|---|---|
| ID | `IDOF` |
| Nombre | `DESCOF` |
| Monto disponible | `ESTMONTOOF` (mostrar como `$ X.XXX.XXX`) |
| Cierre | `ENDTIMEOF` (formatear como `DD/MM/YYYY HH:mm`) |

### Acciones
- **Click en fila** → navegar a `/licitacion/{IDLIC}`
- **Botón "Ver más"** (arriba derecha de la tabla) → navegar a `/busqueda`
- **Saludo dinámico:** mostrar "Buenas mañanas" (5-11h), "Buenas tardes" (12-19h), "Buenas noches" (20-4h) según la hora local

### Estado vacío
Si el array retornado está vacío, mostrar mensaje: *"No hay licitaciones disponibles por el momento."*

---

## Módulo 3: Búsqueda (`/busqueda`)

### Descripción
Tabla completa de todas las licitaciones relevantes para la empresa. Al hacer click en una fila, navega al detalle.

### UI

- Título: `Búsqueda` + badge con cantidad de resultados
- Tabla completa con todas las licitaciones
- Sin filtros activos en esta versión

### Conexión API

**Request:**
```
GET /api/tenders
Authorization: Bearer {token}
```

### Columnas de la tabla

| Columna | Campo API |
|---|---|
| ID | `IDOF` |
| Nombre | `DESCOF` (clickeable) |
| Estado | `STATUSOF` (badge de color según estado) |
| Monto disponible | `ESTMONTOOF` |
| Fecha apertura | `APTIMEOF` (formato `DD/MM/YYYY`) |
| Fecha cierre | `ENDTIMEOF` (formato `DD/MM/YYYY HH:mm`) |

### Colores del badge de estado

| Estado contiene | Color badge |
|---|---|
| `recepción` / `publicada` | Verde |
| `adjudicada` | Azul |
| `desierta` / `cancelada` | Rojo |
| Cualquier otro | Gris |

### Acciones
- **Click en fila (cualquier celda)** → navegar a `/licitacion/{IDLIC}`

### Estado vacío
Si no hay resultados, mostrar: *"No se encontraron licitaciones relevantes para tu empresa."*

---

## Módulo 4: Detalle de Licitación (`/licitacion/:id`)

### Descripción
Página de detalle completo de una licitación, con todos sus campos y la tabla de productos solicitados.

### Conexión API

**Request:**
```
GET /api/tenders/:id
Authorization: Bearer {token}
```

**Respuesta:**
```json
{
  "tender": {
    "IDOF": "2026LE-000001-0025700001",
    "APTIMEOF": "2026-02-15T08:00:00.000Z",
    "ENDTIMEOF": "2026-03-04T16:00:00.000Z",
    "STATUSOF": "En recepción de ofertas",
    "DESCOF": "Suministro de abarrotes...",
    "ESTMONTOOF": "4500000",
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

### Layout de la página

**Breadcrumb:** `Home / Búsqueda / Detalle Licitación`

**Encabezado:**
```
←  Detalle Licitación   Información general de esta oportunidad de negocio.
```
Botón `←` → `navigate(-1)` (volver a la página anterior)

**Sección superior — Información general (2 columnas):**

| Columna izquierda | Columna derecha |
|---|---|
| **ID:** `IDOF` | **Estado:** `STATUSOF` (badge) |
| **Descripción:** `DESCOF` | **Responsable:** — |
| **Monto disponible:** `ESTMONTOOF` | **Fecha Publicación:** `APTIMEOF` |
| **Plazo:** `PLAZOOF` | **Fecha Cierre:** `ENDTIMEOF` |

> Los campos sin dato disponible en la API mostrar `—`

**Sección inferior — Tabla de Items:**

Título: `Items`

| Columna | Campo API |
|---|---|
| Nombre | `NAMEPROD` |
| Código | `CODPROD` |
| Cantidad | `CANTIDADSOL` |
| Precio unitario | `PRECIOUNI` (si es `null`, mostrar `$ 0`) |

### Errores
- `404` → Mostrar mensaje: *"Licitación no encontrada."* + botón para volver

---

## Módulo 5: Catálogo de Productos (`/productos`)

### Descripción
Módulo de gestión de productos de la empresa. Permite ver, registrar y eliminar productos del perfil.

### UI principal

```
┌─────────────────────────────────────────────┐
│  [+ Nuevo producto]                              │
│                                                 │
│  ┌────────────┬────────────────┬──────────┐  │
│  │ Código     │ Nombre         │ Acción   │  │
│  ├────────────┼────────────────┼──────────┤  │
│  │ 80141...   │ Arroz blanco.. │ [🗑 Eliminar]│  │
│  └────────────┴────────────────┴──────────┘  │
└─────────────────────────────────────────────┘
```

### 5a. Cargar lista de productos

**Request:**
```
GET /api/empresa/products
Authorization: Bearer {token}
```

**Respuesta:**
```json
[
  { "IDPROD": 1042, "CODPROD": "8014170192163163", "NAMEPROD": "Arroz blanco grano largo 1kg" }
]
```

**Columnas de la tabla:**

| Columna | Campo API |
|---|---|
| Código | `CODPROD` |
| Nombre | `NAMEPROD` |
| Acción | Botón `Eliminar` (icono de papelera) |

---

### 5b. Flujo: Registrar nuevo producto

**Trigger:** Click en botón `+ Nuevo producto`

**Abrir modal con:**
1. Input de búsqueda con placeholder `Buscar por nombre o código...`
2. Mientras el usuario escribe (debounce 300ms), llamar:

```
GET /api/products/search?query={texto}
Authorization: Bearer {token}
```

3. Mostrar resultados en una lista scrolleable debajo del input (máx 5-8 items visibles):

```
┌──────────────────────────────┐
│ 🔍  Buscar por nombre o código │
├──────────────────────────────┤
│ Arroz blanco grano largo 1kg  │  ← hover highlight
│ Arroz integral 900g           │
│ Arroz parbolizado 1kg         │
└──────────────────────────────┘
```

4. Al **hacer click en un resultado**:
   - Limpiar el dropdown
   - Mostrar debajo del input: `Producto seleccionado: **{NAMEPROD}**`
   - Guardar internamente `selectedProdId = IDPROD` (NO mostrarlo al usuario)

5. Mostrar botón `Aceptar` (deshabilitado si no hay producto seleccionado)

6. Al click en `Aceptar`:

```
POST /api/empresa/products
Authorization: Bearer {token}
Content-Type: application/json

{ "prodId": {selectedProdId} }
```

7. Post-registro:
   - ✅ Éxito `201` → cerrar modal + recargar lista de productos + mostrar toast de éxito
   - ❌ Error `400` → mostrar mensaje de error dentro del modal

---

### 5c. Flujo: Eliminar producto

**Trigger:** Click en botón `Eliminar` (icono papelera) de una fila

**Abrir modal de confirmación:**

```
┌──────────────────────────────┐
│  ¿Eliminar producto?            │
│                               │
│  {NAMEPROD}                   │
│                               │
│  [Cancelar]   [Aceptar]       │
└──────────────────────────────┘
```

Guardar internamente `prodIdToDelete = IDPROD` al abrir el modal.

**Al click en `Aceptar`:**

```
DELETE /api/empresa/products/{prodIdToDelete}
Authorization: Bearer {token}
```

Post-eliminación:
- ✅ Éxito `200` → cerrar modal + recargar lista + toast de éxito
- ❌ Error `400` → mostrar error dentro del modal

---

## Interceptor Axios (Configuración global)

Crear un archivo `src/api/axios.js` con:

```js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
});

// Agregar token automáticamente a cada request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tender_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Redirigir a login si el token expiró
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('tender_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

---

## Estructura de carpetas sugerida

```
src/
├── api/
│   └── axios.js             # Instancia Axios con interceptores
├── components/
│   ├── Layout.jsx           # Sidebar + Header + Logout
│   ├── ProtectedRoute.jsx   # Guard de autenticación
│   ├── TenderTable.jsx      # Tabla reutilizable de licitaciones
│   └── Modal.jsx            # Modal genérico reutilizable
├── pages/
│   ├── Login.jsx
│   ├── Home.jsx
│   ├── Busqueda.jsx
│   ├── LicitacionDetalle.jsx
│   └── Productos.jsx
├── context/
│   └── AuthContext.jsx      # Estado global del token y empresa
└── App.jsx                  # Router principal
```

---

## Resumen de endpoints utilizados

| Módulo | Método | Endpoint | Auth |
|---|---|---|---|
| Login | POST | `/api/empresa/login` | ❌ |
| Logout | POST | `/api/empresa/logout` | ✅ |
| Home — sugeridos | GET | `/api/tenders` | ✅ |
| Búsqueda — tabla | GET | `/api/tenders` | ✅ |
| Detalle licitación | GET | `/api/tenders/:id` | ✅ |
| Lista productos empresa | GET | `/api/empresa/products` | ✅ |
| Buscar producto catálogo | GET | `/api/products/search?query=` | ✅ |
| Registrar producto | POST | `/api/empresa/products` | ✅ |
| Eliminar producto | DELETE | `/api/empresa/products/:prodId` | ✅ |
