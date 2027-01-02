const $ = id => document.getElementById(id);
const api = '/api/components';
const fields = $('form').elements;
const limit = 5;
const labels = {cpu:'Processor',gpu:'Graphics card',motherboard:'Motherboard',ram:'Memory',storage:'Storage',psu:'Power supply',cooler:'Cooler',case:'Case'};
const build = new Map();
let legacy, categories, makers, page = 1, version = 0, editing = null, rate;
const money = n => Number(n).toLocaleString('ru-RU') + ' ₸';
const dollars = n => rate ? '≈ $' + (n / rate).toFixed(2) : '';
const key = item => String(item.category_id ?? item.category);
const categoryName = item => categories.find(c => String(c.id) === key(item))?.name || item.category;
const node = (tag, text = '', cls = '') => {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = cls;
  return element;
};

async function request(url, method = 'GET', body) {
  const response = await fetch(url, {
    method,
    ...(body && {headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)})
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw Error(data?.errors?.join?.(' ') || data?.message || 'Request failed (' + response.status + ')');
  return data;
}

async function run(action) {
  $('message').hidden = true;
  try { await action(); }
  catch (error) {
    $('message').textContent = error.message;
    $('message').hidden = false;
  }
}

function button(text, action, cls = 'link') {
  const b = node('button', text, cls);
  b.onclick = () => run(action);
  return b;
}

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const path = document.createElementNS(svg.namespaceURI,'path');
  svg.setAttribute('viewBox','0 0 32 32');
  svg.setAttribute('aria-hidden','true');
  const shapes = [
    [/gpu|graphics/i,'M2 7h28v17H2zM6 24v3h12v-3M14 15a4 4 0 1 1-8 0 4 4 0 1 1 8 0M26 15a4 4 0 1 1-8 0 4 4 0 1 1 8 0'],
    [/memory|ram/i,'M2 9h28v13H2zM6 13h4v5H6zM14 13h4v5h-4zM22 13h4v5h-4zM6 25h12m4 0h5'],
    [/case|board|storage/i,'M6 2h20v28H6zM10 6h12M10 10h5v5h-5zM20 10v8M10 22h12m-12 4h9'],
    [/cool|power|psu/i,'M3 3h26v26H3zM26 16a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 16Q9 11 16 6M16 16q7 5 0 10M16 16q5-7 10 0M16 16q-5 7-10 0']
  ];
  path.setAttribute('d',shapes.find(([re]) => re.test(name))?.[1] ||
    'M6 6h20v20H6zM11 11h10v10H11zM11 2v4m5-4v4m5-4v4M11 26v4m5-4v4m5-4v4M2 11h4m-4 5h4m-4 5h4M26 11h4m-4 5h4m-4 5h4');
  svg.append(path);
  return svg;
}

function renderBuild() {
  $('slots').replaceChildren();
  $('progress').replaceChildren();
  let sum = 0;
  for (const c of categories) {
    const id = String(c.id);
    const part = build.get(id);
    const slot = node('div');
    const value = node('dd', part?.name);
    if (part) {
      sum += Number(part.price);
      const remove = button('×', () => { build.delete(id); renderBuild(); });
      remove.setAttribute('aria-label', 'Remove ' + part.name + ' from build');
      value.append(remove);
    }
    slot.append(node('dt',c.name), value);
    $('slots').append(slot);
    $('progress').append(node('i','',part ? 'on' : ''));
  }
  $('count').textContent = build.size + ' of ' + categories.length + ' slots filled';
  $('clear').disabled = !build.size;
  $('total').textContent = money(sum);
  $('usd').textContent = dollars(sum);
  document.querySelectorAll('[data-part]').forEach(b => {
    const selected = String(build.get(b.dataset.slot)?.id) === b.dataset.part;
    b.textContent = selected ? '✓ Added' : build.has(b.dataset.slot) ? 'Replace' : '+ Add';
    b.classList.toggle('chosen',selected);
    b.setAttribute('aria-pressed',selected);
  });
}

function row(item) {
  const li = node('li');
  const info = node('div','','info');
  const category = categoryName(item);
  const maker = item.manufacturer || makers.find(m => m.id == item.manufacturer_id)?.name;
  info.append(node('strong',item.name),node('small',[category,maker].filter(Boolean).join(' · ')));
  const price = node('div','','price');
  price.dataset.price = item.price;
  price.append(node('strong',money(item.price)),node('small',dollars(item.price)));
  const id = key(item);
  const add = button('+ Add', () => {
    if (build.get(id)?.id === item.id) build.delete(id);
    else build.set(id,item);
    renderBuild();
  },'');
  add.dataset.slot = id;
  add.dataset.part = item.id;
  const menu = node('details');
  const toggle = node('summary','•••');
  toggle.setAttribute('aria-label','Manage ' + item.name);
  const actions = node('div');
  actions.append(button('Edit',async () => {
    menu.open = false;
    openForm(await request(api + '/' + item.id));
  }),button('Delete',async () => {
    menu.open = false;
    if (!confirm('Delete ' + item.name + ' from the catalog?')) return;
    await request(api + '/' + item.id,'DELETE');
    if (build.get(id)?.id === item.id) build.delete(id);
    renderBuild();
    await load();
  }));
  menu.append(toggle,actions);
  li.append(icon(category), info, price, add, menu);
  return li;
}

async function load() {
  const token = ++version;
  const params = new URLSearchParams({page,limit});
  const search = $('search').value.trim();
  if (search) params.set('search',search);
  if ($('filter').value) params.set(legacy ? 'category' : 'category_id',$('filter').value);
  const result = await request(api + '?' + params);
  if (token !== version) return;
  if (!categories) {
    legacy = Array.isArray(result);
    if (legacy) {
      categories = Object.entries(labels).map(([id,name]) => ({id,name}));
      makers = [];
    } else {
      const options = async url => {
        const r = await request(url);
        return Array.isArray(r) ? r : r.data;
      };
      const lists = await Promise.all([options('/api/categories'),options('/api/manufacturers')]);
      if (token !== version) return;
      [categories,makers] = lists;
    }
    for (const c of categories) {
      $('filter').add(new Option(c.name,c.id));
      fields.category.add(new Option(c.name,c.id));
    }
    for (const m of makers) fields.manufacturer.add(new Option(m.name,m.id));
    $('maker').hidden = fields.manufacturer.disabled = legacy;
    fields.manufacturer.required = !legacy;
    $('new').disabled = false;
  }
  const total = Number(legacy ? result.length : result.total);
  const pages = Math.max(1,Math.ceil(total / limit));
  if (page > pages) { page = pages; return load(); }
  const items = legacy ? result.slice((page-1)*limit,page*limit) : result.data;
  $('list').replaceChildren(...items.map(row));
  if (!items.length) $('list').append(node('li','No matching parts. Try another search or add a part.'));
  $('pageInfo').textContent = total + ' parts · Page ' + page + ' of ' + pages;
  $('prev').disabled = page <= 1;
  $('next').disabled = page >= pages;
  renderBuild();
}

function openForm(item) {
  editing = item?.id ?? null;
  $('form').reset();
  $('title').textContent = item ? 'Edit part' : 'Add a part';
  $('error').textContent = '';
  if (item) {
    fields.name.value = item.name;
    fields.price.value = item.price;
    fields.category.value = key(item);
    if (!legacy) fields.manufacturer.value = item.manufacturer_id;
  }
  $('editor').showModal();
}

$('form').onsubmit = async event => {
  event.preventDefault();
  const body = {name:fields.name.value.trim(),price:Number(fields.price.value)};
  if (!body.name) { $('error').textContent = 'Enter a name.'; return; }
  if (legacy) body.category = fields.category.value;
  else {
    body.category_id = Number(fields.category.value);
    body.manufacturer_id = Number(fields.manufacturer.value);
  }
  $('save').disabled = true;
  try {
    const saved = await request(editing === null ? api : api + '/' + editing,editing === null ? 'POST' : 'PUT',body);
    for (const [id,part] of build) {
      if (part.id === editing) {
        build.delete(id);
        build.set(key(saved),saved);
        break;
      }
    }
    $('editor').close();
    renderBuild();
    await run(load);
  } catch (err) { $('error').textContent = err.message; }
  finally { $('save').disabled = false; }
};

$('new').onclick = () => openForm();
$('cancel').onclick = () => $('editor').close();
$('clear').onclick = () => { build.clear(); renderBuild(); };
$('prev').onclick = () => { page--; run(load); };
$('next').onclick = () => { page++; run(load); };
$('filter').onchange = () => { page = 1; run(load); };
let timer;
$('search').oninput = () => {
  clearTimeout(timer);
  timer = setTimeout(() => { page = 1; run(load); },250);
};
document.addEventListener('click',e => {
  document.querySelectorAll('details[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; });
});

async function init() {
  await load();
  if (legacy) return;
  try {
    const result = await request('/api/exchange-rate');
    if (!(Number(result.rate) > 0)) throw Error();
    rate = Number(result.rate);
    const source = node('a','ExchangeRate-API');
    source.href = 'https://www.exchangerate-api.com/';
    $('rate').replaceChildren('1 USD = ' + money(rate) + ' · ',source);
    document.querySelectorAll('.price').forEach(p => {
      p.lastChild.textContent = dollars(p.dataset.price);
    });
    renderBuild();
  } catch { $('rate').textContent = 'USD unavailable · KZT'; }
}
run(init);
