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
];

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
  { id:'yenga', category:'gigantes', name:'Yenga XL' },
  { id:'domino', category:'gigantes', name:'Domino XL', images:['domino'] },
  { id:'burbujas', category:'complementos', name:'Máquina de burbujas', description:'Incluye 1 litro de líquido.' },
  { id:'mobiliario', category:'complementos', name:'Mobiliario infantil', description:'Para un máximo de 10 niños. Incluye sillas, mesas, mantelería y fundas de sillas según la temática.', images:['mobiliario'] },
  { id:'atriles', category:'complementos', name:'Atriles', description:'Incluye pisos, 16 dibujos y lápices para colorear.', images:['atriles'] },
  { id:'pascuero', category:'complementos', name:'Traje Pascuero', images:['pascuero'] },
  { id:'paw', category:'complementos', name:'Traje Paw Patrol', images:['paw'] },
  { id:'pack-pelotas', category:'packs', name:'Piscina con pelotas + Juego electrónico', description:'Piscina con pelotas y un juego electrónico. Consulta el modelo disponible.', images:['pelotas'], promo:true },
  { id:'pack-tobogan-taca', category:'packs', name:'Tobogán 5 × 3 + Taca taca', description:'Tobogán de 5 × 3 m y taca taca. Consulta el modelo de tobogán disponible.', images:['taca'] },
  { id:'pack-castillo-taca', category:'packs', name:'Castillo 4 × 3 + Taca taca', description:'Castillo de 4 × 3 m y taca taca. Consulta el modelo de castillo disponible.', images:['taca'] },
  { id:'pack-tobogan-castillo', category:'packs', name:'Tobogán 5 × 3 + Castillo 4 × 3', description:'Tobogán de 5 × 3 m y castillo de 4 × 3 m. Consulta los modelos disponibles.' },
  { id:'pack-delfin-lego', category:'packs', name:'Tobogán Delfín + Tobogán Lego', description:'Pack acuático con los toboganes Delfín y Lego.', images:['delfin','lego-acuatico'], promo:true },
  { id:'pack-lego-isla', category:'packs', name:'Tobogán Lego + Castillo Isla', description:'Pack acuático con el Tobogán Lego y el Castillo Isla.', images:['lego-acuatico','isla'], promo:true },
  { id:'animacion-mixta', category:'animaciones', name:'Pack Mixto', description:'Máximo 15 niños. Una monitora con tutú, pintacaritas al agua y globoflexia con 20 globos largos.', requirements:'Parlante con entrada para micrófono.' },
  { id:'animacion-10', category:'animaciones', name:'Pack animación (máximo 10 niños)', description:'2 horas. Una monitora con tutú, distintivos, micrófono, pintacaritas al agua, 15 globos largos para globoflexia, juegos y concursos con familias y apoyo durante el cumpleaños.', requirements:'Parlante con entrada para micrófono.' },
  { id:'animacion-20', category:'animaciones', name:'Pack animación (máximo 20 niños)', description:'2 horas y media. Dos monitoras con tutú, distintivos, micrófono, pintacaritas al agua, 30 globos largos para globoflexia, juegos y concursos con familias y apoyo durante el cumpleaños.', requirements:'Parlante con entrada para micrófono.' },
  { id:'animacion-cursos', category:'animaciones', name:'Pack animación especial cursos', description:'2 horas. Máximo 40 niños. Dos monitoras con tutú, distintivos, parlante, micrófono, 50 globos largos para globoflexia, juegos, concursos y baile entretenido.' },
];

// Santiago uses the shared game profiles until its own inventory is confirmed.
const santiago = products.filter(product => product.category !== 'packs' && product.category !== 'animaciones');
const santiagoPrices = new Map();

export const inventory = { santiago, pucon: products };

export function confirmedPrice(product, city) {
  return city === 'santiago' ? santiagoPrices.get(product.id) : product.confirmedPrice;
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
