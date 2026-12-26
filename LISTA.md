# La lista de la app — la portada de muevetmas.com

La portada busca una cosa: **que dejen el correo**. Víctor (25-dic): cosas que le pasan a todo el mundo, que fluya al
bajar, un juego distinto en cada apartado, los beneficios a la izquierda y a la derecha, más blanco y menos lima, y el correo muy fácil.

1. **Portada**, en blanco: «Entrenas. Pero ¿sabes si estás mejorando día a día?», «Deja de entrenar a ciegas.» y el correo, sin bajar.
2. **Los seis apartados de la app**, en su orden (Hoy, Entrenar, Hábitos, Análisis, Evolución, Objetivo). Cada uno: una pregunta que se
   hace cualquiera que entrena, un juego que avanza al bajar, un número y una frase. Arriba se ve en cuál estás, y tocar uno lleva a él.
3. **La IA** (`#ia`): una conversación de ejemplo que enciende los apartados que usa.
4. **Varias apps / una**: tabla de dos columnas (`.li-tabla`).
5. **Las 100 plazas en 3D y otra vez el correo**, en oscuro. Arriba hay un «Me apunto» que solo sale cuando no hay ningún correo a la vista.

**No añadir nada más sin que lo pida.** El lima, solo en el botón, los juegos y los detalles.

- `index.html` · `assets/css/lista.css` · `assets/js/lista.js` (el formulario y la carga del 3D)
- `assets/js/fuente/movil3d.js` (la escena) y `iphone.js` (el móvil) se editan → `assets/js/movil3d.js` es lo que carga la página
- `assets/img/lista/`: un vídeo y una foto por pantalla (la foto es el primer fotograma del vídeo) y `cuerpo/`: el cuerpo de la
  app girado (00–27 media vuelta; 28–35 se enciende lo que falta)
- `assets/img/lista/producto.webp`: los dos móviles que había al final hasta el 25-dic (ya no se usa; está para poder volver)
- `assets/img/og-lista.jpg`: la imagen que sale al compartir el enlace

## Las versiones anteriores, guardadas

- **La web completa** con los servicios (Medir, Entrenar, Correr, App, cuestionario): etiqueta de git
  **`web-completa-2026-12-24`**. Para volver: `git checkout web-completa-2026-12-24 -- .`, borrar los archivos
  de la lista, commit y push a `main`. Hay otra copia en `~/Documents/muevetmas.com completa (24-dic-2026)/`.
- **La lista con «más barato» y los dos móviles al final** (25-dic por la noche): commit `1424248`.
- **La lista sin la IA** (25-dic por la noche: seis apartados y la tabla corta): commit `72b4aae`.
- **La lista de las cuatro preguntas** (25-dic por la tarde: el móvil iba de hueco en hueco, con el logo detrás): commit `4b499d7`.
- **La lista sencilla** (25-dic por la tarde: portada oscura y tres frases): commit `957f84d`.
- **La lista con la prueba** (25-dic por la tarde: cinco toques y tu número, botón fijo, atajos): commit `8dea231`.
- **La lista larga con 3D** (25-dic por la mañana, 14 pantallas): commit `d218a0a`, rama `lista-de-la-app`.
- **La lista sin 3D** (24-dic, móvil plano): commit `5ccc37c`.
  `git checkout 5ccc37c -- index.html assets/css/lista.css assets/js/lista.js assets/img/lista`

## El móvil en 3D

three.js 0.186.1, servido desde aquí (nada de fuera). Se carga después de pintar la página.

- **Una sola escena**: `.li-escena` se queda pegada a la pantalla dentro de un tramo largo (`.li-viaje`). Nada de lo que hay en ella
  se mueve con la página: todo (textos, juegos, postura y pantalla del móvil) sale de un solo número, por dónde vas. Por eso
  subir es exactamente lo mismo que bajar, al revés. **No meter dentro nada que se mueva por su cuenta con la página.**
- **Cuánto se baja**: `--inicio`, `--paso` y `--cola` en `.li-viaje` (centésimas de pantalla).
- **Las posturas** están en `POSES`; la única vuelta entera es de la portada a Hoy, y ahí se ve por detrás.
- **Las pantallas**: `assets/img/lista/<apartado>.jpg` y `.mp4`. El vídeo solo arranca si te paras a mirarlo; deprisa, se ven las fotos.
- **Las piezas de cada juego** dicen en el HTML entre qué dos momentos entran (`data-a`, `data-b`, de 0 a 1) y, si se van,
  entre cuáles (`data-c`, `data-d`); `lista.js` les pone `--t` y `--s`. El número que corre, en `CUENTAS`.
- **Mano**: de lado gira, con inercia, y vuelve a su sitio; hacia arriba o abajo la página baja como siempre.
- **Sin 3D**: con movimiento reducido, ahorro de datos, 2G, sin WebGL 2, con el teléfono tumbado o si no llega el archivo, los seis
  apartados van uno debajo de otro, cada uno con su pantalla, y el mismo formulario.
- **El móvil** está en `iphone.js`; el símbolo de la trasera es `SIMBOLO`, y quitarlo es borrar esa pieza.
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

- 83, «Hoy puedes apretar» (Hoy) · 120 kg × 5 (Entrenar) · sueño 6 sin pantallas y 4 con ellas (Hábitos) · isquios, 4 semanas sin
  tocar (Análisis) · recuperación de 61 a 77 (Evolución) · sentadilla 120, meta 130 (Objetivo). Si se cambia una pantalla, se cambia el número.
- La app cuenta, no explica causas: «6 frente a 4», nunca «duermes mejor por no mirar el móvil».
- La comparación no nombra ninguna app: habla de llevarlo repartido en varias.
- **La IA** (`#ia`, Víctor, 25-dic): conversación de ejemplo con los números de esas mismas pantallas (83, 4 semanas, 10 kg) y 18 g de
  proteína. Hablar con ella todavía no está en la app: por eso lleva «En camino», «Ejemplo» y la nota de abajo. Cuando esté, se quitan
  la marca y la segunda frase de la nota. Lo que sí hace ya es analizar entrenos y recuperación.
- **Nutrición**: en la app la persona pone su objetivo y apunta lo que lleva. La página no dice que la app haga dietas.
- **El plan Fundador, para los 100 primeros**: desde el 27-dic la página no cuenta qué incluye (Víctor: «quita lo de primer mes gratis;
  solo lo de avisarte cuando esté disponible en la App Store»). Se cuenta en las historias, y quien se apunta mientras queda plaza sigue
  llevando `-fundador`: **la app tiene que dárselo**. Aquí no se dice ningún precio.

## El formulario

Está escrito una vez (`#apuntate`); el del final es una copia que hace `lista.js` en `[data-lista-copia]`.
Con cada correo se guarda el texto que la persona tenía delante y `PERMISO_VERSION`. Si cambia `.li-label` o
`.li-permiso`, se sube `PERMISO_VERSION`.

- «¿Querías decir…?» solo sale si el dominio tiene una errata.
- **100 plazas de plan Fundador** (Víctor, 25-dic; antes eran 500 con el primer mes, y no llegó a apuntarse nadie). Al llegar a 100
  la página quita la oferta sola y deja solo el aviso. Quién la tiene: los que llevan `-fundador` al final de `permiso.version`.
  El número está en dos sitios: `PLAZAS` en `lista.js` y en `src/lista.js` de `muevet-gestion`.
- **El tablero** (`#plazas`): 100 fichas en 3D hechas con CSS. Las encendidas son personas de verdad: el número sale de
  `lista.muevetmas.com/cuantos`, que lo da hacia abajo a decenas y a partir de 11. Antes, o si el servidor no contesta, solo se
  enciende la tuya y pone «100 plazas. Una es para ti.». **Nunca se pone un número a mano ni nombres.**
  En local, `?ejemplo=20`, `?ejemplo=50` y `?ejemplo=100` para mirarlo.
- **Pasárselo a alguien**: al apuntarse sale un botón que abre el menú de compartir (o WhatsApp) con `?de=amigos`.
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
