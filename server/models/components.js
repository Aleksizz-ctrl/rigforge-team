const components = [
  { id: 1, name: 'AMD Ryzen 5 7600', category: 'cpu', price: 85000 },
  { id: 2, name: 'Intel Core i5-14400F', category: 'cpu', price: 92000 },
  { id: 3, name: 'NVIDIA GeForce RTX 4060', category: 'gpu', price: 165000 },
  { id: 4, name: 'AMD Radeon RX 7600', category: 'gpu', price: 145000 },
  { id: 5, name: 'MSI B650M PRO-VDH WIFI', category: 'motherboard', price: 72000 },
  { id: 6, name: 'Kingston Fury Beast 16GB DDR5', category: 'ram', price: 22000 },
  { id: 7, name: 'Samsung 990 EVO 1TB', category: 'storage', price: 39000 },
  { id: 8, name: 'DeepCool PK650D 650W', category: 'psu', price: 28000 },
  { id: 9, name: 'DeepCool AK400', category: 'cooler', price: 14500 },
  { id: 10, name: 'DeepCool CC560', category: 'case', price: 27000 }
];

let nextId = Math.max(...components.map((component) => component.id)) + 1;

export function getAllComponents({ search = '', category = '' } = {}) {
  const normalizedSearch = search.trim().toLowerCase();
  return components.filter((component) =>
    component.name.toLowerCase().includes(normalizedSearch) &&
    (!category || component.category === category)
  );
}

export function getComponentById(id) {
  return components.find((component) => component.id === id) ?? null;
}

export function createComponent({ name, category, price }) {
  const component = { id: nextId++, name, category, price };
  components.push(component);
  return component;
}

export function updateComponent(id, { name, category, price }) {
  const index = components.findIndex((component) => component.id === id);
  if (index === -1) return null;
  components[index] = { id, name, category, price };
  return components[index];
}

export function deleteComponent(id) {
  const index = components.findIndex((component) => component.id === id);
  if (index === -1) return false;
  components.splice(index, 1);
  return true;
}
