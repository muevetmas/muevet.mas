# La lista de la app — la portada de muevetmas.com

La portada busca una cosa: **que dejen el correo**, para saber cuánta gente está interesada. Víctor (25-dic): «muy
sencilla», «que no haya tantos botones», «que no te dé mil vueltas» y que se vean claros los beneficios. Por eso solo hay:
Entrenas. ¿Y mejoras? + lo que consiguen + el correo → tres frases con el móvil en 3D → otra vez el correo.
**No añadir nada más sin que lo pida**: en la portada se tocan el campo, «Avísame» y «Privacidad».

- `index.html` · `assets/css/lista.css` · `assets/js/lista.js` (el formulario y la carga del 3D)
- `assets/js/fuente/movil3d.js` (lo que se edita) → `assets/js/movil3d.js` (lo que carga la página)
- `assets/img/lista/`: un vídeo y una foto por pantalla (la foto es el primer fotograma del vídeo)

## Las versiones anteriores, guardadas

- **La web completa** con los servicios (Medir, Entrenar, Correr, App, cuestionario): etiqueta de git
  **`web-completa-2026-12-24`**. Para volver: `git checkout web-completa-2026-12-24 -- .`, borrar los archivos
  de la lista, commit y push a `main`. Hay otra copia en `~/Documents/muevetmas.com completa (24-dic-2026)/`.
- **La lista con la prueba** (25-dic por la tarde: cinco toques y tu número, botón fijo, atajos): commit `8dea231`.
- **La lista larga con 3D** (25-dic por la mañana, 14 pantallas): commit `d218a0a`, rama `lista-de-la-app`.
- **La lista sin 3D** (24-dic, móvil plano): commit `5ccc37c`.
  `git checkout 5ccc37c -- index.html assets/css/lista.css assets/js/lista.js assets/img/lista`

## El móvil en 3D

three.js 0.186.1, servido desde aquí (nada de fuera). Se carga después de pintar la página.

- **Dónde se para**: cada `<section data-escena="…">` lleva un `.li-hueco`; el móvil va de hueco en hueco.
  La postura de cada escena está en `POSES` y su pantalla sale del vídeo del mismo nombre.
- **Mano**: de lado gira, con inercia, y vuelve a su sitio; hacia arriba o abajo la página baja como siempre.
- **Sin 3D**: con movimiento reducido, ahorro de datos, 2G, sin WebGL 2 o si no llega el archivo se queda el
  móvil plano, con los mismos textos y el mismo formulario.
- **Freno**: resolución ×2 como mucho y 3,4 millones de píxeles; un solo vídeo en marcha; parado si no se ve.

Después de tocar la fuente hay que empaquetar (esbuild y three salen de `mvt-promo/node_modules`):

```bash
E=~/Downloads/muevet-plus-fase0/mvt-promo/node_modules; NODE_PATH=$E $E/.bin/esbuild assets/js/fuente/movil3d.js --bundle --minify --format=esm --target=es2020,safari15 --legal-comments=eof --charset=utf8 --outfile=assets/js/movil3d.js
```

Y subir el `?v=` de lo que cambie: `lista.css` y `lista.js` en `index.html`; `movil3d.js` dentro de `lista.js`.

**Cambiar una pantalla**: las grabaciones, sus guiones, la barra de las 9:41 y `codifica.sh` (hace los 6 vídeos
y las 6 fotos) están en `~/Developer/muevet-plus/capturas/lista-3d/herramientas/`, fuera de git. Son de la
cuenta de pruebas con el nombre borrado: nunca grabar «Tú» ni «Coach», ni datos de nadie.

## Lo que se cuenta de la app

Solo funciones que ya están publicadas, comprobadas en el código de `main` el 25-dic-2026. Sin precios.

- Ves lo que levantas · Ves lo que descuidas · Ves si de verdad mejoras.
- **El primer mes gratis** (Víctor, 25-dic): el análisis, el progreso y la IA. Está en el texto
  que la persona acepta, así que **la app tiene que darlo el día que salga**. Hoy en la app no hay ningún cobro.

## El formulario

Está escrito una vez (`#apuntate`); el del final es una copia que hace `lista.js` en `[data-lista-copia]`.
Con cada correo se guarda el texto que la persona tenía delante y `PERMISO_VERSION`. Si cambia `.li-label` o
`.li-permiso`, se sube `PERMISO_VERSION`.

- «¿Querías decir…?» solo sale si el dominio tiene una errata.
- **500 plazas**: el mes gratis es para las 500 primeras personas (Víctor, 25-dic). Al llegar a 500 la página quita la
  oferta sola y deja solo el aviso. Quién la tiene: los que llevan `-mes` al final de `permiso.version`.
- **Cuántas van** («Ya van más de 200»): el número de verdad, de `lista.muevetmas.com/cuantos`, hacia abajo a decenas y a
  partir de 51. Antes, o si el servidor no contesta, no sale. En local, `?ejemplo=200` y `?ejemplo=500` para mirarlo.
- **«Antes que nadie» es una promesa**: el correo con el enlace se manda antes de anunciar la salida en redes.

## Dónde van los correos

A `https://lista.muevetmas.com/apuntar` (repo `muevet-gestion`: `src/lista.js`, `wrangler.lista.toml`), que
los guarda en la base de Gestión, colección `lista`. **No manda correos.** Guarda el correo, de dónde viene,
el día y el texto aceptado.

## De dónde viene cada uno

`muevetmas.com/?de=reel-como`, `?de=historia`… Sin marca, cuenta Instagram o TikTok si se abre desde ahí.

## Publicada

El 25-dic-2026. Si cambia el texto que se acepta: se cambia en `index.html`, se sube `PERMISO_VERSION` y se revisa
`privacidad.html`.

Para volver a publicar: primero `lista.muevetmas.com` (si cambia), luego push a `main`.

El día que salga la app, el correo que se mande tiene que llevar cómo darse de baja.
