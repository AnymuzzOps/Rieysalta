export const cities = { valle:'Valle Azul', bahia:'Bahía Sol' };
export const categories = [
  ['castillos','Castillos inflables'], ['acuaticos','Acuáticos'],
  ['plaza','Plaza blanda'], ['habilidad','Circuitos'],
  ['toboganes','Toboganes'], ['packs','Packs']
].map(([id,name],i)=>({id,name,photo:'juego-'+[0,1,2,3,5,4][i]}));

const games = [
  ['Castillo Prisma',0,'3 a 8 años',[4,4,3],42000,'Una torre de cada color y un resbalín junto a la entrada.'],
  ['Tobogán Laguna',1,'6 a 12 años',[6,4,4],67000,'Dos pistas de agua bajo las palmeras.'],
  ['Piscina Nube',2,'1 a 4 años',[3,3,1],32000,'Pelotas de colores y una pequeña rampa en tonos pastel.'],
  ['Circuito Cometa',3,'5 a 10 años',[7,3,3],57000,'Un recorrido entre túneles, arcos y obstáculos.'],
  ['Castillo Rosado',0,'3 a 7 años',[3,4,3],39000,'Una fortaleza de cuento con tres torres.'],
  ['Tobogán Eclipse',4,'5 a 12 años',[5,4,4],53000,'Una subida azul y un descenso naranja.']
].map(([name,type,age,size,amount,description],i)=>({
  id:'juego-'+i,images:['juego-'+i],category:categories[type].id,name,age,size,amount,description,duration:'3 horas'
}));
const packs = [
  ['Pack Aventura',3,5,95000],['Pack Fantasía',0,4,72000],['Pack Verano',1,5,99000]
].map(([name,a,b,amount],i)=>({
  id:'pack-'+i,name,category:'packs',promo:true,amount,duration:'3 horas',
  images:[games[a].id,games[b].id],includes:[games[a].name,games[b].name],
  description:games[a].name+' y '+games[b].name+' en una sola fiesta.'
}));
export const inventory = { bahia:[...games,...packs], valle:[...games.slice(0,5),packs[1]] };
export const catalogPrice = product => ({amount:product.amount,tax:'included'});
export const commercialTerms = () => ({status:'Ejemplo ficticio. Sin disponibilidad ni precios reales.'});
export const gallery = games.map(({id,name})=>({photo:id,label:name}));
export const reviews = [];
