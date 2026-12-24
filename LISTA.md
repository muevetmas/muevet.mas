# La lista de la app — la portada de muevetmas.com

Desde dic-2026 la portada pide un correo: «Deja tu correo y te mando el enlace el día que salga». Desde el
25-dic lleva además un móvil en 3D que se gira con el dedo y, al bajar, enseña lo que hace la app.

- `index.html` · `assets/css/lista.css` · `assets/js/lista.js` (los dos formularios y la carga del 3D)
- `assets/js/fuente/movil3d.js` (lo que se edita) → `assets/js/movil3d.js` (lo que carga la página)
- `assets/img/lista/`: un vídeo y una foto por pantalla (la foto es el primer fotograma del vídeo)

## Las dos versiones anteriores, guardadas

- **La web completa** con los servicios (Medir, Entrenar, Correr, App, cuestionario): etiqueta de git
  **`web-completa-2026-12-24`**. Para volver: `git checkout web-completa-2026-12-24 -- .`, borrar los archivos
  de la lista, commit y push a `main`. Hay otra copia en `~/Documents/muevetmas.com completa (24-dic-2026)/`.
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

Solo funciones que ya están publicadas, comprobadas en el código de `main` el 25-dic-2026. Una frase cada una,
sin precios y sin promesas. Si una cambia o se quita en la app, se cambia aquí.

- Con el móvil: Cómo llegas hoy · Lo que levantas · Lo que repites · Lo que te falta · Lo que descuidas ·
  Si de verdad mejoras.
- «Y todo esto»: Resistencia · Medidas del cuerpo · Nutrición · Ciclo menstrual · Partidos y carreras ·
  Tu entrenador · MUEVET+ IA · Informe en PDF · Tus datos.

## Los dos formularios

Arriba (`#apuntate`) y al final (`#apuntate-abajo`): hacen lo mismo. Con cada correo se guarda el texto que la
persona tenía delante y `PERMISO_VERSION` (`lista.js`). Si se cambia la nota de debajo del correo, se cambia en
los dos y se sube `PERMISO_VERSION`.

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
