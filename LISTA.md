# La lista de la app — la portada de muevetmas.com

Desde dic-2026 la portada pide un correo y nada más: «Deja tu correo y te mando el enlace el día que salga».
`index.html` + `assets/css/lista.css` + `assets/js/lista.js` + `assets/img/lista/`.

## La web completa, guardada

La web con los servicios (Medir, Entrenar, Correr, App, cuestionario) está tal cual en la etiqueta de git
**`web-completa-2026-12-24`**. Para volver a ella: `git checkout web-completa-2026-12-24 -- .`, borrar los
archivos de la lista, commit y push a `main`. También hay una copia en
`~/Documents/muevetmas.com completa (24-dic-2026)/`.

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
