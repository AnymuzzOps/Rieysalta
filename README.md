# Ríe y Salta Chile

Sitio estático en español de Chile para explorar juegos de arriendo y preparar una cotización por WhatsApp. Se puede servir con `python -m http.server --directory dist 3000`. La publicación de Sites usa `.openai/hosting.json`.

## Archivos

- `dist/index.html` presenta la marca, los juegos, los packs y el formulario.
- `dist/catalogo.html` contiene catálogo por ciudad, búsqueda, filtros y fichas.
- `dist/assets/catalog.js` reúne fichas, galerías, ciudades y reseñas. Separa los inventarios de Pucón y Santiago.
- `dist/assets/site.js` gestiona la navegación, la selección temporal y la construcción del mensaje. El usuario revisa y envía el mensaje en WhatsApp.
- `dist/assets/site.css` define la paleta Playful Park, las escalas tipográficas y el comportamiento adaptable.
- `dist/privacidad.html`, `dist/robots.txt` y `dist/sitemap.xml` documentan el tratamiento de los datos del formulario y preparan el sitio para indexación cuando se abra el acceso.

## Fuentes y decisiones

Se revisó MyR2 en el commit `516c14d` como referencia técnica para estructura semántica, menú, formularios, transiciones, imágenes, responsive y metadatos. El diseño y el código de este sitio se implementaron para Ríe y Salta.

### Catálogo Pucón 2026

Se cotejaron las 29 páginas del PDF. El catálogo digital de Pucón contiene 40 fichas: 26 juegos y complementos (pp. 2–4 y 6–10), seis packs (pp. 11–13), cuatro animaciones (pp. 15–18) y cuatro packs de Casa de cumpleaños (pp. 19–23). Las 36 fichas existentes conservan sus identificadores y todas aparecen en el PDF. Se añadieron Pack básico, Pack Castillo, Pack Tobogán y Pack Full. Los 10 adicionales de la p. 25 se documentan en la ficha del Pack básico porque sus condiciones y precios dependen del servicio. Las pp. 26–29 describen condiciones, reserva y cierre del documento.

- El PDF indica «+ IVA» en 39 tarifas principales. Atriles figura como 4 por $15.000 y el impuesto queda por consultar. El recargo por un litro de líquido para burbujas es $5.000 y el PDF no indica el IVA del adicional. En el caso del castillo adicional del Pack básico, la cifra de la p. 25 figura como «$40.00» y el sitio muestra «Tarifa a consultar».
- Las seis promociones de juegos y el Pack Mixto de animación tienen tarifa publicada, pero el PDF no indica vigencia. Las fichas piden confirmarla con el equipo. Los packs de Casa de cumpleaños también requieren confirmar el servicio y la tarifa. El traslado del Tobogán Delfín queda por consultar porque su ficha de la p. 4 no indica si está incluido.
- Se optimizaron las fotos de Yenga XL, máquina de burbujas y Casa de cumpleaños. Los cuatro packs de animación conservan el marcador «Fotografía pendiente». Quedan pendientes fotos propias del contenido exacto de los packs que usan imágenes referenciales y del muro de escalada como adicional.
- Los 26 juegos y complementos que se muestran en Santiago siguen siendo referenciales. Las tarifas, impuestos, costos de traslado y abonos extraídos de este PDF corresponden a Pucón.

## Verificación

Se verificaron enlaces internos, archivos de imágenes, sintaxis de JavaScript, sitemap y las fichas del catálogo. Una prueba automatizada de Chromium cargó las tres páginas en anchos de 320, 375, 390, 430, 768, 1024, 1440 y 1920 px y comprobó que no hubiera desbordamiento horizontal. También verificó navegación por teclado, menú móvil, galería, preguntas frecuentes, filtros, fichas, selección separada por ciudad y validación del formulario. Se interceptó la apertura de WhatsApp para comprobar el número, la codificación y el contenido del mensaje sin enviar una consulta. La prueba automatizada usó los recursos locales, incluidas las fuentes Fredoka y Nunito Sans.

## GitHub Pages

En **Settings → Pages → Build and deployment → Source**, selecciona **GitHub Actions**. El workflow **Publicar en GitHub Pages** se ejecuta con cada cambio en `main` y también se puede iniciar manualmente desde **Actions**.

La configuración anterior publicaba la raíz de `main`. Como allí estaba el README y la portada estaba en `dist/index.html`, Pages generaba la portada a partir del README. El workflow sube el contenido de `dist/` como raíz del sitio y adapta los metadatos, el sitemap y el enlace de `robots.txt` a la URL configurada por Pages. El sitio estático se publica sin compilación.

La dirección del proyecto es [anymuzzops.github.io/Rieysalta/](https://anymuzzops.github.io/Rieysalta/). Los enlaces y recursos usan rutas relativas para funcionar bajo `/Rieysalta/`.

## Filtro por tamaño

El catálogo clasifica por superficie de instalación, calculada como largo × ancho con las medidas de la ficha. Pequeño cubre hasta 12 m², mediano más de 12 y hasta 16 m², grande más de 16 y hasta 24 m², y muy grande más de 24 m². Las fichas muestran las dimensiones exactas cuando están disponibles. Los productos sin medidas aparecen como «Dimensiones por consultar» y quedan fuera de los filtros por tamaño específico.
