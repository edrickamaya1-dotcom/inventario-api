// Punto de entrada: crea el almacenamiento y levanta el servidor.
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { createStore } from './store.js';
import { seedProducts } from './data/seed.js';

const PORT = process.env.PORT || 3000;
const DATA_FILE = process.env.DATA_FILE || fileURLToPath(new URL('../data/products.json', import.meta.url));

const store = createStore({ file: DATA_FILE, seed: seedProducts });
const app = createApp(store);

app.listen(PORT, () => {
  console.log(`✅ Inventario API corriendo en http://localhost:${PORT}`);
  console.log(`   Panel web: http://localhost:${PORT}  ·  API: http://localhost:${PORT}/api/products`);
});
