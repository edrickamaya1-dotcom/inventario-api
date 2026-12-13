// Almacenamiento simple de productos.
// Guarda los datos en un archivo JSON para no depender de una base de datos externa.
// Si se crea sin archivo (por ejemplo en los tests), trabaja solo en memoria.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { randomUUID } from 'node:crypto';

export function createStore({ file = null, seed = [] } = {}) {
  let products = [];

  if (file && existsSync(file)) {
    products = JSON.parse(readFileSync(file, 'utf8'));
  } else {
    products = seed.map((p) => ({ id: randomUUID(), createdAt: new Date().toISOString(), ...p }));
    save();
  }

  function save() {
    if (!file) return;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(products, null, 2));
  }

  return {
    list({ search, category, lowStock, sort } = {}) {
      let result = [...products];
      if (search) {
        const q = search.toLowerCase();
        result = result.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
      }
      if (category) result = result.filter((p) => p.category.toLowerCase() === category.toLowerCase());
      if (lowStock) result = result.filter((p) => p.stock <= p.minStock);
      if (sort) {
        const desc = sort.startsWith('-');
        const key = desc ? sort.slice(1) : sort;
        result.sort((a, b) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0) * (desc ? -1 : 1));
      }
      return result;
    },

    get(id) {
      return products.find((p) => p.id === id) ?? null;
    },

    findBySku(sku) {
      return products.find((p) => p.sku.toLowerCase() === sku.toLowerCase()) ?? null;
    },

    create(data) {
      const product = { id: randomUUID(), createdAt: new Date().toISOString(), ...data };
      products.push(product);
      save();
      return product;
    },

    update(id, data) {
      const product = this.get(id);
      if (!product) return null;
      Object.assign(product, data, { updatedAt: new Date().toISOString() });
      save();
      return product;
    },

    remove(id) {
      const index = products.findIndex((p) => p.id === id);
      if (index === -1) return false;
      products.splice(index, 1);
      save();
      return true;
    },

    stats() {
      const totalValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
      const categories = {};
      for (const p of products) categories[p.category] = (categories[p.category] || 0) + p.stock;
      return {
        totalProducts: products.length,
        totalUnits: products.reduce((sum, p) => sum + p.stock, 0),
        inventoryValue: Math.round(totalValue * 100) / 100,
        lowStockCount: products.filter((p) => p.stock <= p.minStock).length,
        unitsByCategory: categories,
      };
    },
  };
}
