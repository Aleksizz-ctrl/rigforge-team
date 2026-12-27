import * as model from '../models/components.js';

export function createComponent(req, res) {
  const component = model.createComponent(req.validatedComponent);
  res.status(201).json(component);
}

export function updateComponent(req, res) {
  const component = model.updateComponent(req.componentId, req.validatedComponent);
  if (!component) return res.status(404).json({ message: 'Component not found.' });
  res.status(200).json(component);
}

export function deleteComponent(req, res) {
  if (!model.deleteComponent(req.componentId)) {
    return res.status(404).json({ message: 'Component not found.' });
  }
  res.status(204).end();
}
