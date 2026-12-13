// Rutas REST de productos: /api/products
import { Router } from 'express';
import { validateProduct } from '../validation.js';

export function productsRouter(store) {
  const router = Router();

  // GET /api/products?search=&category=&lowStock=true&sort=-price
  router.get('/', (req, res) => {
    const { search, category, lowStock, sort } = req.query;
    const products = store.list({ search, category, lowStock: lowStock === 'true', sort });
    res.json({ count: products.length, data: products });
  });

  // GET /api/products/stats — resumen del inventario
  router.get('/stats', (req, res) => {
    res.json(store.stats());
  });

  // GET /api/products/:id
  router.get('/:id', (req, res) => {
    const product = store.get(req.params.id);
    if (!product) return res.status(404).json({ error: 'Producto no encontrado.' });
    res.json(product);
  });

  // POST /api/products
  router.post('/', (req, res) => {
    const { data, errors } = validateProduct(req.body);
    if (errors.length) return res.status(400).json({ error: 'Datos inválidos.', details: errors });
    if (store.findBySku(data.sku)) {
      return res.status(409).json({ error: `Ya existe un producto con el SKU "${data.sku}".` });
    }
    res.status(201).json(store.create(data));
  });

  // PATCH /api/products/:id — actualización parcial
  router.patch('/:id', (req, res) => {
    if (!store.get(req.params.id)) return res.status(404).json({ error: 'Producto no encontrado.' });
    const { data, errors } = validateProduct(req.body, { partial: true });
    if (errors.length) return res.status(400).json({ error: 'Datos inválidos.', details: errors });
    const duplicate = data.sku && store.findBySku(data.sku);
    if (duplicate && duplicate.id !== req.params.id) {
      return res.status(409).json({ error: `Ya existe un producto con el SKU "${data.sku}".` });
    }
    res.json(store.update(req.params.id, data));
  });

  // POST /api/products/:id/movements — entrada o salida de stock
  router.post('/:id/movements', (req, res) => {
    const product = store.get(req.params.id);
    if (!product) return res.status(404).json({ error: 'Producto no encontrado.' });
    const { type, quantity } = req.body ?? {};
    if (!['in', 'out'].includes(type) || !Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ error: 'Envía "type" ("in" u "out") y "quantity" (entero mayor a 0).' });
    }
    if (type === 'out' && quantity > product.stock) {
      return res.status(400).json({ error: `Stock insuficiente. Disponible: ${product.stock}.` });
    }
    const stock = type === 'in' ? product.stock + quantity : product.stock - quantity;
    res.json(store.update(product.id, { stock }));
  });

  // DELETE /api/products/:id
  router.delete('/:id', (req, res) => {
    if (!store.remove(req.params.id)) return res.status(404).json({ error: 'Producto no encontrado.' });
    res.status(204).end();
  });

  return router;
}
