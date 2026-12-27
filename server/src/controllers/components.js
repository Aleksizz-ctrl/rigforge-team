import * as model from '../models/components.js';

export function listComponents(req, res) {
  const { search = '', category = '' } = req.query;
  if (typeof search !== 'string' || typeof category !== 'string') {
    return res.status(400).json({
      message: 'Search and category query parameters must be strings.'
    });
  }
  res.json(model.getAllComponents({ search, category }));
}

export function getComponent(req, res) {
  const component = model.getComponentById(req.componentId);
  if (!component) return res.status(404).json({ message: 'Component not found.' });
  res.json(component);
}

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
