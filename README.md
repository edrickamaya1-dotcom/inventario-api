# 📦 Inventario API

API REST para controlar el inventario de un pequeño negocio: productos, entradas y salidas de stock, alertas de stock bajo y estadísticas.
Hecha con **Node.js y Express**, con **pruebas automáticas** e **integración continua** en GitHub Actions.
Incluye un **panel web** que consume la API.

> *REST API for small-business inventory management, built with Node.js and Express, with automated tests and CI.*

![CI](https://github.com/edrickamaya1-dotcom/inventario-api/actions/workflows/ci.yml/badge.svg)

---

## ✨ Funcionalidades

- CRUD completo de productos (crear, listar, ver, actualizar y eliminar)
- Búsqueda por nombre o SKU, filtro por categoría y por stock bajo, y ordenamiento
- Registro de **entradas y salidas** de stock, sin permitir stock negativo
- **Estadísticas**: valor total del inventario, unidades por categoría y productos con stock bajo
- **Validación** de datos con mensajes de error claros y códigos HTTP correctos (400, 404, 409)
- Manejo central de errores, incluido el JSON mal formado
- Datos guardados en un archivo JSON, así que no necesita instalar una base de datos
- Panel web en `public/` que usa la API con `fetch`

## 🛠️ Tecnologías

| Área | Herramienta |
|---|---|
| Entorno | Node.js 20+ |
| Framework | Express 5 |
| Pruebas | Test runner nativo de Node (`node:test`) |
| CI | GitHub Actions (Node 20, 22 y 24) |
| Frontend del panel | HTML, CSS y JavaScript |

## 🏗️ Arquitectura

```
src/
├── server.js          # Punto de entrada: levanta el servidor
├── app.js             # Configura Express (middlewares, rutas, errores)
├── store.js           # Capa de datos (archivo JSON o memoria)
├── validation.js      # Reglas de validación de productos
├── routes/
│   └── products.js    # Endpoints /api/products
└── data/
    └── seed.js        # Productos de ejemplo
public/
└── index.html         # Panel web que consume la API
tests/
└── products.test.js   # Pruebas de integración de la API
```

`app.js` está separado de `server.js` para poder probar la aplicación sin abrir un puerto fijo.
`store.js` aísla el acceso a datos: si después se cambia a **MySQL**, solo hay que reemplazar ese archivo.

## 🚀 Cómo ejecutarlo

```bash
git clone https://github.com/edrickamaya1-dotcom/inventario-api.git
cd inventario-api
npm install
npm run dev
```

Abre **http://localhost:3000** para ver el panel, o usa la API en `http://localhost:3000/api/products`.

| Script | Qué hace |
|---|---|
| `npm start` | Inicia el servidor |
| `npm run dev` | Inicia el servidor y lo reinicia al guardar cambios |
| `npm test` | Ejecuta las pruebas |

Variables de entorno opcionales: `PORT` (por defecto `3000`) y `DATA_FILE` (ruta del archivo de datos).

## 📖 Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/health` | Estado del servidor |
| `GET` | `/api/products` | Lista productos. Filtros: `search`, `category`, `lowStock=true`, `sort` (ej. `-price`) |
| `GET` | `/api/products/stats` | Estadísticas del inventario |
| `GET` | `/api/products/:id` | Ver un producto |
| `POST` | `/api/products` | Crear un producto |
| `PATCH` | `/api/products/:id` | Actualizar uno o varios campos |
| `POST` | `/api/products/:id/movements` | Registrar entrada (`in`) o salida (`out`) de stock |
| `DELETE` | `/api/products/:id` | Eliminar un producto |

### Ejemplos

Crear un producto:

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Cámara web HD","sku":"CAM-001","category":"Accesorios","price":25.5,"stock":10,"minStock":3}'
```

Respuesta `201 Created`:

```json
{
  "id": "6f1c2e0a-...",
  "createdAt": "2026-12-13T15:00:00.000Z",
  "name": "Cámara web HD",
  "sku": "CAM-001",
  "category": "Accesorios",
  "price": 25.5,
  "stock": 10,
  "minStock": 3
}
```

Registrar una salida de 2 unidades:

```bash
curl -X POST http://localhost:3000/api/products/<id>/movements \
  -H "Content-Type: application/json" \
  -d '{"type":"out","quantity":2}'
```

Error de validación (`400 Bad Request`):

```json
{
  "error": "Datos inválidos.",
  "details": ["\"price\" debe ser un número mayor o igual a 0."]
}
```

## ✅ Pruebas

```bash
npm test
```

Las pruebas cubren el CRUD completo, la validación, los SKU duplicados, el JSON inválido, los movimientos de stock, los filtros y las estadísticas.

## 🔮 Próximas mejoras

- Guardar los datos en MySQL
- Autenticación con JWT
- Documentación interactiva con Swagger

## 📄 Licencia

[MIT](LICENSE)

---

Hecho por **Edrick Amaya** · [GitHub](https://github.com/edrickamaya1-dotcom) · [LinkedIn](https://linkedin.com/in/edrick-xavier-amaya-iraheta-5758aa3a1)
