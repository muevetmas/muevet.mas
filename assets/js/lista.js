/* ════════════════════════════════════════════════════════════════
   MUEVET+ · la lista de la app (index.html)
   · El correo: un campo. Está escrito UNA vez en el HTML (#apuntate); el del final es una copia que se hace aquí
     ([data-lista-copia]), así el texto que se acepta es el mismo en los dos. Lo guarda lista.muevetmas.com
     (repo muevet-gestion, src/lista.js) y no manda nada.
   · El plan Fundador (primer mes gratis), para las 100 primeras: cuántas van es el número de verdad (lista.muevetmas.com/cuantos) y al llenarse se quita solo.
   · De dónde viene cada uno: ?de=reel-como, ?de=historia… y, sin marca, si llega desde Instagram o TikTok.
   Y llama al móvil en 3D (movil3d.js) cuando la página ya se ve.
   ════════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const PERMISO_VERSION = 'lista-2026-12-25n';   // cámbiala si cambias la frase de .li-permiso o la de .li-label
  const MOVIL_3D = './movil3d.js?v=2026-12-25k';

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
  let empezado = false, hayPlaza = true, pintaPlazas = () => {};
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
      const pone = boton.textContent; boton.disabled = true; boton.textContent = 'Un momento…';
      const r = await manda('/apuntar', { email, de, web: form.elements.web.value, texto: textoVisto(caja), version: PERMISO_VERSION + (hayPlaza ? '-fundador' : '') });
      boton.disabled = false; boton.textContent = pone;
      if (!r.ok) { decir(QUE_PASO[r.error] || `No se ha podido guardar (${r.error}). Vuelve a probar.`); evento('Error al enviar'); return; }
      raiz.classList.add('ya-apuntado'); pintaPlazas();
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

  /* ── Las 100 plazas de plan Fundador ── Lo que se enseña es lo que hay: cuántas quedan de verdad, de lista.muevetmas.com/cuantos (desde 11 personas), y al llenarse se quita la
     oferta de toda la página. Solo en local, ?ejemplo=50 (o 100) enseña cómo se verá ese día. */
  const PLAZAS = 100, ejemplo = local && Number(qs.get('ejemplo'));
  let dentro = 0;
  /* El tablero en 3D: 100 fichas. Cada una encendida es una persona de verdad (de diez en diez, hacia abajo); la que late es la que puede ser tuya. */
  const tablero = $('.pl-tablero'), LIBRE = 55;
  if (tablero) {
    const fichas = [...Array(PLAZAS)].map((_, i) => { const x = d.createElement('i'); x.style.setProperty('--o', (i % 10) + Math.floor(i / 10)); return x; });
    tablero.append(...fichas);
    /* Repartidas como al azar, pero siempre en el mismo sitio; las que tocan a la tuya, las últimas: que se vea bien */
    const suerte = (i) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); }, junto = (i) => Math.abs(i % 10 - LIBRE % 10) < 2 && Math.abs(Math.floor(i / 10) - Math.floor(LIBRE / 10)) < 2;
    const orden = [...Array(PLAZAS)].map((_, i) => i).filter((i) => i !== LIBRE).sort((a, b) => junto(a) - junto(b) || suerte(a) - suerte(b));
    pintaPlazas = () => {
      const lleno = dentro >= PLAZAS, yo = raiz.classList.contains('ya-apuntado') && hayPlaza;
      const suyas = new Set(orden.slice(0, dentro)); if (lleno) suyas.add(LIBRE);
      fichas.forEach((x, i) => { x.classList.toggle('es-de', suyas.has(i)); x.classList.toggle('es-libre', i === LIBRE && !lleno && !yo); x.classList.toggle('es-mia', i === LIBRE && yo); });
      const [a, b] = yo ? ['Estás dentro.', 'Esta plaza es la tuya.'] : lleno ? ['Las 100 plazas ya están cogidas.', ''] : dentro ? [`Ya hay más de ${dentro} dentro.`, `Quedan menos de ${PLAZAS - dentro}.`] : ['100 plazas.', 'Una es para ti.'];
      $('.pl-t b').textContent = a; $('.pl-t span').textContent = b;
    };
    pintaPlazas();
    if (window.IntersectionObserver && !quieto) {
      const caja = $('.pl-escena'); caja.classList.add('espera'); let cerca = false, pide = 0;
      const gira = () => { pide = 0; const r = caja.getBoundingClientRect(), v = (r.top + r.height / 2) / innerHeight - .5; tablero.style.setProperty('--g', (Math.max(-1, Math.min(1, v)) * -16).toFixed(2) + 'deg'); };
      new IntersectionObserver((es) => { cerca = es[0].isIntersecting; if (cerca) gira(); if (es[0].intersectionRatio > .35) caja.classList.remove('espera'); }, { threshold: [0, .4] }).observe(caja);
      addEventListener('scroll', () => { if (cerca && !pide) pide = requestAnimationFrame(gira); }, { passive: true });
    }
  }
  const plazas = ({ n, lleno }) => {
    dentro = lleno ? PLAZAS : n || 0; pintaPlazas();
    if (lleno) { hayPlaza = false; $$('[data-fundador]').forEach((x) => { x.hidden = true; }); $$('[data-sin-plaza]').forEach((x) => { x.hidden = false; }); return; }
    if (!(n >= 50)) return;   // arriba, solo cuando quedan pocas; el tablero lo cuenta antes
    $$('.li-ya').forEach((x) => { x.textContent = `Quedan menos de ${PLAZAS - n}.`; x.hidden = false; });
  };
  if (ejemplo) plazas({ n: ejemplo, lleno: ejemplo >= PLAZAS });
  else fetch(API + '/cuantos', { credentials: 'omit' }).then((x) => (x.ok ? x.json() : {})).then(plazas).catch(() => { /* sin número no se enseña nada */ });

  /* ── Apuntado: que se lo pase a alguien ── el menú de compartir del móvil y, si no lo hay, WhatsApp */
  $$('.li-pasa').forEach((b) => b.addEventListener('click', async () => {
    const url = 'https://muevetmas.com/?de=amigos', text = 'La app MUEVET+ sale muy pronto.' + (hayPlaza ? ' Los 100 primeros tienen el primer mes gratis.' : '');
    dispatchEvent(new CustomEvent('muevet:toque', { detail: 'Pasárselo a alguien' }));
    if (navigator.share) { try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
  }));

  /* Al principio, y al correo con el cursor puesto. En la escena los enlaces de siempre (#top, #apuntate) no llevan a ningún sitio: está pegada */
  const arriba = () => scrollTo({ top: 0, behavior: 'instant' });
  const alCorreo = () => {
    arriba(); const h = $('.li-hero'); h.style.visibility = 'visible'; h.__k = '';   // la escena la tenía oculta: a un campo oculto no se le puede poner el cursor, y el iPhone solo saca el teclado dentro del toque
    altas[0].form.elements.email.focus({ preventScroll: true });
  };
  $$('a[href="#top"], .skip').forEach((a) => a.addEventListener('click', (e) => { if (!raiz.classList.contains('va-3d')) return; e.preventDefault(); a.matches('.skip') ? alCorreo() : arriba(); }));

  /* ── «Me apunto» arriba: solo cuando no hay ningún correo a la vista ── lleva al de la portada y pone el cursor.
     En la escena, la portada está siempre «en pantalla» aunque no se vea: ahí lo dice el 3D (portadaSeVe). */
  const ir = $('[data-ir]'), vistos = new Set();
  const pintaIr = () => { const si = !vistos.size && !raiz.classList.contains('ya-apuntado'); if (!ir) return; ir.classList.toggle('se-ve', si); ir.tabIndex = si ? 0 : -1; ir.setAttribute('aria-hidden', String(!si)); };
  let porEscena = false; const portadaSeVe = (si) => { porEscena = true; si ? vistos.add(altas[0].caja) : vistos.delete(altas[0].caja); pintaIr(); };
  if (ir && window.IntersectionObserver) {
    const ojo = new IntersectionObserver((es) => { for (const e of es) { if (porEscena && e.target === altas[0].caja) continue; e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target); } pintaIr(); });
    altas.forEach((a) => { vistos.add(a.caja); ojo.observe(a.caja); });
    ir.addEventListener('click', (e) => { e.preventDefault(); alCorreo(); });
  }

  /* ── La comparación: cada fila se enciende al llegar ── */
  const filas = $$('.li-tabla tr');
  if (window.IntersectionObserver) { const ojo = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('se-ve'); ojo.unobserve(e.target); } }), { rootMargin: '0px 0px -14% 0px' }); filas.forEach((f) => ojo.observe(f)); }
  else filas.forEach((f) => f.classList.add('se-ve'));

  /* ── La IA: la conversación se escribe una vez, al llegar ── y enciende arriba las partes que usa. Sin movimiento, está entera. */
  const charla = $('.ia-caja');
  if (charla && window.IntersectionObserver && !quieto) {
    const turnos = $$('.ia-charla li', charla), espera = (ms) => new Promise((si) => setTimeout(si, ms));
    turnos[0].classList.add('ya'); charla.classList.add('ia-espera');
    const habla = async () => {
      for (const t of turnos) {
        if (t.matches('.ia-ella')) { t.classList.add('pensando'); await espera(620); t.classList.remove('pensando'); }
        t.classList.add('ya'); (t.dataset.usa || '').split(' ').filter(Boolean).forEach((n) => $(`[data-parte=${n}]`, charla).classList.add('ya'));
        await espera(t.matches('.ia-ella') ? 950 : 380);
      }
      charla.classList.remove('ia-espera');
    };
    const ojo = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { ojo.disconnect(); dispatchEvent(new CustomEvent('muevet:zona', { detail: 'La IA' })); habla(); } }, { rootMargin: '0px 0px -30% 0px' });
    ojo.observe(charla);
  }

  /* ── Los juegos: bajar es jugar ──
     El 3D avisa de por dónde vas en cada apartado (p, de 0 a 1), así todo va al compás del móvil. Cada pieza dice en el HTML entre
     qué dos momentos entra (data-a, data-b → --t) y, si hace algo más, entre cuáles (data-c, data-d → --s). */
  const noches = $('.j-noches');
  if (noches) {   // 20 noches: 12 sin pantallas (un 6 de media) y 8 con ellas (un 4), mezcladas; x0, su sitio en el calendario; x1, en su montón
    const SIN = [6, 7, 5, 6, 6, 7, 6, 5, 6, 7, 5, 6], CON = [4, 3, 5, 4, 4, 5, 3, 4]; let a = 0, b = 0;
    [...'sscsscscsscscsscscsc'].forEach((q, i) => {
      const sin = q === 's', j = sin ? a++ : b++, m = sin ? 12 : 8, el = d.createElement('i');
      el.className = 'j-noche' + (sin ? ' es-sin' : ''); el.style.cssText = `--n:${i};--h:${(sin ? SIN : CON)[j]};--x0:${((i + .5) / 20 - .5) * .94};--x1:${(sin ? .35 : -.35) + (j - (m - 1) / 2) * (sin ? .0215 : .0285)}`;
      noches.prepend(el);
    });
  }
  const corta = (x) => Math.min(1, Math.max(0, x)), frena = (x) => 1 - Math.pow(1 - x, 3), parejo = (x) => x * x * (3 - 2 * x);
  const tramo = (p, a, b, f = frena) => f(corta((p - a) / (b - a)));
  const coma = (x) => String(x).replace('.', ',');
  const sube = (p) => Math.round(5 * tramo(p, .06, .84, parejo)) * 2.5;   // de 107,5 a 120, de 2,5 en 2,5
  const CUENTAS = {
    barra: (p) => 20 + 40 * (p > .24) + 40 * (p > .5) + 20 * (p > .76),   // cambia cuando los discos llegan, como al cargar de verdad
    anillo: (p) => Math.round(83 * tramo(p, .42, .92, parejo)),
    cuerpo: (p) => 2 + Math.round(2 * tramo(p, .35, .6, parejo)),
    linea: (p) => '+' + (p > .78 ? 16 : p > .56 ? 7 : p > .44 ? 4 : p > .32 ? 3 : 0),   // lo que marca cada evaluación: 61, 64, 65, 68 y 77
    nivel: (p) => coma(107.5 + sube(p)),
    meta: (p) => coma(22.5 - sube(p)),
  };
  /* El cuerpo de la app, girado fotograma a fotograma: 28 de media vuelta y 8 en que se enciende lo que falta */
  const CUERPO = { giro: 28, foco: 8, fotos: null, ultimo: -1 };
  const pintaCuerpo = (lienzo, p) => {
    if (!CUERPO.fotos) CUERPO.fotos = Array.from({ length: CUERPO.giro + CUERPO.foco }, (_, i) => { const f = new Image(); f.decoding = 'async'; f.onload = () => { CUERPO.ultimo = -1; }; f.src = `assets/img/lista/cuerpo/${String(i).padStart(2, '0')}.webp`; return f; });
    let n = Math.round(tramo(p, .02, .66, parejo) * (CUERPO.giro - 1)); if (p > .66) n = CUERPO.giro - 1 + Math.round(corta((p - .66) / .16) * CUERPO.foco);
    if (n === CUERPO.ultimo) return;
    let f = CUERPO.fotos[n]; if (!f.complete || !f.naturalWidth) f = CUERPO.fotos.slice(0, n + 1).reverse().find((x) => x.complete && x.naturalWidth);   // la última que haya llegado
    if (!f) return;
    CUERPO.ultimo = n; const c = lienzo.getContext('2d'); c.clearRect(0, 0, lienzo.width, lienzo.height); c.drawImage(f, 0, 0, lienzo.width, lienzo.height);
  };
  const juegos = {};
  $$('.li-cap').forEach((s) => { juegos[s.dataset.escena] = { p: -1, piezas: $$('[data-a]', s).map((el) => ({ el, a: +el.dataset.a, b: +el.dataset.b, c: +el.dataset.c, d: +el.dataset.d, f: el.matches('.j-lleno, .j-linea, .j-nivel, .j-hoy, .j-noches') ? parejo : frena, fijo: el.matches('.j-nivel, .j-hoy'), ficha: el.matches('.j-ficha') })), numeros: $$('[data-cuenta]', s), cuerpo: $('.j-cuerpo', s) }; });
  const cuenta = (el, p) => { const v = String(CUENTAS[el.dataset.cuenta](p)); if (v !== el.textContent) el.textContent = v; };
  const paso = (n, p) => {
    const j = juegos[n]; if (!j) return;
    if (j.cuerpo) pintaCuerpo(j.cuerpo, p);
    if (j.p === p) return;
    j.p = p;
    for (const x of j.piezas) {
      const t = tramo(p, x.a, x.b, x.f), s = x.d ? tramo(p, x.c, x.d, parejo) : 0;
      x.el.style.setProperty('--t', t.toFixed(4)); if (x.d) x.el.style.setProperty('--s', s.toFixed(4));
      /* Lo que no se ve, oculto de verdad: Safari no repinta un texto cuando su opacidad llega a 0 y al subir lo dejaba a medio borrar */
      const v = !x.fijo && (t < .002 || (x.ficha && s > .998)) ? 'hidden' : ''; if (x.v !== v) x.el.style.visibility = x.v = v;
    }
    j.numeros.forEach((el) => cuenta(el, p));
  };
  const sueltaJuegos = () => { for (const n in juegos) { const j = juegos[n]; j.piezas.forEach((x) => { x.el.style.removeProperty('--t'); x.el.style.removeProperty('--s'); x.el.style.visibility = x.v = ''; }); j.numeros.forEach((el) => cuenta(el, 1)); } $$('.li-dicho, .li-juego, .li-hero').forEach((x) => { x.style.opacity = x.style.visibility = x.style.transform = ''; }); };

  /* ── Los apartados de arriba ── se enciende el que se ve; tocar uno lleva a él */
  const partes = $$('.li-partes a'); let escena3d = null;
  const NOMBRES = { hoy: 'El anillo', entrenar: 'La barra', habitos: 'Las noches', analisis: 'El cuerpo', evolucion: 'La línea', objetivo: 'La meta' };
  const zona = (n) => { partes.forEach((a) => a.setAttribute('aria-current', String(a.hash === '#' + n))); if (NOMBRES[n]) dispatchEvent(new CustomEvent('muevet:zona', { detail: NOMBRES[n] })); };
  partes.forEach((a) => a.addEventListener('click', (e) => { if (escena3d) { e.preventDefault(); escena3d.ve(a.hash.slice(1)); } }));
  const viaje = d.getElementById('viaje'), barra = d.getElementById('nav'), sinPartes = () => barra.classList.toggle('sin-partes', viaje.getBoundingClientRect().bottom < innerHeight * .92);
  addEventListener('scroll', sinPartes, { passive: true }); sinPartes();

  /* ── El móvil en 3D: después de pintar la página, nunca antes ──
     El vídeo del móvil plano se aparta para no bajar dos veces lo mismo; si el 3D no puede ir, vuelve. */
  if (!raiz.classList.contains('va-3d')) return;
  const cinta = d.querySelector('.li-app .clip-video'), marco = cinta && cinta.parentNode;
  if (cinta) cinta.remove();
  const plano = (e) => {
    if (e) console.info('Móvil en 3D: no puede ir aquí; se queda el plano.', e.message || e);
    if (escena3d) escena3d.para(); escena3d = null; porEscena = false;
    raiz.classList.remove('va-3d', 'lista-3d'); sueltaJuegos();
    if (cinta && !cinta.isConnected) { marco.insertBefore(cinta, marco.querySelector('.clip-play')); cinta.addEventListener('playing', () => marco.classList.add('is-ready'), { once: true }); cinta.src = cinta.dataset.src; cinta.play().catch(() => {}); }
  };
  const carga = () => import(MOVIL_3D).then((m) => { if (raiz.classList.contains('va-3d')) escena3d = m.arranca({ viaje, escena: d.getElementById('escena'), lienzo: d.getElementById('lienzo'), paso, zona, portada: portadaSeVe, falla: plano }); }).catch(plano);
  const luego = () => (window.requestIdleCallback ? requestIdleCallback(carga, { timeout: 1200 }) : setTimeout(carga, 200));
  /* Al tumbar el teléfono no cabe la escena: la página plana (con el teclado abierto no cuenta, que también achata la pantalla) */
  const tumbado = matchMedia('(orientation: landscape) and (max-height: 479px)');
  const mira = () => { if (tumbado.matches && raiz.classList.contains('va-3d') && !(d.activeElement && d.activeElement.matches('input'))) plano(); };
  tumbado.addEventListener('change', mira);
  if (d.readyState === 'complete') luego(); else addEventListener('load', luego, { once: true });
})();
