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

Las fichas de Pucón se basan en el Catálogo Pucón 2026 comprimido. El logo y las fotos de equipamiento se extrajeron del PDF y se convirtieron a WebP. Las fotos con publicidad incrustada o menores identificables se reservaron para después de recibir originales o autorización. Se documentan edades y dimensiones donde aparecen en el catálogo. Los packs publicados se presentan como opciones para consultar vigencia. La URL utilizada para metadatos corresponde al alojamiento privado de Sites.

## Pendientes comerciales

- Incorporar los productos y las condiciones de Santiago cuando se confirme el material.
- Validar tarifas, vigencia de promociones, condiciones de traslado y pago, y requisitos de instalación faltantes. Las fichas muestran el precio cuando se completa el campo `confirmedPrice`.
- Confirmar la vigencia del servicio de casa de cumpleaños antes de incorporarlo como oferta activa.
- Incorporar fotos originales que faltan, videos con permiso y reseñas autorizadas. Las reseñas permanecen ocultas hasta contar con contenido.

## Verificación

Se verificaron enlaces internos, archivos de imágenes, sintaxis de JavaScript, sitemap y 36 fichas. Una prueba automatizada de Chromium cargó las tres páginas en anchos de 320, 375, 390, 430, 768, 1024, 1440 y 1920 px y comprobó que no hubiera desbordamiento horizontal. También verificó navegación por teclado, menú móvil, galería, preguntas frecuentes, filtros, fichas, selección separada por ciudad y validación del formulario. Se interceptó la apertura de WhatsApp para comprobar el número, la codificación y el contenido del mensaje sin enviar una consulta. La prueba automatizada usó los recursos locales, incluidas las fuentes Fredoka y Nunito Sans.

## GitHub Pages

En **Settings → Pages → Build and deployment → Source**, selecciona **GitHub Actions**. El workflow **Publicar en GitHub Pages** se ejecuta con cada cambio en `main` y también se puede iniciar manualmente desde **Actions**.

La configuración anterior publicaba la raíz de `main`. Como allí estaba el README y la portada estaba en `dist/index.html`, Pages generaba la portada a partir del README. El workflow sube el contenido de `dist/` como raíz del sitio y adapta los metadatos, el sitemap y el enlace de `robots.txt` a la URL configurada por Pages. El sitio estático se publica sin compilación.

La dirección del proyecto es [anymuzzops.github.io/Rieysalta/](https://anymuzzops.github.io/Rieysalta/). Los enlaces y recursos usan rutas relativas para funcionar bajo `/Rieysalta/`.

## Filtro por tamaño

El catálogo clasifica por superficie de instalación, calculada como largo × ancho con las medidas de la ficha. Pequeño cubre hasta 12 m², mediano más de 12 y hasta 16 m², grande más de 16 y hasta 24 m², y muy grande más de 24 m². Las fichas muestran las dimensiones exactas cuando están disponibles. Los productos sin medidas aparecen como «Dimensiones por consultar» y quedan fuera de los filtros por tamaño específico.
