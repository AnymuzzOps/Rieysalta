import { categories, cities, gallery, inventory, reviews } from './catalog.js';

const query = new URLSearchParams(location.search);
const whatsapp = 'https://wa.me/56945380771';
const catalog = document.querySelector('[data-catalog]');
const form = document.querySelector('#quote-form');
const dialog = document.querySelector('#details-dialog');
const menu = document.querySelector('.menu');
const navigation = document.querySelector('#navigation');
const number = new Intl.NumberFormat('es-CL');
const categoryById = new Map(categories.map(category => [category.id, category]));

function node(tag, { className, text, attrs = {} } = {}, ...children) {
  const result = document.createElement(tag);
  if (className) result.className = className;
  if (text !== undefined) result.textContent = text;
  for (const [key, value] of Object.entries(attrs)) result.setAttribute(key, value);
  result.append(...children);
  return result;
}

function photo(id, alt, lazy = true) {
  return node('img', { attrs: { src: `assets/${id}.webp`, alt, width: '640', height: '480', loading: lazy ? 'lazy' : 'eager', decoding: 'async' } });
}

function action(text, handler, className = 'btn light') {
  const button = node('button', { className, text, attrs: { type: 'button' } });
  button.addEventListener('click', handler);
  return button;
}

function readSelection() {
  try { return JSON.parse(sessionStorage.getItem('rys-selection')) || {}; }
  catch { return {}; }
}

const saved = readSelection();
const selection = Object.fromEntries(Object.keys(cities).map(city => [
  city, new Set(Array.isArray(saved[city]) ? saved[city].filter(id => inventory[city].some(product => product.id === id)) : []),
]));
let city = Object.hasOwn(cities, query.get('ciudad')) ? query.get('ciudad') :
  Object.hasOwn(cities, saved.city) ? saved.city : '';

function persist() {
  try { sessionStorage.setItem('rys-selection', JSON.stringify({ city, santiago: [...selection.santiago], pucon: [...selection.pucon] })); }
  catch { /* Selection remains available on this page. */ }
}

function quoteURL(targetCity) {
  const params = new URLSearchParams();
  if (targetCity) {
    params.set('ciudad', targetCity);
    for (const id of selection[targetCity]) params.append('juego', id);
  }
  return `./${params.size ? '?' + params : ''}#cotizar`;
}

if (city) {
  for (const id of query.getAll('juego')) {
    if (inventory[city].some(product => product.id === id)) selection[city].add(id);
  }
}

function updateSelection() {
  persist();
  document.querySelectorAll('[data-quote-link]').forEach(link => { link.href = quoteURL(city); });
  const count = catalog?.querySelector('[data-count]');
  if (count) {
    const total = city ? selection[city].size : 0;
    count.textContent = total === 1 ? '1 juego seleccionado' : `${total} juegos seleccionados`;
  }
  const list = form?.querySelector('[data-selection]');
  if (!list) return;
  list.replaceChildren();
  const products = inventory[city]?.filter(product => selection[city].has(product.id)) ?? [];
  if (!products.length) {
    list.append(node('p', { className:'fine', text:'Puedes cotizar sin elegir juegos o agregarlos desde el catálogo.' }));
    return;
  }
  const chips = node('ul', { className:'selection' });
  for (const product of products) {
    const remove = action(`${product.name} ×`, () => {
      selection[city].delete(product.id);
      updateSelection();
      (list.querySelector('button') || form.elements.city).focus();
    }, '');
    remove.setAttribute('aria-label', `Quitar ${product.name}`);
    chips.append(node('li', {}, remove));
  }
  list.append(node('strong', { text:'Juegos de interés' }), chips);
}

function setMenu(open) {
  menu?.setAttribute('aria-expanded', String(open));
  navigation?.classList.toggle('open', open);
}
menu?.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
navigation?.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('click', event => { if (!event.target.closest('.nav')) setMenu(false); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const formatSize = size => `${size.map(value => number.format(value)).join(' × ')} m`;

function productFacts(product) {
  return [
    ['Edad recomendada', product.age],
    ['Largo × ancho × alto', product.size && formatSize(product.size)],
    ['Modalidad', product.modes],
    ['Requisitos de instalación', product.requirements || 'Consultar detalles'],
    ['Precio', product.confirmedPrice ? `$${number.format(product.confirmedPrice)} + IVA` : 'Consultar tarifa vigente'],
    ['Traslado', 'Consultar costo según sector o comuna'],
  ].filter(([, value]) => value);
}

function selectionButton(product, productCity) {
  const control = action('', () => {
    if (selection[productCity].has(product.id)) selection[productCity].delete(product.id);
    else selection[productCity].add(product.id);
    city = productCity;
    if (form) form.elements.city.value = city;
    updateSelection();
    syncSelectionButtons(product.id, productCity);
  }, 'btn dark');
  control.dataset.productId = product.id;
  control.dataset.productCity = productCity;
  updateSelectionButton(control, product.id, productCity);
  return control;
}

function updateSelectionButton(button, id, productCity) {
  const active = selection[productCity].has(id);
  button.textContent = active ? 'Quitar de cotización' : 'Agregar a cotización';
  button.setAttribute('aria-pressed', String(active));
}

function syncSelectionButtons(id, productCity) {
  document.querySelectorAll('[data-product-id]').forEach(button => {
    if (button.dataset.productId === id && button.dataset.productCity === productCity) updateSelectionButton(button, id, productCity);
  });
}

function openDetail(product, productCity) {
  const target = dialog.querySelector('[data-detail]');
  target.replaceChildren(node('h2', { text:product.name, attrs:{ id:'detail-title' } }));
  if (product.images?.length) {
    let index = 0;
    const image = photo(product.images[0], product.name, false);
    const status = node('p', { className:'fine', attrs:{ role:'status' } });
    const changeImage = step => {
      index = (index + step + product.images.length) % product.images.length;
      image.src = `assets/${product.images[index]}.webp`;
      image.alt = `${product.name}, fotografía ${index + 1}`;
      status.textContent = `Foto ${index + 1} de ${product.images.length}`;
    };
    target.append(image);
    if (product.images.length > 1) {
      changeImage(0);
      target.append(node('div', { className:'actions' }, action('Foto anterior', () => changeImage(-1)), action('Foto siguiente', () => changeImage(1))), status);
    }
  }
  if (product.description) target.append(node('p', { text:product.description }));
  const details = node('dl');
  for (const [label, value] of productFacts(product)) details.append(node('dt', { text:label }), node('dd', { text:value }));
  target.append(details, selectionButton(product, productCity));
  dialog.showModal();
}

dialog?.querySelector('[data-close]').addEventListener('click', () => dialog.close());

function productCard(product, productCity, selectable) {
  const category = categoryById.get(product.category);
  const article = node('article', { className:`product ${product.category === 'packs' ? 'pack-card' : ''}` });
  article.append(product.images?.length
    ? photo(product.images[0], product.category === 'packs' ? `Equipamiento del pack ${product.name}` : product.name)
    : node('div', { className:`product-art tone-${categories.indexOf(category) % 4}`, attrs:{ 'aria-hidden':'true' } }, node('span', { className:'product-mark', text:category.icon })));
  const title = node('h3', { text:product.name });
  const body = node('div', { className:'product-content' }, node('p', { className:'eyebrow', text:`${category.name} · ${cities[productCity]}` }), title);
  if (product.age || product.size) body.append(node('p', { text:[product.age, product.size && formatSize(product.size)].filter(Boolean).join(' · ') }));
  if (product.description) body.append(node('p', { text:product.description }));
  const buttons = node('div', { className:'actions' }, action('Ver ficha', () => openDetail(product, productCity)));
  if (selectable) buttons.append(selectionButton(product, productCity));
  body.append(buttons);
  article.append(body);
  return article;
}

const categoryGrid = document.querySelector('[data-categories]');
if (categoryGrid) {
  for (const [index, category] of categories.slice(0, 8).entries()) {
    const tile = node('a', { className:`category tone-${index % 4}`, attrs:{ href:`catalogo.html?categoria=${category.id}` } });
    if (category.photo) tile.append(photo(category.photo, ''));
    else tile.append(node('b', { text:category.icon, attrs:{ 'aria-hidden':'true' } }));
    tile.append(node('span', { text:category.name }));
    categoryGrid.append(tile);
  }
}

for (const [selector, flag] of [['[data-featured]', 'featured'], ['[data-packs]', 'promo']]) {
  const grid = document.querySelector(selector);
  if (grid) grid.append(...inventory.pucon.filter(product => product[flag]).map(product => productCard(product, 'pucon', false)));
}

const galleryGrid = document.querySelector('[data-gallery]');
if (galleryGrid) {
  for (const item of gallery) {
    const preview = action('', () => {
      const target = dialog.querySelector('[data-detail]');
      target.replaceChildren(node('h2', { text:item.label, attrs:{ id:'detail-title' } }), photo(item.photo, item.label, false));
      dialog.showModal();
    }, 'gallery-button');
    preview.setAttribute('aria-label', `Ampliar: ${item.label}`);
    preview.append(photo(item.photo, item.label));
    galleryGrid.append(preview);
  }
}

const reviewGrid = document.querySelector('[data-reviews]');
if (reviewGrid && reviews.length) {
  reviewGrid.closest('section').hidden = false;
  for (const review of reviews) reviewGrid.append(node('blockquote', {}, node('p', { text:review.text }), node('cite', { text:review.author })));
}

function normalize(text) {
  return text.toLocaleLowerCase('es-CL').normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

if (catalog) {
  const cityFilter = catalog.querySelector('[name=city]');
  const categoryFilter = catalog.querySelector('[name=category]');
  const search = catalog.querySelector('[name=search]');
  const results = catalog.querySelector('[data-results]');
  cityFilter.value = city;
  categoryFilter.append(node('option', { text:'Todas las categorías', attrs:{ value:'' } }));
  for (const category of categories) categoryFilter.append(node('option', { text:category.name, attrs:{ value:category.id } }));
  if (categoryById.has(query.get('categoria'))) categoryFilter.value = query.get('categoria');

  function render() {
    city = cityFilter.value;
    const category = categoryFilter.value;
    const term = normalize(search.value.trim());
    const list = (inventory[city] ?? []).filter(product =>
      (!category || product.category === category) &&
      normalize(`${product.name} ${product.description ?? ''} ${categoryById.get(product.category).name}`).includes(term));
    results.replaceChildren(...list.map(product => productCard(product, city, true)));
    if (!list.length) {
      let title = 'Elige una ciudad para explorar';
      let description = 'Los juegos y condiciones pueden variar según el lugar de tu evento.';
      if (city && !inventory[city].length) {
        title = `Catálogo de ${cities[city]} en preparación`;
        description = 'Cuéntanos lo que buscas y el equipo te orientará sobre las opciones disponibles.';
      } else if (city) {
        title = 'Sin resultados para esos filtros';
        description = 'Prueba con otra categoría o cambia tu búsqueda.';
      }
      results.append(node('div', { className:'empty' }, node('h3', { text:title }), node('p', { text:description })));
    }
    updateSelection();
  }
  cityFilter.addEventListener('change', render);
  categoryFilter.addEventListener('change', render);
  search.addEventListener('input', render);
  render();
}

if (form) {
  form.elements.city.value = city;
  const date = form.elements.date;
  const localDate = new Intl.DateTimeFormat('sv-SE', { timeZone:'America/Santiago' }).format();
  date.min = localDate;
  form.elements.city.addEventListener('change', () => { city = form.elements.city.value; updateSelection(); });
  form.elements.area.addEventListener('input', () => form.elements.area.setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const area = String(data.get('area')).trim();
    form.elements.area.setCustomValidity(area ? '' : 'Escribe el sector o la comuna del evento.');
    if (!form.reportValidity()) return;

    const eventCity = data.get('city');
    const products = inventory[eventCity].filter(product => selection[eventCity].has(product.id));
    const parts = String(data.get('date')).split('-');
    const name = String(data.get('name')).trim();
    const notes = String(data.get('notes')).trim();
    const message = [
      '¡Hola! Quiero cotizar un evento con Ríe y Salta Chile.',
      `Ciudad: ${cities[eventCity]}`,
      `Juegos: ${products.map(product => product.name).join(', ') || 'Quisiera recibir sugerencias'}`,
      `Fecha: ${parts.reverse().join('/')}`,
      `Horario: ${data.get('time')}`,
      `Sector o comuna: ${area}`,
      name && `Nombre: ${name}`,
      notes && `Consultas: ${notes}`,
    ].filter(Boolean).join('\n');
    const url = `${whatsapp}?text=${encodeURIComponent(message)}`;
    const status = form.querySelector('[data-quote-status]');
    const link = node('a', { text:'Abrir WhatsApp', attrs:{ href:url, target:'_blank', rel:'noopener noreferrer' } });
    status.replaceChildren('Revisa el mensaje en WhatsApp antes de enviarlo. ', link);
    status.hidden = false;
    link.click();
  });
  updateSelection();
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrived');
      observer.unobserve(entry.target);
    }
  }, { threshold:.1 });
  document.querySelectorAll('.section-head, .steps, .cities, .promo').forEach(element => observer.observe(element));
}
