# Visitas — quién entra en la web y qué hace

Cada visita a muevetmas.com llega como **una fila a una hoja de Google tuya**:
de dónde viene, desde qué dispositivo, qué secciones ve y en qué orden, hasta
dónde baja, cuánto tiempo está, qué toca y si empieza o envía el cuestionario.
Una pestaña **Resumen** lo suma todo y **cada lunes a las 9:00** te llega un
correo con la semana.

Es analítica propia: sin Google Analytics, sin cookies y sin banner.

## Qué no se guarda

- **Ni cookies ni nada en el dispositivo de quien visita.** El identificador de
  cada visita es un número al azar que solo existe mientras la página está
  abierta. Si alguien vuelve mañana, es otra visita: no se puede saber quién es
  ni si es la misma persona.
- **Ni IP, ni nombre, ni nada de lo que se escribe en el cuestionario.** Del
  cuestionario solo llega el estado (empezado, incompleto, enviado) y el
  servicio elegido.
- **No cuentan:** los navegadores que piden no ser rastreados (Global Privacy
  Control o «Do Not Track»), los robots, ni tus propias visitas (ver abajo).
- **Se borra a los 24 meses**, solo, cada lunes.

Todo esto está explicado en `privacidad.html`, sección «Cookies y estadísticas
de visitas». Si tu gestor revisa la web, que mire esa sección.

## 1. Crear la hoja (5 minutos)

1. Entra en [sheets.new](https://sheets.new) con la cuenta
   `info.muevetmas@gmail.com`. Ponle de nombre **MUEVET+ · Visitas** (es una
   hoja nueva, no la de las solicitudes).
2. **Extensiones → Apps Script.** Borra lo que haya y pega **todo** el
   contenido de `VISITAS.gs`. Guarda (icono del disquete).
3. Arriba, en el desplegable de funciones, elige **prepararHoja** y pulsa
   **Ejecutar**. Google pedirá permiso: *Revisar permisos → tu cuenta →
   Configuración avanzada → Ir a (nombre del proyecto) → Permitir*. Pide ver y
   editar la hoja, enviarte el correo de los lunes y programar ese aviso.
   Cuando termine, la hoja tendrá las pestañas Resumen, Visitas y Pruebas.
4. **Implementar → Nueva implementación** → tipo **Aplicación web**:
   - *Ejecutar como*: **Yo**
   - *Quién tiene acceso*: **Cualquier usuario** ← imprescindible
5. **Implementar** y copia la **URL de la aplicación web** (termina en `/exec`).
6. Pásamela. Yo la pongo en las tres páginas
   (`<meta name="muevet-visitas" content="…">`), hago una visita de prueba,
   compruebo que llega a la pestaña **Pruebas** y te pido el «publica».

Si abres esa URL en el navegador debe decir *MUEVET+ · Visitas: activo*.

## 2. Que tus visitas no cuenten

Abre una vez **https://muevetmas.com/?no-contar** en cada navegador que uses
(Safari del móvil, el ordenador…). Desde entonces, tus visitas no cuentan en
ese navegador. Para volver a contarte: **?contar**.

El navegador de dentro de Instagram es otro distinto: si sueles abrir tu web
desde tu perfil, abre también ahí el enlace con `?no-contar`.

Para hacer una visita de prueba que no se mezcle con las de verdad:
**https://muevetmas.com/?probar-visitas** → va a la pestaña **Pruebas**.

## 3. Saber qué publicación trae visitas

El origen (Instagram, Google, WhatsApp, Directo…) se detecta solo. Para saber
**qué** publicación o historia trae gente, añade `utm_campaign` al enlace:

- Bio de Instagram: `https://muevetmas.com/?utm_source=instagram&utm_campaign=bio`
- Una historia: `https://muevetmas.com/?utm_source=instagram&utm_campaign=historia-isak`

Aparece en la columna **Campaña**.

## Cómo leer una fila

| Columna | Qué significa |
| --- | --- |
| Origen | Instagram, Google, WhatsApp, Facebook… **Directo** = escribió la dirección, la tenía guardada o la app no dice de dónde viene. **La propia web** = pasó de una página tuya a otra |
| Dispositivo / Sistema / Navegador | Móvil, Ordenador o Tablet · iOS, Android… · Safari, Chrome, Instagram… |
| Secciones | Las que ha visto, **en el orden en que las vio** |
| Hasta dónde (%) | Lo más abajo que llegó en la página |
| Tiempo (s) | Segundos con la página delante (no cuenta si cambia de app) |
| Toques | Qué ha tocado y dónde. Ej.: `Valoración (medir)` = el botón «Empieza con tu valoración» de la sección Medir; `FAQ: ¿Cuánto cuesta?`; `WhatsApp RUN+ (correr)`; `Barra: Correr` |
| Cuestionario | Empezado · Incompleto (pulsó enviar y faltaba algo) · Enviado · Error al enviar |
| Interés | El servicio marcado en el cuestionario |
| Vio … | 1 si vio esa sección, 0 si no (para el Resumen) |

## Lo que conviene saber

- **No es exacto al 100 %**, ninguna analítica lo es: quien bloquea scripts o
  pide no ser rastreado no cuenta.
- La misma persona en dos días distintos son **dos visitas**. Sin cookies no
  hay forma de reconocerla, y es lo que buscamos.
- Cada página (inicio, privacidad, aviso legal) es una visita aparte.
- Mientras la etiqueta `muevet-visitas` esté vacía, la web no cuenta nada.

## Si cambias el script

**Implementar → Gestionar implementaciones → lápiz → Versión: Nueva versión →
Implementar.** Así la URL no cambia y no hay que tocar la web.

## Cómo está hecho

- `assets/js/main.js`, bloque «Visitas»: observa las secciones, los toques y el
  cuestionario y manda la fila con `fetch` (`keepalive`) a los 8 s, al enviar el
  cuestionario y al salir de la página. Mismo identificador → la misma fila se
  va completando.
- `VISITAS.gs`: el script de la hoja. Guarda o actualiza la fila (con bloqueo
  para envíos simultáneos), descarta envíos viejos que lleguen tarde, convierte
  en texto todo lo que llega (nada se ejecuta como fórmula) y separa las pruebas.
