import * as model from '../models/components.js';

export function createComponent(req, res) {
  const component = model.createComponent(req.validatedComponent);
  res.status(201).json(component);
}
