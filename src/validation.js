// Validación de datos de entrada para productos.
// Devuelve { data, errors }: si errors tiene elementos, la petición es inválida.

const FIELDS = {
  name: { type: 'string', min: 2, max: 100 },
  sku: { type: 'string', min: 3, max: 30 },
  category: { type: 'string', min: 2, max: 50 },
  price: { type: 'number', minValue: 0 },
  stock: { type: 'integer', minValue: 0 },
  minStock: { type: 'integer', minValue: 0 },
};

export function validateProduct(body, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!body || typeof body !== 'object') {
    return { data, errors: ['El cuerpo de la petición debe ser un objeto JSON.'] };
  }

  for (const [field, rule] of Object.entries(FIELDS)) {
    const value = body[field];

    if (value === undefined) {
      if (field === 'minStock' && !partial) data.minStock = 5; // valor por defecto
      else if (!partial) errors.push(`El campo "${field}" es obligatorio.`);
      continue;
    }

    if (rule.type === 'string') {
      if (typeof value !== 'string' || value.trim().length < rule.min || value.trim().length > rule.max) {
        errors.push(`"${field}" debe ser texto de ${rule.min} a ${rule.max} caracteres.`);
        continue;
      }
      data[field] = value.trim();
    } else {
      const isValidNumber = typeof value === 'number' && Number.isFinite(value);
      const isValidInteger = rule.type !== 'integer' || Number.isInteger(value);
      if (!isValidNumber || !isValidInteger || value < rule.minValue) {
        const kind = rule.type === 'integer' ? 'un número entero' : 'un número';
        errors.push(`"${field}" debe ser ${kind} mayor o igual a ${rule.minValue}.`);
        continue;
      }
      data[field] = rule.type === 'number' ? Math.round(value * 100) / 100 : value;
    }
  }

  if (partial && Object.keys(data).length === 0 && errors.length === 0) {
    errors.push('Envía al menos un campo para actualizar.');
  }

  return { data, errors };
}
