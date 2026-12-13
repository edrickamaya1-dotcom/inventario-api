// Configuración de la aplicación Express.
// Se separa de server.js para poder probar la app sin abrir un puerto real.
import express from 'express';
import { fileURLToPath } from 'node:url';
import { productsRouter } from './routes/products.js';

const publicDir = fileURLToPath(new URL('../public', import.meta.url));

export function createApp(store) {
  const app = express();

  app.use(express.json());

  // Registro simple de cada petición
  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      if (process.env.NODE_ENV !== 'test') {
        console.log(`${req.method} ${req.originalUrl} → ${res.statusCode} (${Date.now() - start} ms)`);
      }
    });
    next();
  });

  app.get('/api/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }));
  app.use('/api/products', productsRouter(store));

  // Panel web que consume la API
  app.use(express.static(publicDir));

  // Ruta no encontrada
  app.use('/api', (req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));

  // Manejo central de errores (incluye JSON mal formado)
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'El JSON enviado no es válido.' });
    }
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor.' });
  });

  return app;
}
