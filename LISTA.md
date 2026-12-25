# La lista de la app — la portada de muevetmas.com

La portada busca una cosa: **que dejen el correo**, para saber cuánta gente está interesada. Lo que consiguen se dice
encima del campo: ser de los primeros en descargarla y el primer mes gratis. El orden: Entrenas. ¿Y mejoras? → Pruébala ahora (cinco toques y tu número) →
tres pantallas con el móvil en 3D → Tu primer mes, con todo gratis → Deja de entrenar a ciegas.

- `index.html` · `assets/css/lista.css` · `assets/js/lista.js` (el formulario, la prueba y la carga del 3D)
- `assets/js/fuente/movil3d.js` (lo que se edita) → `assets/js/movil3d.js` (lo que carga la página)
- `assets/img/lista/`: un vídeo y una foto por pantalla (la foto es el primer fotograma del vídeo)

## Las tres versiones anteriores, guardadas

- **La web completa** con los servicios (Medir, Entrenar, Correr, App, cuestionario): etiqueta de git
  **`web-completa-2026-12-24`**. Para volver: `git checkout web-completa-2026-12-24 -- .`, borrar los archivos
  de la lista, commit y push a `main`. Hay otra copia en `~/Documents/muevetmas.com completa (24-dic-2026)/`.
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

## La prueba («Pruébala ahora»)

Las cinco preguntas, sus palabras y la cuenta son las de la app (`src/lib/utils.ts` y `src/lib/causaDelReadiness.ts`).
No sale del navegador y no da consejo: la app tampoco dice si «es normal en ti» hasta tener ocho días.
`node ~/Developer/muevet-plus/capturas/lista-3d/herramientas/cuenta.mjs` compara las 16.807 combinaciones con la
app publicada (`origin/main`). Pasarla antes de publicar y cada vez que la app cambie esas preguntas.

## Lo que se cuenta de la app

Solo funciones que ya están publicadas, comprobadas en el código de `main` el 25-dic-2026. Sin precios.

- Con el móvil: Lo que levantas · Lo que descuidas · Si de verdad mejoras.
- «También lleva»: diez cosas, dos o tres palabras cada una.
- **El primer mes gratis** (Víctor, 25-dic): el análisis, el progreso, MUEVET+ IA y el informe en PDF. Está en el texto
  que la persona acepta, así que **la app tiene que darlo el día que salga**. Hoy en la app no hay ningún cobro.

## El formulario

Está escrito una vez (`#apuntate`); los otros dos sitios son copias que hace `lista.js` en cada `[data-lista-copia]`.
Con cada correo se guarda el texto que la persona tenía delante y `PERMISO_VERSION`. Si cambia `.li-label` o
`.li-permiso`, se sube `PERMISO_VERSION`.

- Escribir menos: `@gmail.com`, `@hotmail.com`… a un toque; «¿Querías decir…?» si el dominio tiene una errata.
- **500 plazas**: el mes gratis es para las 500 primeras personas (Víctor, 25-dic). Al llegar a 500 la página quita la
  oferta sola y deja solo el aviso. Quién la tiene: los que llevan `-mes` al final de `permiso.version`.
- **Cuántas van** («Ya van más de 200»): el número de verdad, de `lista.muevetmas.com/cuantos`, hacia abajo a decenas y a
  partir de 51. Antes, o si el servidor no contesta, no sale. En local, `?ejemplo=200` y `?ejemplo=500` para mirarlo.
- **«Antes que nadie» es una promesa**: el correo con el enlace se manda antes de anunciar la salida en redes.
- «Avísame cuando salga» (`#fija`) acompaña cuando no hay ningún formulario a la vista.

## Dónde van los correos

A `https://lista.muevetmas.com/apuntar` (repo `muevet-gestion`: `src/lista.js`, `wrangler.lista.toml`), que
los guarda en la base de Gestión, colección `lista`. **No manda correos.** Guarda el correo, de dónde viene,
el día y el texto aceptado.

## De dónde viene cada uno

`muevetmas.com/?de=reel-como`, `?de=historia`… Sin marca, cuenta Instagram o TikTok si se abre desde ahí.

## Antes de publicar

- [ ] `lista.muevetmas.com` publicado y probado con un correo de verdad.
- [ ] La fecha en `privacidad.html` (pone «[FECHA DE PUBLICACIÓN]»).
- [ ] El texto de la nota y el apartado de privacidad: vistos por la gestoría, o la decisión de Víctor.
- [ ] «Publica» de Víctor.

El día que salga la app, el correo que se mande tiene que llevar cómo darse de baja.
