/* ════════════════════════════════════════════════════════════════
   MUEVET+ · la lista de la app (index.html)
   · El correo: un campo. Está escrito UNA vez en el HTML (#apuntate); el del final es una copia que se hace aquí
     ([data-lista-copia]), así el texto que se acepta es el mismo en los dos. Lo guarda lista.muevetmas.com
     (repo muevet-gestion, src/lista.js) y no manda nada.
   · El mes gratis, para las 500 primeras: cuántas van es el número de verdad (lista.muevetmas.com/cuantos) y al llenarse se quita solo.
   · De dónde viene cada uno: ?de=reel-como, ?de=historia… y, sin marca, si llega desde Instagram o TikTok.
   Y llama al móvil en 3D (movil3d.js) cuando la página ya se ve.
   ════════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const PERMISO_VERSION = 'lista-2026-12-25d';   // cámbiala si cambias la frase de .li-permiso o la de .li-label
  const MOVIL_3D = './movil3d.js?v=2026-12-25a';

  const d = document, raiz = d.documentElement, $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const qs = new URLSearchParams(location.search), navegador = navigator.userAgent || '';
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const API = local ? 'http://localhost:8798' : 'https://lista.muevetmas.com';
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const de = qs.get('de') || (/Instagram/.test(navegador) ? 'instagram' : /TikTok|musical_ly|Bytedance/i.test(navegador) ? 'tiktok' : '');
  /* Lo que la persona tiene delante al apuntarse, sin lo que esté escondido: es lo que se guarda como aceptado */
  const textoVisto = (caja) => ['.li-label', '.li-permiso'].map((s) => { const x = $(s, caja).cloneNode(true); if ($(s, caja).closest('[hidden]')) return ''; $$('[hidden]', x).forEach((y) => y.remove()); return x.textContent; }).join(' ').replace(/\s+/g, ' ').trim();
  const evento = (detalle) => dispatchEvent(new CustomEvent('muevet:form', { detail: detalle }));   // lo cuenta Visitas (main.js): solo el estado, nunca el correo
  const manda = async (ruta, datos) => {
    try {
      const x = await fetch(API + ruta, { method: 'POST', credentials: 'omit', body: new URLSearchParams(datos) });
      const j = await x.json().catch(() => ({}));
      return x.ok && j.ok ? { ok: true } : { error: j.error || 'http_' + x.status };
    } catch (err) { return { error: 'red' }; }
  };
  /* Cada error dice lo que ha pasado de verdad; nunca una causa inventada */
  const QUE_PASO = {
    email: 'Ese correo no está bien escrito. Revísalo.',
    red: 'No se ha podido conectar. Revisa la conexión y vuelve a probar.',
    limite: 'Se están apuntando muchos desde esta misma conexión. Prueba dentro de una hora.',
  };

  /* ── La errata del dominio, antes de guardar: un correo mal escrito es una persona perdida ── */
  const CASAS = ['gmail.com', 'hotmail.com', 'hotmail.es', 'icloud.com', 'outlook.com', 'outlook.es', 'yahoo.es', 'yahoo.com'];
  const BUENOS = /^((hotmail|outlook|live|yahoo|msn)\.[a-z]{2,3}(\.[a-z]{2})?|(gmail|googlemail|ymail|mail|gmx|me|mac|icloud|aol|proton|protonmail|telefonica)\.[a-z]{2,3})$/;
  const RAROS = /^(gmail|icloud)\.(?!com$)/;   // gmail.es y gmail.con no existen
  const lejos = (a, b) => {
    const m = [...Array(a.length + 1)].map((_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { const c = a[i - 1] === b[j - 1] ? 0 : 1; m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + c); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) m[i][j] = Math.min(m[i][j], m[i - 2][j - 2] + 1); }
    return m[a.length][b.length];
  };
  const errata = (email) => {
    const i = email.lastIndexOf('@'), dom = email.slice(i + 1).toLowerCase();
    if (CASAS.includes(dom) || (/\.con$/.test(dom) ? false : BUENOS.test(dom) && !RAROS.test(dom))) return '';
    if (RAROS.test(dom)) return email.slice(0, i + 1) + dom.split('.')[0] + '.com';
    const [cerca, n] = CASAS.map((c) => [c, lejos(dom, c)]).sort((a, b) => a[1] - b[1])[0];
    return n <= 2 ? email.slice(0, i + 1) + cerca : '';
  };

  /* ── Las copias del formulario ── */
  const molde = d.getElementById('apuntate');
  $$('[data-lista-copia]').forEach((sitio, i) => {
    const c = molde.cloneNode(true), n = '-' + (i + 2);
    c.id = sitio.dataset.listaCopia; $$('noscript', c).forEach((x) => x.remove());
    $$('[id]', c).forEach((x) => { x.id += n; });
    $$('[for]', c).forEach((x) => { x.htmlFor += n; });
    $$('[aria-describedby]', c).forEach((x) => { x.setAttribute('aria-describedby', x.getAttribute('aria-describedby').split(' ').map((y) => y + n).join(' ')); });
    sitio.replaceWith(c);
  });

  /* ── El correo ── */
  const altas = $$('[data-lista]').map((caja) => ({ caja, form: $('form', caja), hecho: $('.li-hecho', caja) }));
  let empezado = false, hayMes = true;
  for (const { caja, form, hecho } of altas) {
    const campo = form.elements.email, boton = $('.btn', form), estado = $('.li-estado', form), duda = $('.li-duda', form);
    const decir = (t) => { estado.textContent = t; form.classList.toggle('is-error', !!t); };
    campo.addEventListener('input', () => { if (estado.textContent) decir(''); duda.hidden = true; });
    campo.addEventListener('focus', () => { if (!empezado) { empezado = true; evento('Empezado'); } });
    duda.addEventListener('click', (e) => {
      const b = e.target.closest('[data-duda]'); if (!b) return;
      if (b.dataset.duda === 'si') campo.value = $('.li-duda-c', duda).textContent;
      duda.hidden = true; guarda(campo.value.trim());
    });

    async function guarda(email) {
      decir('');
      boton.disabled = true; boton.textContent = 'Un momento…';
      const r = await manda('/apuntar', { email, de, web: form.elements.web.value, texto: textoVisto(caja), version: PERMISO_VERSION + (hayMes ? '-mes' : '') });
      boton.disabled = false; boton.textContent = 'Avísame';
      if (!r.ok) { decir(QUE_PASO[r.error] || `No se ha podido guardar (${r.error}). Vuelve a probar.`); evento('Error al enviar'); return; }
      raiz.classList.add('ya-apuntado');
      /* Apuntado en uno, apuntado en todos */
      for (const a of altas) { $('.li-correo', a.hecho).textContent = email; a.form.hidden = true; a.hecho.hidden = false; }
      campo.blur(); hecho.focus({ preventScroll: true }); hecho.scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' });
      evento('Enviado');
    }
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (boton.disabled) return;
      const email = campo.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { decir(email ? QUE_PASO.email : 'Escribe tu correo.'); campo.focus(); return; }
      const mejor = errata(email);
      if (mejor && duda.hidden) { $('.li-duda-c', duda).textContent = mejor; duda.hidden = false; return; }
      duda.hidden = true; guarda(email);
    });
  }

  /* ── Las 500 plazas ── Lo que se enseña es lo que hay: cuántas van, de lista.muevetmas.com/cuantos, y al llenarse se quita la
     oferta de toda la página. Solo en local, ?ejemplo=200 (o 500) enseña cómo se verá ese día. */
  const PLAZAS = 500, ejemplo = local && Number(qs.get('ejemplo'));
  const plazas = ({ n, lleno }) => {
    if (lleno) { hayMes = false; $$('[data-mes]').forEach((x) => { x.hidden = true; }); $$('[data-sin-mes]').forEach((x) => { x.hidden = false; }); return; }
    if (!(n > 0)) return;
    $$('.li-ya').forEach((x) => { x.textContent = `Ya van más de ${n}.`; x.hidden = false; });
  };
  if (ejemplo) plazas({ n: ejemplo, lleno: ejemplo >= PLAZAS });
  else fetch(API + '/cuantos', { credentials: 'omit' }).then((x) => (x.ok ? x.json() : {})).then(plazas).catch(() => { /* sin número no se enseña nada */ });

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
