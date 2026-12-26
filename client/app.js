const API = '/api/components';
const CATEGORIES = { cpu: 'Processor', gpu: 'Graphics card', motherboard: 'Motherboard', ram: 'Memory', storage: 'Storage', psu: 'Power supply', cooler: 'Cooler', case: 'Case' };

const $ = (id) => document.getElementById(id);
const form = $('form');
const build = {}; // one part per category
let editingId = null;

const money = (n) => `${Number(n).toLocaleString('ru-RU')} ₸`;

function el(tag, text, props = {}) {
  const node = Object.assign(document.createElement(tag), props);
  node.textContent = text;
  return node;
}

function showMessage(text) {
  $('message').textContent = text;
  $('message').hidden = !text;
}

// All server calls go through here
async function request(url, options) {
  const res = await fetch(url, options);
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request failed with status ${res.status}`);
  return data;
}

async function run(action) {
  showMessage('');
  try {
    await action();
  } catch (error) {
    showMessage(error.message);
  }
}

async function load() {
  const params = new URLSearchParams();
  if ($('search').value) params.set('search', $('search').value);
  if ($('filter').value) params.set('category', $('filter').value);
  const items = await request(`${API}?${params}`);
  $('list').replaceChildren(...items.map(row));
  if (!items.length) $('list').append(el('li', 'No parts found. Add one with the form.'));
}

function row(item) {
  const li = document.createElement('li');
  const info = document.createElement('div');
  info.append(el('strong', item.name), el('br', ''), el('small', `${CATEGORIES[item.category] ?? item.category}, ${money(item.price)}`));
  const add = el('button', 'Add to build', { onclick: () => { build[item.category] = item; renderBuild(); } });
  const edit = el('button', 'Edit', { className: 'ghost', onclick: () => run(() => startEdit(item.id)) });
  const del = el('button', 'Delete', { className: 'ghost', onclick: () => run(() => remove(item)) });
  li.append(info, add, edit, del);
  return li;
}

function renderBuild() {
  $('slots').replaceChildren(...Object.entries(CATEGORIES).map(([key, label]) => {
    const part = build[key];
    const slot = el('div', '', { className: part ? 'filled' : '' });
    slot.append(el('dt', label), el('dd', part ? `${part.name}, ${money(part.price)}` : 'Not chosen'));
    return slot;
  }));
  $('total').textContent = money(Object.values(build).reduce((sum, p) => sum + p.price, 0));
}

async function startEdit(id) {
  const item = await request(`${API}/${id}`);
  editingId = item.id;
  for (const field of ['name', 'category', 'price']) form.elements[field].value = item[field];
  $('formTitle').textContent = 'Edit part';
  $('cancel').hidden = false;
  form.elements.name.focus();
}

function resetForm() {
  editingId = null;
  form.reset();
  $('formTitle').textContent = 'Add a part';
  $('cancel').hidden = true;
}

async function remove(item) {
  await request(`${API}/${item.id}`, { method: 'DELETE' });
  if (build[item.category]?.id === item.id) delete build[item.category];
  if (editingId === item.id) resetForm();
  renderBuild();
  await load();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  run(async () => {
    const { name, category, price } = form.elements;
    const body = { name: name.value.trim(), category: category.value, price: price.value === '' ? null : Number(price.value) };
    const saved = await request(editingId === null ? API : `${API}/${editingId}`, {
      method: editingId === null ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    for (const key in build) if (build[key].id === saved.id) delete build[key];
    resetForm();
    renderBuild();
    await load();
  });
});

$('filter').append(new Option('All categories', ''));
for (const [value, label] of Object.entries(CATEGORIES)) {
  $('filter').append(new Option(label, value));
  form.elements.category.append(new Option(label, value));
}
$('cancel').onclick = resetForm;
$('search').oninput = () => run(load);
$('filter').onchange = () => run(load);
renderBuild();
run(load);
