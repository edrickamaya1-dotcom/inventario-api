# inventario-api

[![CI](https://github.com/edrickamaya1-dotcom/inventario-api/actions/workflows/ci.yml/badge.svg)](https://github.com/edrickamaya1-dotcom/inventario-api/actions/workflows/ci.yml)

API REST para manejar el inventario de un negocio pequeño, como una tienda de computación o una ferretería.
Permite registrar productos, entradas y salidas de stock, y ver qué productos están por agotarse.

Incluye un panel web sencillo en `public/` que usa la API, para probarla sin Postman.

![Panel web](docs/screenshot.jpg)

## Stack

- Node.js 20 o superior
- Express 5
- `node:test` para las pruebas, sin Jest ni Mocha
- GitHub Actions: corre las pruebas en Node 20, 22 y 24 en cada push

Los datos se guardan en `data/products.json` para no tener que instalar una base de datos.
Todo el acceso a datos está en `src/store.js`; para pasar a MySQL solo habría que reescribir ese archivo.

## Correr en local

```bash
git clone https://github.com/edrickamaya1-dotcom/inventario-api.git
cd inventario-api
npm install
npm run dev
```

El panel queda en http://localhost:3000 y la API en http://localhost:3000/api.

La primera vez se crea `data/products.json` con seis productos de ejemplo. Bórralo para empezar de cero.

```bash
npm test     # pruebas
npm start    # sin recarga automática
```

Variables opcionales: `PORT` (3000 por defecto) y `DATA_FILE`.

## Endpoints

| Método | Ruta | |
|---|---|---|
| GET | `/api/health` | estado del servidor |
| GET | `/api/products` | lista; acepta `search`, `category`, `lowStock=true` y `sort` |
| GET | `/api/products/stats` | totales, valor del inventario y unidades por categoría |
| GET | `/api/products/:id` | un producto |
| POST | `/api/products` | crear |
| PATCH | `/api/products/:id` | modificar uno o más campos |
| POST | `/api/products/:id/movements` | entrada (`in`) o salida (`out`) de stock |
| DELETE | `/api/products/:id` | eliminar |

`sort` acepta cualquier campo. Con un `-` adelante ordena de mayor a menor: `?sort=-price`.

### Ejemplos

```bash
# crear un producto (minStock es opcional, por defecto 5)
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Cámara web HD","sku":"CAM-001","category":"Accesorios","price":25.5,"stock":10}'

# vender 2 unidades
curl -X POST http://localhost:3000/api/products/<id>/movements \
  -H "Content-Type: application/json" \
  -d '{"type":"out","quantity":2}'

# productos con stock bajo, el más escaso primero
curl "http://localhost:3000/api/products?lowStock=true&sort=stock"
```

### Errores

Todos los errores responden con el mismo formato:

```json
{ "error": "Datos inválidos.", "details": ["\"price\" debe ser un número mayor o igual a 0."] }
```

- `400` datos inválidos, JSON mal formado o una salida mayor que el stock disponible
- `404` el producto no existe
- `409` ya hay un producto con ese SKU

## Estructura

```
src/
  server.js          arranca el servidor
  app.js             arma la app de Express: middlewares, rutas y manejo de errores
  store.js           lectura y escritura de datos
  validation.js      reglas de validación
  routes/products.js endpoints
  data/seed.js       productos de ejemplo
public/index.html    panel web
tests/               pruebas de integración
```

`app.js` no llama a `listen()`. Así las pruebas levantan la app en un puerto aleatorio con datos en memoria,
sin tocar el archivo real.

## Pendiente

- Pasar los datos a MySQL
- Autenticación con JWT
- Historial de movimientos por producto

## Licencia

MIT
