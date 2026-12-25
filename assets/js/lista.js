/* ════════════════════════════════════════════════════════════════
   MUEVET+ · la lista de la app (index.html)
   · El correo: un campo. Está escrito UNA vez en el HTML (#apuntate); los otros dos sitios son copias que se hacen aquí
     ([data-lista-copia]), así el texto que se acepta es el mismo en los tres. Lo guarda lista.muevetmas.com
     (repo muevet-gestion, src/lista.js) y no manda nada.
   · Las 500 plazas del mes gratis: cuántas van es el número de verdad (lista.muevetmas.com/cuantos) y al llenarse se cierran solas.
   · La prueba: cinco toques y el número, con la cuenta de la app. No sale del navegador.
   · De dónde viene cada uno: ?de=reel-como, ?de=historia… y, sin marca, si llega desde Instagram o TikTok.
   Y llama al móvil en 3D (movil3d.js) cuando la página ya se ve.
   ════════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const PERMISO_VERSION = 'lista-2026-12-25c';   // cámbiala si cambias la frase de .li-permiso o la de .li-label
  const MOVIL_3D = './movil3d.js?v=2026-12-25a';

  const d = document, raiz = d.documentElement, $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const qs = new URLSearchParams(location.search), navegador = navigator.userAgent || '';
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const API = local ? 'http://localhost:8798' : 'https://lista.muevetmas.com';
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const de = qs.get('de') || (/Instagram/.test(navegador) ? 'instagram' : /TikTok|musical_ly|Bytedance/i.test(navegador) ? 'tiktok' : '');
  /* Lo que la persona tiene delante al apuntarse, sin lo que esté escondido: es lo que se guarda como aceptado */
  const textoVisto = (caja) => ['.li-label', '.li-plazas-t', '.li-permiso'].map((s) => { const x = $(s, caja).cloneNode(true); if ($(s, caja).closest('[hidden]')) return ''; $$('[hidden]', x).forEach((y) => y.remove()); return x.textContent; }).join(' ').replace(/\s+/g, ' ').trim();
  const evento = (detalle) => dispatchEvent(new CustomEvent('muevet:form', { detail: detalle }));   // lo cuenta Visitas (main.js): solo el estado, nunca el correo
  const cuenta = (que) => dispatchEvent(new CustomEvent('muevet:toque', { detail: que }));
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

  /* ── Escribir menos: los finales más usados, a un toque, y la errata del dominio antes de guardar ── */
  const ATAJOS = ['gmail.com', 'hotmail.com', 'icloud.com', 'outlook.com', 'yahoo.es'];
  const atajosPara = (v) => {
    const t = v.trim(), i = t.indexOf('@');
    if (/\s/.test(t) || i === 0 || t.length < 3) return [];
    if (i < 0) return ATAJOS.slice(0, 3);
    const dom = t.slice(i + 1).toLowerCase();
    return ATAJOS.includes(dom) ? [] : ATAJOS.filter((x) => x.startsWith(dom)).slice(0, 3);
  };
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
    const campo = form.elements.email, boton = $('.btn', form), estado = $('.li-estado', form), atajos = $('.li-atajos', form), duda = $('.li-duda', form);
    const decir = (t) => { estado.textContent = t; form.classList.toggle('is-error', !!t); };
    const pintaAtajos = () => {
      const l = atajosPara(campo.value); atajos.hidden = !l.length;
      atajos.replaceChildren(...l.map((x) => { const b = d.createElement('button'); b.type = 'button'; b.className = 'li-ficha'; b.textContent = '@' + x; b.dataset.dominio = x; return b; }));
    };
    campo.addEventListener('input', () => { if (estado.textContent) decir(''); duda.hidden = true; pintaAtajos(); });
    campo.addEventListener('focus', () => { if (!empezado) { empezado = true; evento('Empezado'); } });
    atajos.addEventListener('pointerdown', (e) => e.preventDefault());   // que no se cierre el teclado
    atajos.addEventListener('click', (e) => {
      const b = e.target.closest('[data-dominio]'); if (!b) return;
      campo.value = campo.value.trim().split('@')[0] + '@' + b.dataset.dominio; pintaAtajos(); decir(''); campo.focus({ preventScroll: true });
    });
    duda.addEventListener('click', (e) => {
      const b = e.target.closest('[data-duda]'); if (!b) return;
      if (b.dataset.duda === 'si') campo.value = $('.li-duda-c', duda).textContent;
      duda.hidden = true; guarda(campo.value.trim());
    });

    async function guarda(email) {
      decir(''); atajos.hidden = true;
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
      if (mejor && duda.hidden) { $('.li-duda-c', duda).textContent = mejor; duda.hidden = false; atajos.hidden = true; return; }
      duda.hidden = true; guarda(email);
    });

    /* ── Mandársela a alguien ── */
    const pasa = $('.li-manda', hecho);
    pasa.addEventListener('click', async () => {
      const url = 'https://muevetmas.com/?de=amigo', texto = 'Mira esta app: te dice si de verdad mejoras entrenando. Sale muy pronto.';
      cuenta('Mandársela a alguien');
      if (navigator.share) { try { await navigator.share({ text: texto, url }); } catch (err) { /* ha cerrado la hoja de compartir */ } return; }
      try { await navigator.clipboard.writeText(url); pasa.textContent = 'Enlace copiado'; } catch (err) { pasa.textContent = 'muevetmas.com'; }
    });
  }

  /* ── Las 500 plazas ── Lo que se enseña es lo que hay: cuántas van, de lista.muevetmas.com/cuantos, y al llenarse se quita la
     oferta de toda la página. Solo en local, ?ejemplo=200 (o 500) enseña cómo se verá ese día. */
  const PLAZAS = 500, ejemplo = local && Number(qs.get('ejemplo'));
  const plazas = ({ n, lleno }) => {
    if (lleno) { hayMes = false; $$('[data-mes]').forEach((x) => { x.hidden = true; }); $$('[data-sin-mes]').forEach((x) => { x.hidden = false; }); return; }
    if (!(n > 0)) return;
    $$('.li-ya').forEach((x) => { $('p', x).textContent = `Ya van más de ${n}.`; $('i', x).style.setProperty('--van', n / PLAZAS); x.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => x.classList.add('se-ve'))); });
  };
  if (ejemplo) plazas({ n: ejemplo, lleno: ejemplo >= PLAZAS });
  else fetch(API + '/cuantos', { credentials: 'omit' }).then((x) => (x.ok ? x.json() : {})).then(plazas).catch(() => { /* sin número no se enseña nada */ });

  /* ── «Avísame cuando salga»: el correo siempre a un toque ── */
  const fija = d.getElementById('fija');
  if (fija && 'IntersectionObserver' in window) {
    const aLaVista = new Set(), io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? aLaVista.add(e.target) : aLaVista.delete(e.target)));
      const ve = !aLaVista.size; fija.classList.toggle('se-ve', ve); fija.tabIndex = ve ? 0 : -1; fija.setAttribute('aria-hidden', String(!ve));
    });
    [...altas.map((a) => a.caja), d.getElementById('tarjeta'), $('.li-hero .li-copy'), $('.foot')].forEach((x) => x && io.observe(x));
    fija.addEventListener('click', (e) => {
      e.preventDefault();
      const a = altas.map((x) => ({ ...x, r: x.caja.getBoundingClientRect() })).filter((x) => x.r.height).sort((p, q) => Math.abs(p.r.top) - Math.abs(q.r.top))[0];
      a.caja.scrollIntoView({ block: 'center', behavior: 'auto' }); a.form.elements.email.focus({ preventScroll: true });
    });
  }

  /* ── La prueba ──
     Las palabras y la cuenta son las de la app (src/lib/utils.ts: SLIDER_LABELS y calcReadinessScore; «lo que más te baja»,
     src/lib/causaDelReadiness.ts). Si cambian allí, cambian aquí: capturas/lista-3d/herramientas/cuenta.mjs las compara. */
  const PREGUNTAS = [
    { k: 'quality', t: '¿Cómo has dormido?', n: 'la calidad del sueño', p: ['Muy malo', 'Malo', 'Flojo', 'Regular', 'Bueno', 'Muy bueno', 'Excelente'] },
    { k: 'fatigue', t: '¿Cuánta fatiga tienes?', n: 'la fatiga', reves: true, p: ['Sin fatiga', 'Mínima', 'Ligera', 'Moderada', 'Alta', 'Muy alta', 'Agotado'] },
    { k: 'pain', t: '¿Te duele algún músculo?', n: 'el dolor muscular', reves: true, p: ['Sin dolor', 'Mínimo', 'Ligero', 'Moderado', 'Alto', 'Muy alto', 'Extremo'] },
    { k: 'mood', t: '¿Qué tal de ánimo?', n: 'el ánimo', p: ['Muy bajo', 'Bajo', 'Flojo', 'Neutro', 'Bueno', 'Muy bueno', 'Excelente'] },
    { k: 'stress', t: '¿Cuánto estrés llevas?', n: 'el estrés', reves: true, p: ['Sin estrés', 'Mínimo', 'Ligero', 'Moderado', 'Alto', 'Muy alto', 'Extremo'] },
  ];
  const numero = (r) => Math.round((PREGUNTAS.reduce((s, q) => s + (q.reves ? 8 - r[q.k] : r[q.k]), 0) / 5 - 1) / 6 * 100);
  const loQueBaja = (r) => PREGUNTAS.map((q) => ({ q, v: r[q.k], puntos: Math.round((q.reves ? r[q.k] - 1 : 7 - r[q.k]) * 100 / 30) })).sort((a, b) => b.puntos - a.puntos)[0];
  const tarjeta = d.getElementById('tarjeta');
  if (tarjeta) {
    const preg = d.getElementById('preg'), res = d.getElementById('res'), regla = d.getElementById('regla'), palabra = d.getElementById('pregP'), titulo = d.getElementById('pregT'), atras = d.getElementById('pregAtras');
    let i = 0, r = {}, espera = 0, dentro = false;
    regla.append(...Array.from({ length: 7 }, (_, n) => { const b = d.createElement('button'); b.type = 'button'; b.dataset.v = n + 1; return b; }));
    const marca = (v) => $$('button', regla).forEach((b) => { b.classList.toggle('es-si', +b.dataset.v === v); b.setAttribute('aria-pressed', String(+b.dataset.v === v)); });
    const pon = () => {
      const q = PREGUNTAS[i];
      d.getElementById('pregN').textContent = (i + 1) + ' de 5'; titulo.textContent = q.t; atras.hidden = i === 0;
      d.getElementById('pregA').textContent = q.p[0]; d.getElementById('pregB').textContent = q.p[6];
      $$('button', regla).forEach((b, n) => b.setAttribute('aria-label', q.p[n]));
      palabra.textContent = r[q.k] ? q.p[r[q.k] - 1] : ''; marca(r[q.k] || 0);
      if (dentro) titulo.focus({ preventScroll: true });
      if (!quieto) { preg.classList.remove('entra'); void preg.offsetWidth; preg.classList.add('entra'); }
    };
    const acaba = () => {
      const n = numero(r), c = loQueBaja(r), luz = d.getElementById('aroLuz'), cifra = d.getElementById('resN');
      preg.hidden = true; res.hidden = false; cuenta('Prueba: acabada');
      const t = d.getElementById('resT');
      if (c.puntos >= 4) t.textContent = `Lo que más te baja hoy: ${c.q.n} (${c.q.p[c.v - 1].toLowerCase()}), ${c.puntos} puntos.`;
      else t.textContent = 'Hoy no hay nada que te baje.';
      luz.style.strokeDasharray = `${n} 100`; luz.style.opacity = n ? '' : '0';
      if (quieto) cifra.textContent = n;
      else { const t0 = performance.now(); const paso = (x) => { const u = Math.min(1, Math.max(0, (x - t0) / 900)); cifra.textContent = Math.round(n * (1 - (1 - u) ** 3)); if (u < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); setTimeout(() => { cifra.textContent = n; }, 1000); }
      res.focus({ preventScroll: true });
      const y = tarjeta.getBoundingClientRect().top; if (y < 64 || y > innerHeight * .3) scrollTo({ top: scrollY + y - 76, behavior: quieto ? 'auto' : 'smooth' });
    };
    regla.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const q = PREGUNTAS[i]; if (!dentro) { dentro = true; cuenta('Prueba: empezada'); }
      r[q.k] = +b.dataset.v; palabra.textContent = q.p[r[q.k] - 1]; marca(r[q.k]);
      clearTimeout(espera); espera = setTimeout(() => { if (i < 4) { i++; pon(); } else acaba(); }, 480);   // lo justo para leer la palabra
    });
    atras.addEventListener('click', () => { clearTimeout(espera); i = Math.max(0, i - 1); pon(); });
    d.getElementById('resOtra').addEventListener('click', () => { i = 0; r = {}; res.hidden = true; preg.hidden = false; pon(); });
    pon();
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
