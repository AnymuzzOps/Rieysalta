import { basicPackExtras, catalogPrice, categories, cities, commercialTerms, gallery, inventory, reviews } from './catalog.js';

const query = new URLSearchParams(location.search);
const whatsapp = 'https://wa.me/56945380771';
const catalog = document.querySelector('[data-catalog]');
const showcase = catalog?.hasAttribute('data-showcase');
const form = document.querySelector('#quote-form');
const dialog = document.querySelector('#details-dialog');
const cart = document.querySelector('#quote-cart');
const cartToggle = document.querySelector('[data-cart-toggle]');
const cartCity = cart?.querySelector('[data-cart-city]');
const cartItems = cart?.querySelector('[data-cart-items]');
const cartClose = cart?.querySelector('[data-cart-close]');
const cartContinue = cart?.querySelector('[data-cart-continue]');
const cartClear = cart?.querySelector('[data-cart-clear]');
const notice = document.querySelector('[data-quote-notice]');
let noticeTimer;
let cartOpener;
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

const infoBar = document.querySelector('.info-bar');
if (infoBar) {
  const track = infoBar.querySelector('.info-track');
  const copy = track.firstElementChild.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  track.append(copy);
  infoBar.classList.add('can-scroll');
}

function readSelection() {
  try { return JSON.parse(sessionStorage.getItem('rys-selection')) || {}; }
  catch { return {}; }
}

const saved = readSelection();
function selectionFrom(saved) {
  return Object.fromEntries(Object.keys(cities).map(city => [
  city, new Set(Array.isArray(saved[city]) ? saved[city].filter(id => inventory[city].some(product => product.id === id)) : []),
]));
}
let selection = selectionFrom(saved);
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
  const incoming = query.getAll('juego');
  for (const id of incoming) {
    if (inventory[city].some(product => product.id === id)) selection[city].add(id);
  }
  if (incoming.length) {
    const url = new URL(location.href);
    url.searchParams.delete('juego');
    history.replaceState(history.state, '', url);
  }
}

function selectedProducts(productCity) {
  return inventory[productCity]?.filter(product => selection[productCity].has(product.id)) ?? [];
}

function updateSelection(save = true) {
  if (save) persist();
  document.querySelectorAll('[data-product-id]').forEach(button => {
    updateSelectionButton(button, button.dataset.productId, button.dataset.productCity);
  });
  renderCart();
  document.querySelectorAll('[data-quote-link]').forEach(link => { link.href = showcase ? '#cotizar' : quoteURL(city); });
  const count = catalog?.querySelector('[data-count]');
  if (count) {
    const total = city ? selection[city].size : 0;
    const label = total === 1 ? '1 juego seleccionado' : `${total} juegos seleccionados`;
    count.textContent = showcase && city ? `${label} · ${cities[city]}` : label;
  }
  const list = form?.querySelector('[data-selection]');
  if (!list) return;
  const quoteStatus = form.querySelector('[data-quote-status]');
  quoteStatus.hidden = true;
  quoteStatus.replaceChildren();
  list.replaceChildren();
  const products = selectedProducts(city);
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

function renderCart() {
  if (!cart) return;
  const groups = Object.keys(cities).filter(key => selection[key].size);
  const total = groups.reduce((sum, key) => sum + selection[key].size, 0);
  cartToggle.querySelector('[data-cart-count]').textContent = total;
  cartToggle.setAttribute('aria-label', `Abrir carrito de cotización, ${total} ${total === 1 ? 'juego' : 'juegos'}`);
  cartItems.replaceChildren();
  if (!groups.length) cartItems.append(node('p', { text:'Tu cotización está vacía.' }));

  for (const key of groups) {
    const rows = node('ul', { className:'cart-list' });
    for (const product of selectedProducts(key)) {
      const remove = action('Quitar', () => {
        const index = [...cartItems.querySelectorAll('button')].indexOf(remove);
        selection[key].delete(product.id);
        updateSelection();
        const controls = cartItems.querySelectorAll('button');
        (controls[Math.min(index, controls.length - 1)] || cartClose).focus();
      });
      remove.setAttribute('aria-label', `Quitar ${product.name} de ${cities[key]}`);
      const thumbnail = product.images?.[0]
        ? photo(product.images[0], '')
        : node('span', { className:'cart-placeholder', attrs:{ 'aria-hidden':'true' } });
      rows.append(node('li', {}, thumbnail, node('strong', { text:product.name }), remove));
    }
    cartItems.append(node('section', {}, node('h3', { text:cities[key] }), rows));
  }
  const previousCity = cartCity.value;
  cartCity.replaceChildren(...groups.map(key => node('option', { text:cities[key], attrs:{ value:key } })));
  cartCity.value = groups.includes(previousCity) ? previousCity : groups.includes(city) ? city : groups[0] ?? '';
  cart.querySelector('[data-cart-city-field]').hidden = groups.length < 2;
  cartContinue.disabled = !total;
  cartClear.disabled = !total;
}

function openCart(opener) {
  if (!cart || cart.open) return;
  cartOpener = opener;
  setMenu(false);
  cart.showModal();
}

if (cart) {
  cartToggle.hidden = false;
  cartToggle.addEventListener('click', () => openCart(cartToggle));
  cart.addEventListener('close', () => {
    if (cart.open) return;
    if (cartOpener?.isConnected) cartOpener.focus({ preventScroll:true });
    cartOpener = null;
  });

  // Backdrop events target the dialog. Check both ends of the gesture.
  function outsideCart(event) {
    if (event.target !== cart) return false;
    const { left, right, top, bottom } = cart.getBoundingClientRect();
    return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom;
  }

  let startedOutside = false;
  cart.addEventListener('pointerdown', event => { startedOutside = outsideCart(event); });
  cart.addEventListener('pointercancel', () => { startedOutside = false; });
  cart.addEventListener('click', event => {
    if (startedOutside && outsideCart(event)) cart.close();
    startedOutside = false;
  });
  cartClose.addEventListener('click', () => cart.close());
  cartClear.addEventListener('click', () => {
    for (const products of Object.values(selection)) products.clear();
    updateSelection();
    cartClose.focus();
  });
  cartContinue.addEventListener('click', () => {
    city = cartCity.value;
    if (!city) return;
    cartOpener = null;
    cart.close();
    if (dialog?.open) dialog.close();
    if (!form) {
      persist();
      location.href = quoteURL(city);
      return;
    }
    form.elements.city.value = city;
    updateSelection();
    location.hash = 'cotizar';
    document.querySelector('#quote-title').focus({ preventScroll:true });
  });
}

function announceAddition() {
  clearTimeout(noticeTimer);
  const target = cart?.open ? cartItems : dialog?.open ? dialog : document.body;
  if (notice.parentElement !== target) target.append(notice);
  notice.textContent = 'Juego agregado a tu cotización ✓';
  notice.classList.add('is-visible');
  noticeTimer = setTimeout(() => notice.classList.remove('is-visible'), 2300);
}

window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  selection = selectionFrom(readSelection());
  updateSelection(false);
});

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

function priceLabel(price) {
  if (!price?.amount) return 'Tarifa a consultar';
  const quantity = price.units ? `${price.units} por ` : '';
  const prefix = price.from ? 'Desde ' : '';
  const tax = { excluded:' + IVA', included:' (IVA incluido)' }[price.tax] || '';
  return `${prefix}${quantity}$${number.format(price.amount)}${tax}`;
}

function productFacts(product, productCity, terms) {
  const price = catalogPrice(product, productCity);
  return [
    ['Edad recomendada', product.age || 'Edad por consultar'],
    ['Capacidad', product.capacity && `Hasta ${product.capacity} niños`],
    ['Largo × ancho × alto', product.size ? formatSize(product.size) : 'Dimensiones por consultar'],
    ['Modalidad', product.modes],
    ['Duración', product.duration || 'Consultar detalles'],
    ['Horario', terms.schedule],
    ['Requisitos de instalación', product.requirements || 'Consultar detalles'],
    [terms.status ? 'Tarifa publicada en el catálogo' : 'Precio', priceLabel(price)],
    ['Impuestos', price && !price.tax && 'IVA por consultar'],
    ['Traslado', terms.transport || 'Consultar costo según sector o comuna'],
    ['Condiciones', terms.terms],
    ['Abono de reserva indicado en el catálogo', terms.deposit],
  ].filter(([, value]) => value);
}

function selectionButton(product, productCity) {
  const control = action('', () => {
    const products = selection[productCity];
    const wasEmpty = Object.values(selection).every(items => items.size === 0);
    const added = !products.delete(product.id);
    if (added) products.add(product.id);
    city = productCity;
    if (form) form.elements.city.value = city;
    updateSelection();
    if (added) {
      cartCity.value = productCity;
      if (wasEmpty) openCart(control);
      announceAddition();
    }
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
  if (product.imageNote) target.append(node('p', { className:'fine', text:product.imageNote }));
  if (!product.images?.length) target.append(node('p', { className:'fine', text:'Fotografía pendiente' }));
  const terms = commercialTerms(product, productCity);
  if (terms.status) target.append(node('p', { className:'fine', text:terms.status }));
  if (productCity === 'santiago') {
    target.append(node('p', { className:'fine', text:'Confirma disponibilidad para Santiago al cotizar.' }));
  }
  if (product.description) target.append(node('p', { text:product.description }));
  const details = node('dl');
  for (const [label, value] of productFacts(product, productCity, terms)) {
    details.append(node('dt', { text:label }), node('dd', { text:value }));
  }
  target.append(details);
  if (product.includes?.length) {
    const items = product.includes.map(text => node('li', { text }));
    target.append(node('h3', { text:'Qué incluye' }), node('ul', {}, ...items));
  }
  if (product.id === 'casa-basico') {
    const extras = basicPackExtras.map(extra => node('li', {
      text:[extra.name, extra.description, priceLabel(extra)].filter(Boolean).join(' · '),
    }));
    target.append(node('h3', { text:'Adicionales del Pack Básico' }),
      node('p', { className:'fine', text:'Consulta el IVA y la disponibilidad de los adicionales. Indica cuáles te interesan en los comentarios de tu cotización.' }),
      node('ul', {}, ...extras));
  }
  target.append(selectionButton(product, productCity));
  dialog.showModal();
}

dialog?.querySelector('[data-close]').addEventListener('click', () => dialog.close());

function productCard(product, productCity, selectable) {
  const category = categoryById.get(product.category);
  const article = node('article', { className:`product ${product.category === 'packs' ? 'pack-card' : ''}` });
  article.append(product.images?.length
    ? photo(product.images[0], product.imageNote ? `Foto referencial de ${product.name}` : product.name)
    : node('div', { className:`product-art tone-${categories.indexOf(category) % 4}`, attrs:{ 'aria-hidden':'true' } }, node('span', { className:'product-mark', text:category.icon })));
  const title = node('h3', { text:product.name });
  const body = node('div', { className:'product-content' }, node('p', { className:'eyebrow', text:`${category.name} · ${cities[productCity]}` }), title);
  const facts = [
    product.age || (!showcase && 'Edad por consultar'),
    product.size ? formatSize(product.size) : !showcase && 'Dimensiones por consultar',
  ].filter(Boolean);
  if (facts.length) body.append(node('p', { text:facts.join(' · ') }));
  if (product.images?.length) {
    article.prepend(node('span', { className:'product-tag', text:category.name }));
  }
  body.append(node('p', { className:'product-rate', text:priceLabel(catalogPrice(product, productCity)) }));
  const { status } = commercialTerms(product, productCity);
  if (status) body.append(node('p', { className:'fine', text:status }));
  const imageNote = product.imageNote || (!product.images?.length && 'Fotografía pendiente');
  if (imageNote) body.append(node('p', { className:'fine', text:imageNote }));
  if (product.description) body.append(node('p', { text:product.description }));
  const buttons = node('div', { className:'actions' }, action('Ver ficha', () => openDetail(product, productCity)));
  if (selectable) buttons.append(selectionButton(product, productCity));
  body.append(buttons);
  article.append(body);
  return article;
}

const categoryGrid = document.querySelector('[data-categories]');
if (categoryGrid) {
  const primary = ['castillos', 'acuaticos', 'plaza', 'habilidad'];
  const more = document.querySelector('[data-category-more]');
  for (const category of categories.filter(({ id }) => !primary.includes(id))) {
    more.append(node('a', { className:'category-link', text:`${category.name}`, attrs:{ href:`catalogo.html?ciudad=pucon&categoria=${category.id}` } }));
  }
  for (const [index, id] of primary.entries()) {
    const category = categoryById.get(id);
    const tile = node('a', { className:`category tone-${index}`, attrs:{ href:`catalogo.html?ciudad=pucon&categoria=${id}` } },
      photo(category.photo, ''), node('span', {}, category.name, node('span', { className:'arrow', attrs:{ 'aria-hidden':'true' } })));
    categoryGrid.append(tile);
  }
}

const packs = document.querySelector('[data-packs]');
if (packs) {
  const promos = inventory.pucon.filter(product => product.promo);
  const featured = promos.find(product => product.id === 'pack-delfin-lego');
  const card = productCard(featured, 'pucon', true);
  card.querySelector(':scope > img').replaceWith(node('div', { className:'pack-photos' },
    ...featured.images.map((image, index) => photo(image, index === 0 ? 'Tobogán Delfín' : 'Tobogán Lego acuático'))));
  document.querySelector('[data-promo-feature]').append(card);
  packs.append(...promos.filter(product => product !== featured).map(product => productCard(product, 'pucon', true)));
}

const heroVideo = document.querySelector('#hero-video[data-src]');
if (heroVideo?.dataset.src) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.querySelector('.hero-play');
  const poster = heroVideo.previousElementSibling;

  heroVideo.muted = true;
  heroVideo.loop = !motion.matches;
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    if (!heroVideo.paused) {
      heroVideo.pause();
      return;
    }
    if (!heroVideo.hasAttribute('src')) heroVideo.src = heroVideo.dataset.src;
    heroVideo.play().catch(() => {});
  });
  heroVideo.addEventListener('playing', () => {
    heroVideo.hidden = false;
    poster.classList.add('video-poster');
    toggle.textContent = 'Pausar video';
  });
  heroVideo.addEventListener('pause', () => { toggle.textContent = 'Reproducir video'; });
  heroVideo.addEventListener('error', () => {
    poster.classList.remove('video-poster');
    heroVideo.hidden = true;
    toggle.hidden = true;
  });
  motion.addEventListener('change', event => {
    heroVideo.loop = !event.matches;
    if (event.matches) heroVideo.pause();
  });
}

const galleryGrid = document.querySelector('[data-gallery]');
if (galleryGrid) {
  for (const item of gallery) {
    const preview = action('', () => {
      const target = dialog.querySelector('[data-detail]');
      const media = item.video
        ? node('video', { attrs:{ src:item.video, poster:`assets/${item.photo}.webp`, controls:'', playsinline:'', preload:'none', 'aria-label':item.label } })
        : photo(item.photo, item.label, false);
      target.replaceChildren(node('h2', { text:item.label, attrs:{ id:'detail-title' } }), media);
      dialog.showModal();
    }, 'gallery-button');
    preview.setAttribute('aria-label', `${item.video ? 'Ver video' : 'Ampliar'}: ${item.label}`);
    preview.append(photo(item.photo, ''));
    if (item.video) preview.append(node('span', { className:'gallery-play', text:'▶', attrs:{ 'aria-hidden':'true' } }));
    galleryGrid.append(preview);
  }
  dialog.addEventListener('close', () => dialog.querySelector('video')?.pause());
}

const reviewGrid = document.querySelector('[data-reviews]');
if (reviewGrid && reviews.length) {
  reviewGrid.closest('section').hidden = false;
  for (const review of reviews) reviewGrid.append(node('blockquote', {}, node('p', { text:review.text }), node('cite', { text:review.author })));
}

function normalize(text) {
  return text.toLocaleLowerCase('es-CL').normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

function overlapsAge(age, filter) {
  const range = age?.match(/^(\d+)\s+a\s+(\d+)\s+años$/);
  if (!range) return false;
  const [from, to] = filter.split(':').map(Number);
  return Number(range[1]) <= to && Number(range[2]) >= from;
}

function footprintSize(dimensions) {
  if (!dimensions) return '';
  const [length, width] = dimensions;
  const area = length * width;
  if (!Number.isFinite(area) || length <= 0 || width <= 0) return '';
  // Superficie en m², según largo × ancho.
  if (area <= 12) return 'small';
  if (area <= 16) return 'medium';
  if (area <= 24) return 'large';
  return 'extra-large';
}

if (catalog) {
  const cityFilter = catalog.querySelector('[name=city]');
  const categoryFilter = catalog.querySelector('[name=category]');
  const search = catalog.querySelector('[name=search]');
  const results = catalog.querySelector('[data-results]');
  const ageFilter = catalog.querySelector('[name=age]');
  const sizeFilter = catalog.querySelector('[name=size]');
  const resultCount = catalog.querySelector('[data-result-count]');
  const cityNote = node('p', { className:'fine catalog-city-note', text:'Catálogo referencial de Santiago. Confirma disponibilidad y condiciones al cotizar.' });
  results.before(cityNote);
  cityFilter.value = city || (showcase ? 'pucon' : '');
  categoryFilter.append(node('option', { text:'Todas las categorías', attrs:{ value:'' } }));
  for (const category of categories) categoryFilter.append(node('option', { text:category.name, attrs:{ value:category.id } }));
  if (categoryById.has(query.get('categoria'))) categoryFilter.value = query.get('categoria');

  function render() {
    const browsingCity = cityFilter.value;
    cityNote.hidden = browsingCity !== 'santiago';
    const category = categoryFilter.value;
    const term = normalize(search.value.trim());
    const age = ageFilter?.value;
    const size = sizeFilter?.value;
    const list = (inventory[browsingCity] ?? []).filter(product =>
      (!category || product.category === category) &&
      (!age || overlapsAge(product.age, age)) &&
      (!size || footprintSize(product.size) === size) &&
      normalize(`${product.name} ${product.description ?? ''} ${product.includes?.join(' ') ?? ''} ${categoryById.get(product.category).name}`).includes(term));
    const visible = showcase
      ? (category || term ? list : [...list.filter(product => product.featured), ...list.filter(product => !product.featured)]).slice(0, 6)
      : list;
    if (resultCount) {
      resultCount.textContent = `${visible.length} ${visible.length === 1 ? 'resultado' : 'resultados'}`;
    }
    results.replaceChildren(...visible.map(product => productCard(product, browsingCity, true)));
    if (!visible.length) {
      let title = 'Elige una ciudad para explorar';
      let description = 'Los juegos y condiciones pueden variar según el lugar de tu evento.';
      if (browsingCity && !inventory[browsingCity].length) {
        title = `Catálogo de ${cities[browsingCity]} en preparación`;
        description = 'Cuéntanos lo que buscas y el equipo te orientará sobre las opciones disponibles.';
      } else if (browsingCity) {
        title = 'Sin resultados para esos filtros';
        description = 'Ajusta los filtros o cambia tu búsqueda.';
      }
      results.append(node('div', { className:'empty' }, node('h3', { text:title }), node('p', { text:description })));
    }
  }

  function chooseCity() {
    city = cityFilter.value;
    if (form) form.elements.city.value = city;
    render();
    updateSelection();
  }
  cityFilter.addEventListener('change', chooseCity);
  categoryFilter.addEventListener('change', render);
  search.addEventListener('input', render);
  ageFilter?.addEventListener('change', render);
  sizeFilter?.addEventListener('change', render);
  catalog.querySelector('[data-clear-filters]')?.addEventListener('click', () => {
    for (const field of [categoryFilter, search, ageFilter, sizeFilter]) field.value = '';
    render();
  });
  chooseCity();
}

if (form) {
  const floating = document.querySelector('.floating');
  if (floating && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => { floating.hidden = entry.isIntersecting; });
    observer.observe(form.closest('#cotizar'));
  }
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
    const products = selectedProducts(eventCity);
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
