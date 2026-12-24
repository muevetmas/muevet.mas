/* ════════════════════════════════════════════════════════════════
   MUEVET+ · la lista de la app (index.html)
   Un campo: el correo (arriba y repetido al final). Lo guarda lista.muevetmas.com (repo muevet-gestion, src/lista.js) y no manda nada.
   De dónde viene cada uno: ?de=reel-como, ?de=historia… y, sin marca, si llega desde Instagram o TikTok.
   Y llama al móvil en 3D (movil3d.js) cuando la página ya se ve.
   ════════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const PERMISO_VERSION = 'lista-2026-12-24';   // cámbiala si cambias la frase de .li-permiso o la de .li-label (en los dos formularios)
  const MOVIL_3D = './movil3d.js?v=2026-12-25a';

  const d = document, raiz = d.documentElement, $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const qs = new URLSearchParams(location.search), navegador = navigator.userAgent || '';
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const API = local ? 'http://localhost:8798/apuntar' : 'https://lista.muevetmas.com/apuntar';

  const de = qs.get('de') || (/Instagram/.test(navegador) ? 'instagram' : /TikTok|musical_ly|Bytedance/i.test(navegador) ? 'tiktok' : '');
  const evento = (detalle) => dispatchEvent(new CustomEvent('muevet:form', { detail: detalle }));   // lo cuenta Visitas (main.js): solo el estado, nunca el correo
  /* Cada error dice lo que ha pasado de verdad; nunca una causa inventada */
  const QUE_PASO = {
    email: 'Ese correo no está bien escrito. Revísalo.',
    red: 'No se ha podido conectar. Revisa la conexión y vuelve a probar.',
    limite: 'Se están apuntando muchos desde esta misma conexión. Prueba dentro de una hora.',
  };

  /* ── El correo ── */
  const altas = $$('[data-lista]').map((caja) => ({ caja, form: caja.querySelector('form'), hecho: caja.querySelector('.li-hecho') })).filter((a) => a.form);
  let empezado = false;
  for (const { caja, form, hecho } of altas) {
    const campo = form.elements.email, boton = form.querySelector('.btn'), estado = form.querySelector('.li-estado');
    const decir = (t) => { estado.textContent = t; form.classList.toggle('is-error', !!t); };
    campo.addEventListener('input', () => { if (estado.textContent) decir(''); });
    campo.addEventListener('focus', () => { if (!empezado) { empezado = true; evento('Empezado'); } });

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
        const x = await fetch(API, { method: 'POST', credentials: 'omit', body: new URLSearchParams({ email, de, web: form.elements.web.value, texto: caja.querySelector('.li-label').textContent.trim() + ' ' + caja.querySelector('.li-permiso').textContent.trim(), version: PERMISO_VERSION }) });
        const j = await x.json().catch(() => ({}));
        r = x.ok && j.ok ? { ok: true } : { error: j.error || 'http_' + x.status };
      } catch (err) { r = { error: 'red' }; }
      boton.disabled = false; boton.textContent = 'Avísame';
      if (!r.ok) { decir(QUE_PASO[r.error] || `No se ha podido guardar (${r.error}). Vuelve a probar.`); evento('Error al enviar'); return; }
      /* Apuntado en uno, apuntado en los dos */
      for (const a of altas) { a.hecho.querySelector('.li-correo').textContent = email; a.form.hidden = true; a.hecho.hidden = false; }
      hecho.focus({ preventScroll: true });
      evento('Enviado');
    });
  }

  /* ── El móvil en 3D: después de pintar la página, nunca antes ──
     El vídeo del móvil plano se aparta para no bajar dos veces lo mismo; si el 3D no puede ir, vuelve. */
  if (!raiz.classList.contains('va-3d')) return;
  const cinta = d.querySelector('.li-app .clip-video'), marco = cinta && cinta.parentNode;
  if (cinta) cinta.remove();
  const plano = (e) => {
    if (e) console.info('Móvil en 3D: no puede ir aquí; se queda el plano.', e.message || e);
    raiz.classList.remove('va-3d', 'lista-3d');
    if (cinta && !cinta.isConnected) { marco.insertBefore(cinta, marco.querySelector('.clip-play')); cinta.addEventListener('playing', () => marco.classList.add('is-ready'), { once: true }); cinta.src = cinta.dataset.src; cinta.play().catch(() => {}); }
  };
  const carga = () => import(MOVIL_3D).then((m) => m.arranca({ viaje: d.getElementById('viaje'), escenario: d.getElementById('escenario'), lienzo: d.getElementById('lienzo'), falla: plano })).catch(plano);
  const luego = () => (window.requestIdleCallback ? requestIdleCallback(carga, { timeout: 1200 }) : setTimeout(carga, 200));
  if (d.readyState === 'complete') luego(); else addEventListener('load', luego, { once: true });
})();
