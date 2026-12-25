# La lista de la app — la portada de muevetmas.com

La portada busca una cosa: **que dejen el correo**. Víctor (25-dic): cosas que le pasan a todo el mundo, que fluya al
bajar, un juego distinto en cada apartado, los beneficios a la izquierda y a la derecha, más blanco y menos lima, y el correo muy fácil.

1. **Portada**, en blanco: «Entrenas. ¿Y mejoras?», lo que consigue y el correo, sin bajar.
2. **Cuatro preguntas** que se hace cualquiera que entrena. Cada una se queda quieta y bajar es jugar (`.li-cap`):
   la barra se carga · cuatro respuestas llenan el anillo · el cuerpo se da la vuelta · la línea sube hasta la meta.
3. **Varias apps / una**: tabla de dos columnas (`.li-tabla`).
4. **Otra vez el correo**, en oscuro. Arriba hay un «Avísame» que solo sale cuando no hay ningún correo a la vista.

**No añadir nada más sin que lo pida.** El lima, solo en el botón, el anillo y los detalles.

- `index.html` · `assets/css/lista.css` · `assets/js/lista.js` (el formulario y la carga del 3D)
- `assets/js/fuente/movil3d.js` (lo que se edita) → `assets/js/movil3d.js` (lo que carga la página)
- `assets/img/lista/`: un vídeo y una foto por pantalla (la foto es el primer fotograma del vídeo) y `cuerpo/`: el cuerpo de la
  app girado (00–27 media vuelta; 28–35 se enciende lo que falta)
- `assets/img/og-lista.jpg`: la imagen que sale al compartir el enlace

## Las versiones anteriores, guardadas

- **La web completa** con los servicios (Medir, Entrenar, Correr, App, cuestionario): etiqueta de git
  **`web-completa-2026-12-24`**. Para volver: `git checkout web-completa-2026-12-24 -- .`, borrar los archivos
  de la lista, commit y push a `main`. Hay otra copia en `~/Documents/muevetmas.com completa (24-dic-2026)/`.
- **La lista sencilla** (25-dic por la tarde: portada oscura y tres frases): commit `957f84d`.
- **La lista con la prueba** (25-dic por la tarde: cinco toques y tu número, botón fijo, atajos): commit `8dea231`.
- **La lista larga con 3D** (25-dic por la mañana, 14 pantallas): commit `d218a0a`, rama `lista-de-la-app`.
- **La lista sin 3D** (24-dic, móvil plano): commit `5ccc37c`.
  `git checkout 5ccc37c -- index.html assets/css/lista.css assets/js/lista.js assets/img/lista`

## El móvil en 3D

three.js 0.186.1, servido desde aquí (nada de fuera). Se carga después de pintar la página.

- **Dónde se para**: cada `<section data-escena="…">` lleva un `.li-hueco`; el móvil va de hueco en hueco.
  La postura de cada escena está en `POSES` y su pantalla sale del vídeo del mismo nombre. En los apartados que se quedan
  quietos, lo que hace mientras bajas está en `JUEGOS`.
- **Las piezas de cada juego** dicen en el HTML entre qué dos momentos entran (`data-a`, `data-b`, de 0 a 1) y, si se van,
  entre cuáles (`data-c`, `data-d`); `lista.js` les pone `--t` y `--s`. El número que corre, en `CUENTAS`.
- **Mano**: de lado gira, con inercia, y vuelve a su sitio; hacia arriba o abajo la página baja como siempre.
- **Sin 3D**: con movimiento reducido, ahorro de datos, 2G, sin WebGL 2 o si no llega el archivo se queda el
  móvil plano, con los mismos textos y el mismo formulario.
- **Freno**: resolución ×2 como mucho y 3,4 millones de píxeles; un solo vídeo en marcha; parado si no se ve.

Después de tocar la fuente hay que empaquetar (esbuild y three salen de `mvt-promo/node_modules`):

```bash
E=~/Downloads/muevet-plus-fase0/mvt-promo/node_modules; NODE_PATH=$E $E/.bin/esbuild assets/js/fuente/movil3d.js --bundle --minify --format=esm --target=es2020,safari15 --legal-comments=eof --charset=utf8 --outfile=assets/js/movil3d.js
```

Y subir el `?v=` de lo que cambie: `lista.css` y `lista.js` en `index.html`; `movil3d.js` dentro de `lista.js`.

**Cambiar una pantalla**: las grabaciones, sus guiones, la barra de las 9:41 y `codifica.sh` (hace los vídeos
y las fotos) están en `~/Developer/muevet-plus/capturas/lista-3d/herramientas/`, fuera de git. Son de la
cuenta de pruebas con el nombre borrado: nunca grabar «Tú» ni «Coach», ni datos de nadie.

## Lo que se cuenta de la app

Las pantallas son de la versión nueva de la app, con una cuenta de ejemplo (lo dice el pie). **Lo que se ve aquí tiene que
estar en la app el día que salga.** Sin precios. Los números de la página son los de esas pantallas:

- 120 kg × 5 (Entrenar) · 83, «Hoy puedes apretar» (Hoy) · isquios, 4 semanas sin tocar (Análisis) · sentadilla de 107,5 a 120,
  meta 130 (Objetivo). Si se cambia una pantalla, se cambia el número.
- La comparación no nombra ninguna app: habla de llevarlo repartido en varias.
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
