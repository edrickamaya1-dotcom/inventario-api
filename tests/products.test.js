// Pruebas de la API con el test runner nativo de Node.js (node --test).
// Se levanta la app en un puerto aleatorio con datos en memoria.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { createStore } from '../src/store.js';

process.env.NODE_ENV = 'test';
let server;
let base;

const sample = { name: 'Cámara web HD', sku: 'CAM-001', category: 'Accesorios', price: 25.5, stock: 10, minStock: 3 };

const api = async (path, options = {}) => {
  const res = await fetch(base + path, { headers: { 'Content-Type': 'application/json' }, ...options });
  const body = res.status === 204 ? null : await res.json();
  return { status: res.status, body };
};

before(async () => {
  const app = createApp(createStore());
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://localhost:${server.address().port}`;
});

after(() => server.close());

test('GET /api/health responde ok', async () => {
  const { status, body } = await api('/api/health');
  assert.equal(status, 200);
  assert.equal(body.status, 'ok');
});

test('crea, lee, actualiza y elimina un producto (CRUD)', async () => {
  const created = await api('/api/products', { method: 'POST', body: JSON.stringify(sample) });
  assert.equal(created.status, 201);
  assert.ok(created.body.id);

  const read = await api(`/api/products/${created.body.id}`);
  assert.equal(read.body.name, sample.name);

  const updated = await api(`/api/products/${created.body.id}`, { method: 'PATCH', body: JSON.stringify({ price: 30 }) });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.price, 30);

  const removed = await api(`/api/products/${created.body.id}`, { method: 'DELETE' });
  assert.equal(removed.status, 204);

  const missing = await api(`/api/products/${created.body.id}`);
  assert.equal(missing.status, 404);
});

test('rechaza datos inválidos con 400 y detalles', async () => {
  const { status, body } = await api('/api/products', { method: 'POST', body: JSON.stringify({ name: 'X', price: -1 }) });
  assert.equal(status, 400);
  assert.ok(body.details.length >= 3);
});

test('rechaza JSON mal formado', async () => {
  const { status } = await api('/api/products', { method: 'POST', body: '{ esto no es json' });
  assert.equal(status, 400);
});

test('no permite SKU duplicados (409)', async () => {
  const product = { ...sample, sku: 'DUP-001' };
  await api('/api/products', { method: 'POST', body: JSON.stringify(product) });
  const { status } = await api('/api/products', { method: 'POST', body: JSON.stringify(product) });
  assert.equal(status, 409);
});

test('registra entradas y salidas de stock', async () => {
  const { body: p } = await api('/api/products', { method: 'POST', body: JSON.stringify({ ...sample, sku: 'MOV-001', stock: 5 }) });

  const entrada = await api(`/api/products/${p.id}/movements`, { method: 'POST', body: JSON.stringify({ type: 'in', quantity: 3 }) });
  assert.equal(entrada.body.stock, 8);

  const salida = await api(`/api/products/${p.id}/movements`, { method: 'POST', body: JSON.stringify({ type: 'out', quantity: 6 }) });
  assert.equal(salida.body.stock, 2);

  const sinStock = await api(`/api/products/${p.id}/movements`, { method: 'POST', body: JSON.stringify({ type: 'out', quantity: 99 }) });
  assert.equal(sinStock.status, 400);
});

test('filtra por búsqueda y stock bajo, y calcula estadísticas', async () => {
  await api('/api/products', { method: 'POST', body: JSON.stringify({ ...sample, name: 'Router WiFi', sku: 'RTR-001', stock: 1, minStock: 5 }) });

  const search = await api('/api/products?search=router');
  assert.equal(search.body.count, 1);

  const low = await api('/api/products?lowStock=true');
  assert.ok(low.body.data.every((p) => p.stock <= p.minStock));

  const stats = await api('/api/products/stats');
  assert.ok(stats.body.totalProducts >= 1);
  assert.equal(typeof stats.body.inventoryValue, 'number');
});
