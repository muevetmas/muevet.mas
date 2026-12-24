/* ════════════════════════════════════════════════════════════════
   MUEVET+ · la lista de la app (index.html)
   Un campo: el correo. Lo guarda lista.muevetmas.com (repo muevet-gestion, src/lista.js) y no manda nada.
   De dónde viene cada uno: ?de=reel-como, ?de=historia… y, sin marca, si llega desde Instagram o TikTok.
   ════════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const PERMISO_VERSION = 'lista-2026-12-24';   // cámbiala si cambias la frase de #listaPermiso

  const d = document, $ = (s) => d.querySelector(s);
  const qs = new URLSearchParams(location.search), navegador = navigator.userAgent || '';
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const API = local ? 'http://localhost:8798/apuntar' : 'https://lista.muevetmas.com/apuntar';
  const form = $('#listaForm'), campo = $('#l-email'), boton = $('#listaBoton'), estado = $('#listaEstado'), hecho = $('#listaHecho');
  if (!form) return;

  const de = qs.get('de') || (/Instagram/.test(navegador) ? 'instagram' : /TikTok|musical_ly|Bytedance/i.test(navegador) ? 'tiktok' : '');
  const evento = (detalle) => dispatchEvent(new CustomEvent('muevet:form', { detail: detalle }));   // lo cuenta Visitas (main.js): solo el estado, nunca el correo
  const decir = (t) => { estado.textContent = t; form.classList.toggle('is-error', !!t); };
  /* Cada error dice lo que ha pasado de verdad; nunca una causa inventada */
  const QUE_PASO = {
    email: 'Ese correo no está bien escrito. Revísalo.',
    red: 'No se ha podido conectar. Revisa la conexión y vuelve a probar.',
    limite: 'Se están apuntando muchos desde esta misma conexión. Prueba dentro de una hora.',
  };

  campo.addEventListener('input', () => { if (estado.textContent) decir(''); });
  campo.addEventListener('focus', () => evento('Empezado'), { once: true });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = campo.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      decir(email ? QUE_PASO.email : 'Escribe tu correo.');
      campo.focus();
      return;
    }
    decir('');
    boton.disabled = true; boton.textContent = 'Un momento…';
    let r;
    try {
      const x = await fetch(API, { method: 'POST', credentials: 'omit', body: new URLSearchParams({ email, de, web: form.elements.web.value, texto: $('.li-label').textContent.trim() + ' ' + $('#listaPermiso').textContent.trim(), version: PERMISO_VERSION }) });
      const j = await x.json().catch(() => ({}));
      r = x.ok && j.ok ? { ok: true } : { error: j.error || 'http_' + x.status };
    } catch (err) { r = { error: 'red' }; }
    boton.disabled = false; boton.textContent = 'Avísame';
    if (!r.ok) { decir(QUE_PASO[r.error] || `No se ha podido guardar (${r.error}). Vuelve a probar.`); evento('Error al enviar'); return; }
    $('#listaCorreo').textContent = email;
    form.hidden = true; hecho.hidden = false;
    hecho.focus({ preventScroll: true });
    const subir = $('#listaSubir'); if (subir) subir.hidden = true;
    evento('Enviado');
  });

  /* «Quiero que me avises» (abajo): sube y deja el cursor en el correo */
  const subir = $('#listaSubir');
  if (subir) subir.addEventListener('click', () => { setTimeout(() => campo.focus({ preventScroll: true }), 600); });
})();
