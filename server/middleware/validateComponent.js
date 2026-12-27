const ALLOWED_CATEGORIES = new Set([
  'cpu', 'gpu', 'motherboard', 'ram', 'storage', 'psu', 'cooler', 'case'
]);

export default function validateComponent(req, res, next) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ message: 'Expected a JSON object with name, category and price.' });
  }

  const { name, category, price } = req.body;
  const errors = [];

  if (typeof name !== 'string' || name.trim().length === 0) {
    errors.push('Name is required and must be a non-empty string.');
  }
  if (typeof category !== 'string' || !ALLOWED_CATEGORIES.has(category)) {
    errors.push(`Category must be one of: ${[...ALLOWED_CATEGORIES].join(', ')}.`);
  }
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
    errors.push('Price must be a non-negative number.');
  }

  if (errors.length) {
    return res.status(400).json({ message: 'Validation failed.', errors });
  }
  req.validatedComponent = { name: name.trim(), category, price };
  next();
}
