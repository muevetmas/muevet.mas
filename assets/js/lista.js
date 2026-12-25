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
  const PERMISO_VERSION = 'lista-2026-12-25e';   // cámbiala si cambias la frase de .li-permiso o la de .li-label
  const MOVIL_3D = './movil3d.js?v=2026-12-25g';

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

  /* ── «Avísame» arriba: solo cuando no hay ningún correo a la vista ── lleva al de la portada y pone el cursor */
  const ir = $('[data-ir]');
  if (ir && window.IntersectionObserver) {
    const vistos = new Set();
    const pinta = () => { const si = !vistos.size && !raiz.classList.contains('ya-apuntado'); ir.classList.toggle('se-ve', si); ir.tabIndex = si ? 0 : -1; ir.setAttribute('aria-hidden', String(!si)); };
    const ojo = new IntersectionObserver((es) => { for (const e of es) e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target); pinta(); });
    altas.forEach((a) => { vistos.add(a.caja); ojo.observe(a.caja); });
    ir.addEventListener('click', (e) => {
      e.preventDefault();
      const { caja, form } = altas[0];   // siempre al de la portada: arriba del todo hay sitio para subirlo por encima del teclado
      form.elements.email.focus({ preventScroll: true });
      caja.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  }

  /* ── La comparación: cada fila se enciende al llegar ── */
  const filas = $$('.li-tabla tr');
  if (window.IntersectionObserver) { const ojo = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('se-ve'); ojo.unobserve(e.target); } }), { rootMargin: '0px 0px -14% 0px' }); filas.forEach((f) => ojo.observe(f)); }
  else filas.forEach((f) => f.classList.add('se-ve'));

  /* ── Los cuatro juegos: bajar es jugar ──
     El 3D avisa de por dónde vas en cada apartado (p, de 0 a 1), así todo va al compás del móvil. Cada pieza dice en el HTML entre
     qué dos momentos entra (data-a, data-b → --t) y, si se va, entre cuáles (data-c, data-d → --s). */
  const corta = (x) => Math.min(1, Math.max(0, x)), frena = (x) => 1 - Math.pow(1 - x, 3), parejo = (x) => x * x * (3 - 2 * x);
  const tramo = (p, a, b, f = frena) => f(corta((p - a) / (b - a)));
  const coma = (x) => String(x).replace('.', ',');
  const CUENTAS = {
    barra: (p) => 20 + 40 * (p > .22) + 40 * (p > .44) + 20 * (p > .66),   // cambia cuando los discos llegan, como al cargar de verdad
    anillo: (p) => Math.round(83 * tramo(p, .36, .78, parejo)),
    cuerpo: (p) => 2 + Math.round(2 * tramo(p, .3, .5, parejo)),
    linea: (p) => '+' + coma(Math.round(5 * tramo(p, .04, .72, parejo)) * 2.5),
  };
  /* El cuerpo de la app, girado fotograma a fotograma: 28 de media vuelta y 8 en que se enciende lo que falta */
  const CUERPO = { giro: 28, foco: 8, fotos: null, ultimo: -1 };
  const pintaCuerpo = (lienzo, p) => {
    if (!CUERPO.fotos) CUERPO.fotos = Array.from({ length: CUERPO.giro + CUERPO.foco }, (_, i) => { const f = new Image(); f.decoding = 'async'; f.onload = () => { CUERPO.ultimo = -1; }; f.src = `assets/img/lista/cuerpo/${String(i).padStart(2, '0')}.webp`; return f; });
    let n = Math.round(tramo(p, .02, .5, parejo) * (CUERPO.giro - 1)); if (p > .5) n = CUERPO.giro - 1 + Math.round(corta((p - .5) / .14) * CUERPO.foco);
    if (n === CUERPO.ultimo) return;
    let f = CUERPO.fotos[n]; if (!f.complete || !f.naturalWidth) f = CUERPO.fotos.slice(0, n + 1).reverse().find((x) => x.complete && x.naturalWidth);   // la última que haya llegado
    if (!f) return;
    CUERPO.ultimo = n; const c = lienzo.getContext('2d'); c.clearRect(0, 0, lienzo.width, lienzo.height); c.drawImage(f, 0, 0, lienzo.width, lienzo.height);
  };
  const juegos = {};
  $$('.li-cap').forEach((s) => { juegos[s.dataset.escena] = { p: -1, piezas: $$('[data-a]', s).map((el) => ({ el, a: +el.dataset.a, b: +el.dataset.b, c: el.dataset.c && +el.dataset.c, d: el.dataset.d && +el.dataset.d })), numero: $('[data-cuenta]', s), cuerpo: $('.j-cuerpo', s) }; });
  const paso = (n, p) => {
    const j = juegos[n]; if (!j) return;
    if (j.cuerpo) pintaCuerpo(j.cuerpo, p);
    if (Math.abs(j.p - p) < .0004) return;
    j.p = p;
    for (const x of j.piezas) { const suave = x.el.matches('.j-lleno, .es-traza, .j-cuerpo') ? parejo : frena; x.el.style.setProperty('--t', tramo(p, x.a, x.b, suave).toFixed(4)); if (x.d) x.el.style.setProperty('--s', tramo(p, x.c, x.d, parejo).toFixed(4)); }
    if (j.numero) { const v = String(CUENTAS[j.numero.dataset.cuenta](p)); if (v !== j.numero.textContent) j.numero.textContent = v; }
  };
  const sueltaJuegos = () => { for (const n in juegos) { const j = juegos[n]; j.piezas.forEach((x) => { x.el.style.removeProperty('--t'); x.el.style.removeProperty('--s'); }); if (j.numero) j.numero.textContent = CUENTAS[j.numero.dataset.cuenta](1); } $$('.li-dicho').forEach((x) => { x.style.opacity = x.style.visibility = ''; }); };

  /* ── El móvil en 3D: después de pintar la página, nunca antes ──
     El vídeo del móvil plano se aparta para no bajar dos veces lo mismo; si el 3D no puede ir, vuelve. */
  if (!raiz.classList.contains('va-3d')) return;
  const cinta = d.querySelector('.li-app .clip-video'), marco = cinta && cinta.parentNode;
  if (cinta) cinta.remove();
  const plano = (e) => {
    if (e) console.info('Móvil en 3D: no puede ir aquí; se queda el plano.', e.message || e);
    raiz.classList.remove('va-3d', 'lista-3d'); sueltaJuegos();
    if (cinta && !cinta.isConnected) { marco.insertBefore(cinta, marco.querySelector('.clip-play')); cinta.addEventListener('playing', () => marco.classList.add('is-ready'), { once: true }); cinta.src = cinta.dataset.src; cinta.play().catch(() => {}); }
  };
  const carga = () => import(MOVIL_3D).then((m) => m.arranca({ viaje: d.getElementById('viaje'), escenario: d.getElementById('escenario'), lienzo: d.getElementById('lienzo'), paso, falla: plano })).catch(plano);
  const luego = () => (window.requestIdleCallback ? requestIdleCallback(carga, { timeout: 1200 }) : setTimeout(carga, 200));
  if (d.readyState === 'complete') luego(); else addEventListener('load', luego, { once: true });
})();
