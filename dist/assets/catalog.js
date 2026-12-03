export const cities = { santiago: 'Santiago', pucon: 'Pucón' };

export const categories = [
  { id: 'castillos', name: 'Castillos inflables', icon: '♜', photo: 'gold' },
  { id: 'toboganes', name: 'Toboganes', icon: '⌁', photo: 'estrella' },
  { id: 'acuaticos', name: 'Acuáticos', icon: '≈', photo: 'delfin' },
  { id: 'plaza', name: 'Plaza blanda', icon: '◉', photo: 'pelotas' },
  { id: 'habilidad', name: 'Juegos de habilidad', icon: '◎', photo: 'taca' },
  { id: 'electronicos', name: 'Juegos electrónicos', icon: '✧', photo: 'elefante' },
  { id: 'animaciones', name: 'Animaciones', icon: '✦' },
  { id: 'packs', name: 'Promociones y packs', icon: '＋', photo: 'hero' },
  { id: 'gigantes', name: 'Juegos gigantes', icon: '◇', photo: 'domino' },
  { id: 'complementos', name: 'Complementos', icon: '✿', photo: 'atriles' },
  { id: 'casa', name: 'Casa de cumpleaños', icon: '⌂' },
];

const house = {
  category:'casa', capacity:15, duration:'4 horas',
  imageNote:'Foto referencial del espacio. La decoración no está incluida.',
  images:['casa-cumpleanos'],
  includes:['Arriendo del espacio', '2 juegos electrónicos', 'Arcade', 'Taca taca', 'Parlante', 'Horno eléctrico, hervidor y freezer', 'Baño y estacionamientos'],
};

const products = [
  { id:'premium-gold', category:'castillos', name:'Castillo Premium gold', age:'2 a 8 años', size:[4,3,2.5], images:['gold'], featured:true },
  { id:'plaza-especial', category:'castillos', name:'Castillo plaza especial', age:'2 a 8 años', size:[4,3,2.5], images:['plaza-especial'] },
  { id:'multiplane', category:'castillos', name:'Obstáculo multiplane', age:'3 a 9 años', size:[6,5,3], images:['multiplane'] },
  { id:'pelotero', category:'castillos', name:'Castillo pelotero', age:'2 a 8 años', size:[5,3,2.5], images:['pelotero'] },
  { id:'estrella', category:'toboganes', name:'Tobogán Estrella', age:'3 a 9 años', size:[5,3,4], images:['estrella','estrella-exterior'], featured:true },
  { id:'candy', category:'toboganes', name:'Tobogán Candy', age:'3 a 9 años', size:[5,3,3.8], images:['candy'], featured:true },
  { id:'lego', category:'toboganes', name:'Tobogán Lego', age:'3 a 9 años', size:[4.5,3,4.5], images:['lego'], featured:true },
  { id:'isla', category:'acuaticos', name:'Castillo Isla', age:'2 a 8 años', size:[5,3,2.5], images:['isla'], featured:true },
  { id:'lego-agua', category:'acuaticos', name:'Tobogán Lego (acuático o pelotero)', age:'3 a 12 años', size:[7,3,4.5], modes:'Acuático o pelotero', images:['lego-acuatico'] },
  { id:'delfin', category:'acuaticos', name:'Tobogán delfín (acuático o pelotero)', age:'3 a 12 años', size:[7.5,3.5,5], modes:'Acuático o pelotero', images:['delfin'], featured:true },
  { id:'taca', category:'habilidad', name:'Taca taca', images:['taca'] },
  { id:'basquet', category:'habilidad', name:'Juego de Basquet', images:['basquet'] },
  { id:'arcade', category:'habilidad', name:'Arcade', images:['arcade'] },
  { id:'kiddie-elefante', category:'electronicos', name:'Kiddie Elefante', images:['elefante'] },
  { id:'simulador', category:'electronicos', name:'Simulador de disparos', images:['simulador'] },
  { id:'kiddie-minions', category:'electronicos', name:'Kiddie Minions', images:['minions'] },
  { id:'pelotas', category:'plaza', name:'Piscina con pelotas', description:'Incluye resbalín y 9 cubos de estimulación sensorial.', images:['pelotas'] },
  { id:'montana-rusa', category:'plaza', name:'Montaña Rusa', images:['montana'] },
  { id:'plaza-blanda', category:'plaza', name:'Plaza blanda', description:'Piscina con pelotas y Montaña Rusa.', images:['plaza-blanda'] },
  { id:'yenga', category:'gigantes', name:'Yenga XL', images:['yenga'] },
  { id:'domino', category:'gigantes', name:'Domino XL', images:['domino'] },
  { id:'burbujas', category:'complementos', name:'Máquina de burbujas', description:'Incluye 1 litro de líquido.', images:['burbujas'], imageNote:'Foto referencial del equipo.' },
  { id:'mobiliario', category:'complementos', name:'Mobiliario infantil', capacity:10, description:'Incluye sillas, mesas, mantelería y fundas de sillas según la temática.', images:['mobiliario'] },
  { id:'atriles', category:'complementos', name:'Atriles', description:'Incluye pisos, 16 dibujos y lápices para colorear.', images:['atriles'] },
  { id:'pascuero', category:'complementos', name:'Traje Pascuero', images:['pascuero'] },
  { id:'paw', category:'complementos', name:'Traje Paw Patrol', images:['paw'] },
  { id:'pack-pelotas', category:'packs', name:'Piscina con pelotas + Juego electrónico', description:'Piscina con pelotas y un juego electrónico. Consulta el modelo disponible.', promo:true, includes:['Piscina con pelotas', 'Juego electrónico (consulta el modelo)'], images:['pelotas','minions'], imageNote:'Fotografías referenciales. Consulta los modelos incluidos.' },
  { id:'pack-tobogan-taca', category:'packs', name:'Tobogán 5 × 3 + Taca taca', description:'Tobogán de 5 × 3 m y taca taca. Consulta el modelo de tobogán disponible.', includes:['Tobogán de 5 × 3 m (consulta el modelo)', 'Taca taca'], images:['taca'], imageNote:'Fotografías referenciales. Consulta los modelos incluidos.' },
  { id:'pack-castillo-taca', category:'packs', name:'Castillo 4 × 3 + Taca taca', description:'Castillo de 4 × 3 m y taca taca. Consulta el modelo de castillo disponible.', includes:['Castillo de 4 × 3 m (consulta el modelo)', 'Taca taca'], images:['gold','taca'], imageNote:'Fotografías referenciales. Consulta los modelos incluidos.' },
  { id:'pack-tobogan-castillo', category:'packs', name:'Tobogán 5 × 3 + Castillo 4 × 3', description:'Tobogán de 5 × 3 m y castillo de 4 × 3 m. Consulta los modelos disponibles.', includes:['Tobogán de 5 × 3 m', 'Castillo de 4 × 3 m (consulta los modelos)'], images:['estrella','plaza-especial'], imageNote:'Fotografías referenciales. Consulta los modelos incluidos.' },
  { id:'pack-delfin-lego', category:'packs', name:'Tobogán Delfín + Tobogán Lego', description:'Pack acuático con los toboganes Delfín y Lego.', promo:true, includes:['Tobogán Delfín', 'Tobogán Lego acuático'], images:['delfin','lego-acuatico'] },
  { id:'pack-lego-isla', category:'packs', name:'Tobogán Lego + Castillo Isla', description:'Pack acuático con el Tobogán Lego y el Castillo Isla.', promo:true, includes:['Tobogán Lego acuático', 'Castillo Isla'], images:['lego-acuatico','isla'] },
  { id:'animacion-mixta', category:'animaciones', name:'Pack Mixto', capacity:15, description:'Una monitora con tutú, pintacaritas al agua e hipoalergénico con catálogo y globoflexia con 20 globos largos.', requirements:'Parlante con entrada para micrófono.' },
  { id:'animacion-10', category:'animaciones', name:'Pack animación (máximo 10 niños)', capacity:10, duration:'2 horas', description:'Una monitora con tutú, distintivos, micrófono, pintacaritas al agua e hipoalergénico, 15 globos largos para globoflexia, juegos y concursos con familias, apoyo durante el cumpleaños y fotografías en redes sociales.', requirements:'Parlante con entrada para micrófono.' },
  { id:'animacion-20', category:'animaciones', name:'Pack animación (máximo 20 niños)', capacity:20, duration:'2 horas y media', description:'Dos monitoras con tutú, distintivos, micrófono, pintacaritas al agua e hipoalergénico, 30 globos largos para globoflexia, juegos y concursos con familias, apoyo durante el cumpleaños y fotografías en redes sociales.', requirements:'Parlante con entrada para micrófono.' },
  { id:'animacion-cursos', category:'animaciones', name:'Pack animación especial cursos', capacity:40, duration:'2 horas', description:'Dos monitoras con tutú, distintivos, parlante y micrófono, 50 globos largos para globoflexia, juegos, concursos, baile entretenido y fotografías en redes sociales.' },
  { ...house, id:'casa-basico', name:'Pack básico', description:'Arriendo de la casa de cumpleaños en Pucón con juegos y equipamiento.' },
  { ...house, id:'casa-castillo', name:'Pack Castillo', description:'Arriendo de la casa de cumpleaños en Pucón con un castillo inflable de 4 × 3 m.', includes:[...house.includes, 'Castillo inflable de 4 × 3 m'] },
  { ...house, id:'casa-tobogan', name:'Pack Tobogán', description:'Arriendo de la casa de cumpleaños en Pucón con un tobogán de 5 × 3 m.', includes:[...house.includes, 'Tobogán de 5 × 3 m'] },
  { ...house, id:'casa-full', name:'Pack Full', description:'Arriendo de la casa de cumpleaños en Pucón con castillo, mobiliario y animación.', includes:[...house.includes, 'Castillo de 4 × 3 m', '15 sillas, 2 mesas, mantelería y fundas según temática', 'Pintacaritas y globoflexia con 20 globos largos'] },
];

// Santiago uses the shared game profiles until its own inventory is confirmed.
const santiago = products.filter(product => !['packs', 'animaciones', 'casa'].includes(product.category));
const santiagoPrices = new Map();

export const inventory = { santiago, pucon: products };

// Catálogo Pucón 2026, pp. 2–4, 6–13, 15–18 y 20–23.
// Los importes de este bloque están expresamente marcados «+ IVA» en el PDF.
const puconPrices = new Map(Object.entries({
  'premium-gold':45000, 'plaza-especial':45000, multiplane:70000, pelotero:70000,
  estrella:55000, candy:55000, lego:65000, isla:70000, 'lego-agua':100000, delfin:110000,
  taca:30000, basquet:30000, arcade:30000,
  'kiddie-elefante':35000, simulador:35000, 'kiddie-minions':35000,
  pelotas:40000, 'montana-rusa':20000, 'plaza-blanda':55000,
  yenga:25000, domino:25000, burbujas:12000, mobiliario:25000, pascuero:25000, paw:25000,
  'pack-pelotas':60000, 'pack-tobogan-taca':75000, 'pack-castillo-taca':65000,
  'pack-tobogan-castillo':90000, 'pack-delfin-lego':190000, 'pack-lego-isla':150000,
  'animacion-mixta':50000, 'animacion-10':60000, 'animacion-20':85000, 'animacion-cursos':95000,
  'casa-basico':140000, 'casa-castillo':180000, 'casa-tobogan':190000, 'casa-full':250000,
}).map(([id, amount]) => [id, { amount, tax:'excluded' }]));
puconPrices.set('atriles', { amount:15000, units:4 });

export function catalogPrice(product, city) {
  return (city === 'pucon' ? puconPrices : santiagoPrices).get(product.id);
}

export const basicPackExtras = [
  { name:'Mobiliario infantil', description:'15 sillitas, 2 mesas, mantelería y fundas', amount:30000 },
  { name:'Muro de escalada', description:'3 horas con instructor certificado', amount:50000 },
  { name:'Plaza blanda', description:'Piscina de pelotas, resbalín, 10 cubos sensoriales, túnel de gateo y mini montaña rusa', amount:50000 },
  { name:'Castillo inflable', description:'4 × 3 × 2,5 m' }, // La p. 25 indica «$40.00».
  { name:'Tobogán inflable', description:'5 × 3 × 4 m', amount:50000 },
  { name:'Corpóreo de Chase (Paw Patrol)', amount:15000 },
  { name:'Animación infantil', amount:50000, from:true },
  { name:'Máquina de burbujas', description:'Incluye 1 litro de líquido', amount:12000 },
  { name:'Juego electrónico adicional', amount:25000 },
  { name:'Hora adicional', amount:25000 },
];

export function commercialTerms(product, city) {
  if (city !== 'pucon') return {};
  const housePack = product.category === 'casa';
  const promo = product.category === 'packs' || product.id === 'animacion-mixta';
  return {
    transport: product.id === 'delfin' ? undefined : 'Costo de traslado no incluido',
    status: promo ? 'Vigencia por confirmar con el equipo.' : housePack ? 'Servicio y tarifa por confirmar con el equipo.' : '',
    schedule: housePack ? '10:00–14:00 o 16:00–20:00. Hora adicional se cobra por separado.' : '',
    terms: housePack
      ? 'Trae alimentos preparados: el espacio no incluye cocina. Niño adicional: $4.000. Los packs no incluyen decoración. Los inflables de exterior están sujetos al clima.'
      : product.id === 'burbujas' ? 'Litro adicional: $5.000. Consulta el IVA de este adicional.' : '',
    deposit: housePack ? '$30.000 para confirmar con el equipo.' : '$10.000 para confirmar con el equipo.',
  };
}

export const gallery = [
  { photo:'hero', label:'Castillo Isla y Tobogán Candy instalados al aire libre' },
  { photo:'lego-acuatico', label:'Tobogán Lego acuático instalado en un jardín' },
  { photo:'isla', label:'Castillo Isla con piscina en un jardín' },
  { photo:'delfin', label:'Tobogán delfín instalado al aire libre' },
  { photo:'estrella-exterior', label:'Tobogán Estrella con entrada de arcoíris' },
  { photo:'pelotas', label:'Piscina con pelotas, resbalín y cubos de estimulación' },
];

export const reviews = [];
