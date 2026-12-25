/* ════════════════════════════════════════════════════════════════
   MUEVET+ · la escena de la portada (index.html): el móvil en 3D y la bajada
   Todo pasa en UNA escena pegada a la pantalla (.li-escena). Bajar no mueve nada de sitio: mueve un solo número (sc), y de él salen
   la postura del móvil, su pantalla, el juego de cada apartado y los textos. Por eso subir es exactamente lo mismo al revés.
   El móvil se arrastra (gira con inercia) y sigue al ratón.
   Este fichero es la FUENTE; el que carga la web es ../movil3d.js (cómo se hace: LISTA.md). El iPhone está en iphone.js.
   Sin WebGL, con «reducir movimiento», ahorro de datos o el teléfono tumbado no se carga: queda la página plana.
   ════════════════════════════════════════════════════════════════ */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Mesh, Vector2, Texture, VideoTexture, PlaneGeometry, ShaderMaterial, LinearFilter,
  LinearMipmapLinearFilter, NoColorSpace, SRGBColorSpace, CustomBlending, OneFactor, OneMinusSrcAlphaFactor, ACESFilmicToneMapping, DirectionalLight,
} from 'three';
import { hazMovil, estudio, matPantallaDe, matBrilloDe, PLANO_VERT, ANCHO, RAD, VUELTA } from './iphone.js';

const sujeta = (x, a, b) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { const t = sujeta((x - a) / (b - a), 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };
const mezcla = (a, b, t) => a + (b - a) * t;

/* Cómo está el móvil en cada apartado: [giro, cabeceo, ladeo] en grados. Solo da una vuelta entera, de la portada al primero (ahí se ve
   por detrás); después, gestos cortos. dx: cuánto se aparta (en anchos del campo de juego); k: tamaño. */
const POSES = {
  portada:   { ancho: [336, 6, 3],  movil: [344, 11, 2.5], pantalla: 'hoy' },
  hoy:       { ancho: [-7, 3, 0],   movil: [-5, 3, 0],     pantalla: 'hoy' },
  entrenar:  { ancho: [8, 3, 0],    movil: [6, 3, 0],      pantalla: 'entrenar' },
  habitos:   { ancho: [-8, 3, 0],   movil: [-6, 3, 0],     pantalla: 'habitos', k: .94 },
  analisis:  { ancho: [-24, 4, 2],  movil: [-20, 5, 1.5],  pantalla: 'analisis', dx: .225, k: .86 },
  evolucion: { ancho: [10, 4, -2],  movil: [8, 4, -2],     pantalla: 'evolucion', k: .94 },
  objetivo:  { ancho: [-9, 3, 0],   movil: [-7, 3, 0],     pantalla: 'objetivo', k: .92 },
};
/* Dentro de cada apartado (0 a 1): la postura está puesta de LLEGA a SALE; el juego va de JUEGA[0] a JUEGA[1] y luego se queda quieto para leerlo */
const LLEGA = .1, SALE = .9, JUEGA = [.08, .72];

/* La sombra, en dos capas: la pegada al cuerpo y la del aire. Con grano para que el degradado no haga bandas. */
const SOMBRA_FRAG = `
  varying vec2 vUv; uniform vec2 dir;
  float azar(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float caja(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
  void main(){
    vec2 p = (vUv - .5) * 2.6; float g = (azar(gl_FragCoord.xy) - .5) / 255.;
    float s = 1. - smoothstep(-.10, .27, caja(p - vec2(dir.x, -.15), vec2(.195, .44), .1));
    float c = 1. - smoothstep(-.03, .08, caja(p - vec2(dir.x * .4, -.03), vec2(.222, .487), .08));
    gl_FragColor = vec4(vec3(0.), s * s * .17 + c * c * .15 + g);
  }`;

export function arranca({ raiz = document.documentElement, viaje, escena: hoja, lienzo, paso = () => {}, zona = () => {}, portada = () => {}, falla = () => {} }) {
  const d = document, fino = matchMedia('(hover: hover) and (pointer: fine)').matches, ancho = matchMedia('(min-width: 900px)');
  const renderer = new WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0, 0);
  const escena = new Scene(), camara = new PerspectiveCamera(24, 1, 10, 20000);
  escena.environment = estudio(renderer);
  const foco = new DirectionalLight('#ffffff', 1.1); foco.position.set(-1, 2, 3); escena.add(foco);

  /* ── Pantallas: primero la foto, y el vídeo cuando de verdad está en marcha ── */
  const vacia = new Texture(); const negra = d.createElement('canvas'); negra.width = negra.height = 2; negra.getContext('2d').fillRect(0, 0, 2, 2); vacia.image = negra; vacia.needsUpdate = true;
  const nitidez = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const nivel = (t) => { t.colorSpace = NoColorSpace; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = nitidez; return t; };
  const pantallas = {};
  const pide = (n) => {
    let q = pantallas[n]; if (q) return q;
    q = pantallas[n] = { foto: null, video: null, tv: null, lista: null };
    q.lista = new Promise((ok) => { const i = new Image(); i.decoding = 'async'; i.onload = () => { const t = nivel(new Texture(i)); t.needsUpdate = true; q.foto = t; renderer.initTexture(t); ok(true); }; i.onerror = () => ok(false); i.src = `assets/img/lista/${n}.jpg?v=3`; });
    return q;
  };
  const enciende = (n) => {
    const q = pide(n);
    if (!q.video) {
      const v = q.video = d.createElement('video');
      Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: `assets/img/lista/${n}.mp4?v=3` });
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.tabIndex = -1; v.className = 'li-cinta'; hoja.appendChild(v);
      v.addEventListener('timeupdate', () => { if (!q.tv && v.currentTime > 0 && v.readyState >= 2) q.tv = nivel(new VideoTexture(v)); });
    }
    if (q.video.paused && !q.pidiendo) { q.pidiendo = true; q.video.play().catch(() => {}).finally(() => { setTimeout(() => { q.pidiendo = false; }, 800); }); }
  };
  const apaga = (n) => { const q = pantallas[n]; if (q && q.video && !q.video.paused) q.video.pause(); };
  const imagen = (n) => { const q = pantallas[n]; return (q && (q.tv || q.foto)) || vacia; };

  const matPantalla = matPantallaDe(), matBrillo = matBrilloDe();
  const { grupo: movil } = hazMovil(matPantalla, matBrillo);
  const matSombra = new ShaderMaterial({ vertexShader: PLANO_VERT, fragmentShader: SOMBRA_FRAG, transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, uniforms: { dir: { value: new Vector2() } } });
  const sombra = new Mesh(new PlaneGeometry(2.6, 2.6), matSombra); sombra.renderOrder = -5; escena.add(sombra, movil);

  /* ── El mapa: de qué punto a qué punto de la bajada va cada apartado, y dónde está el móvil en él ── */
  const caps = [...hoja.querySelectorAll('.li-cap')].map((el) => ({ el, n: el.dataset.escena, juego: el.querySelector('.li-juego'), dicho: el.querySelector('.li-dicho') }));
  const copia = hoja.querySelector('.li-hero'), huecoPortada = copia.querySelector('.li-hueco'), sitio = hoja.querySelector('.li-sitio');
  let W = 1, H = 1, A = 1, dpr = 1, topeDpr = 2, claves = [], y0 = 0;
  function mide() {
    W = hoja.clientWidth; H = hoja.clientHeight; A = copia.offsetHeight;
    dpr = Math.min(devicePixelRatio || 1, topeDpr, Math.max(1, Math.sqrt(3.4e6 / (W * H))));   // como mucho 2, y en pantallas grandes con tope de píxeles
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    camara.aspect = W / H; camara.position.z = H / (2 * Math.tan(camara.fov * RAD / 2)); camara.updateProjectionMatrix();
    const css = getComputedStyle(viaje), num = (v) => parseFloat(css.getPropertyValue(v)) / 100, v = ancho.matches ? 'ancho' : 'movil', campo = parseFloat(getComputedStyle(sitio).getPropertyValue('--campo')) || W;
    const inicio = num('--inicio') * A, largo = num('--paso') * A, t = hoja.getBoundingClientRect();
    y0 = viaje.getBoundingClientRect().top + scrollY;
    const en = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - t.left + r.width / 2 - W / 2, y: H / 2 - (r.top - t.top + r.height / 2), tam: r.height }; };
    const pose = (n, p) => { const q = POSES[n], [giro, cabeceo, ladeo] = q[v]; return { n, x: p.x + (q.dx || 0) * (ancho.matches ? sitio.offsetWidth : W), y: p.y, tam: p.tam * (q.k || 1), giro, cabeceo, ladeo }; };
    const p0 = pose('portada', en(huecoPortada)), base = en(sitio);
    claves = [{ s: 0, ...p0 }, { s: A * .07, ...p0 }];
    caps.forEach((c, i) => {
      c.a = inicio + i * largo; c.b = c.a + largo; const q = pose(c.n, base);
      claves.push({ s: c.a + largo * (i ? LLEGA : .02), ...q }, { s: i === caps.length - 1 ? 1e9 : c.b - largo * (1 - SALE), ...q });
    });
  }
  const pintado = {};
  /* Lo que se ve de cada cosa en un punto de la bajada: opacidad y un desplazamiento mínimo, en su sitio */
  const enseña = (el, o, y = 0) => { const k = o.toFixed(3) + '|' + y.toFixed(1); if (el.__k === k) return; el.__k = k; el.style.opacity = o > .999 ? 1 : o.toFixed(3); el.style.transform = Math.abs(y) < .05 ? '' : `translate3d(0,${y.toFixed(1)}px,0)`; el.style.visibility = o < .01 ? 'hidden' : 'visible'; };

  /* ── El dedo: gira 1:1, sale con su inercia y vuelve a la postura del apartado (dando la vuelta entera si iba fuerte) ── */
  const mano = { giro: 0, v: 0, cabeceo: 0, vc: 0, coge: false, id: null, x: 0, y: 0, t: 0, espera: 0, meta: 0 };
  const raton = { x: 0, y: 0, sx: 0, sy: 0 };
  let caja = { x: 0, y: 0, w: 0, h: 0 };
  const encima = (e, m = 24) => { const r = lienzo.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return Math.abs(x - caja.x) < caja.w / 2 + m && Math.abs(y - caja.y) < caja.h / 2 + m; };
  lienzo.addEventListener('pointerdown', (e) => {
    if (mano.coge || (e.pointerType === 'mouse' && e.button !== 0) || !encima(e)) return;
    Object.assign(mano, { coge: true, id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), v: 0, vc: 0 });
    try { lienzo.setPointerCapture(e.pointerId); } catch {}
    lienzo.classList.add('cogido');
  });
  addEventListener('pointermove', (e) => {
    if (fino) { raton.x = (e.clientX / innerWidth) * 2 - 1; raton.y = (e.clientY / innerHeight) * 2 - 1; }
    if (!mano.coge) { if (fino) lienzo.classList.toggle('encima', e.target === lienzo && encima(e, 6)); return; }
    if (e.pointerId !== mano.id) return;
    const ahora = performance.now(), dt = Math.max(1, ahora - mano.t) / 1000, dx = e.clientX - mano.x, dy = e.clientY - mano.y;
    const k = Math.PI / Math.max(170, caja.w * 1.15);
    mano.giro += dx * k; mano.v = mezcla(mano.v, dx * k / dt, .45);
    if (e.pointerType === 'mouse') { const lim = 42 * RAD, res = 1 - Math.min(1, Math.abs(mano.cabeceo) / lim) * .85; mano.cabeceo += dy * k * .55 * res; mano.vc = 0; }
    mano.x = e.clientX; mano.y = e.clientY; mano.t = ahora;
  });
  const suelta = (e) => {
    if (!mano.coge || e.pointerId !== mano.id) return;
    mano.coge = false; lienzo.classList.remove('cogido');
    if (performance.now() - mano.t > 90) mano.v = 0;
    mano.v = sujeta(mano.v, -26, 26);
    const lento = Math.abs(mano.v) < 1.6;
    mano.meta = Math.round((mano.giro + (lento ? 0 : mano.v * .42)) / VUELTA) * VUELTA;
    mano.espera = lento && Math.abs(mano.giro) > .5 ? 1.5 : 0;   // si lo has dejado mirando la trasera, se queda un momento
  };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
  /* Muelle: respuesta en segundos y amortiguación (1 = sin rebote) */
  const muelle = (x, v, meta, resp, amort, dt) => { const w = VUELTA / resp, n = Math.ceil(dt / .008), h = dt / n; for (let i = 0; i < n; i++) { v += (-w * w * (x - meta) - 2 * amort * w * v) * h; x += v * h; } return [x, v]; };

  /* Escribiendo el correo, la portada no se mueve aunque el teclado empuje un poco la página */
  const escribiendo = () => { const a = d.activeElement; return a && a.matches && a.matches('input') && copia.contains(a); };
  const donde = () => { const y = Math.max(0, scrollY - y0); return y < A * .45 && escribiendo() ? 0 : y; };

  /* ── El bucle ── */
  let vivo = false, roto = false, visible = true, antes = 0, sc = donde(), scAntes = sc, lentos = 0, cuenta = 0, seguidas = 0, buenas = 0, bajadas = 0, entrada = 0, pinta = false, quietud = 0, capAntes = -2, salta = 0, previa = null;
  const resto = { x: 0, y: 0, tam: 0, giro: 0, cabeceo: 0, ladeo: 0 };   // tras un salto («Avísame», tocar un apartado), lo que falta por llegar
  const est = { fps: 0, n: '', dpr: 0, giro: 0 };
  const poseEn = (s) => {
    let i = 0; while (i < claves.length - 2 && s >= claves[i + 1].s) i++;
    const P = claves[i], Q = claves[i + 1], t = sujeta((s - P.s) / (Q.s - P.s), 0, 1), r = {};
    /* La vuelta entera (de la portada al primero): primero sube a su sitio y, a mitad, se entretiene de espaldas para que se vea entero */
    const vuelta = i === 1, u = suave(0, vuelta ? .5 : 1, t), ug = vuelta ? t - Math.sin(4 * Math.PI * t) / (4 * Math.PI) : u;
    for (const k of ['x', 'y', 'tam', 'giro', 'cabeceo', 'ladeo']) r[k] = mezcla(P[k], Q[k], k === 'giro' ? ug : u);
    return r;
  };
  function cuadro(t) {
    if (!vivo) return;
    requestAnimationFrame(cuadro);
    const dt = sujeta((t - antes) / 1000, .001, .05); antes = t;
    if (!claves.length) return;
    /* si va justo de fuerza, menos píxeles antes que menos fluidez */
    if (dt > .024) lentos++;
    if (++cuenta >= 60) { est.fps = Math.round(60000 / (t - (est.t0 || t - 1000))); est.t0 = t; seguidas = lentos > 26 ? seguidas + 1 : 0; if (seguidas > 1 && dpr > 1.4) { topeDpr = Math.max(1.4, dpr - .3); seguidas = buenas = 0; bajadas++; mide(); }
      buenas = lentos < 4 ? buenas + 1 : 0; if (buenas > 5 && topeDpr < 2 && bajadas < 3) { topeDpr = 2; buenas = 0; mide(); }   // era un apuro pasajero (la página cargando): vuelve la nitidez
      lentos = cuenta = 0; }
    const y = donde(), deGolpe = Math.abs(y - scAntes) > H * .5; scAntes = y;
    const scA = sc; sc = deGolpe ? y : mezcla(sc, y, 1 - Math.exp(-dt * 14)); if (Math.abs(sc - y) < .05) sc = y;
    const P = poseEn(sc);
    if (deGolpe && previa) { for (const k in resto) resto[k] += previa[k] - P[k]; resto.giro = ((resto.giro % 360) + 540) % 360 - 180; salta = .26; }
    for (const k in resto) { resto[k] *= Math.exp(-dt * 7); if (Math.abs(resto[k]) < 1e-3) resto[k] = 0; P[k] += resto[k]; }
    previa = P;
    if (salta > 0) { salta -= dt; } hoja.classList.toggle('de-golpe', salta > 0);

    /* ¿En qué apartado estamos? (−1: la portada) */
    let c = -1; while (c < caps.length - 1 && sc >= caps[c + 1].a) c++;
    const largo = caps[0].b - caps[0].a, veloz = Math.abs(sc - scA) / dt / H;
    quietud = c === capAntes && veloz < 2.2 ? quietud + dt : 0;
    if (c !== capAntes) { capAntes = c; zona(c < 0 ? 'portada' : caps[c].n, c); }

    /* Portada: el correo se va en su sitio antes de que el móvil llegue */
    const q = sc / A, op = 1 - suave(.07, .3, q);
    enseña(copia, op, -26 * (1 - op)); const enPortada = op > .5; if (enPortada !== est.portada) portada(est.portada = enPortada);
    caps.forEach((x, i) => {
      const p = (sc - x.a) / largo, ultimo = i === caps.length - 1;
      const entra = suave(-.02, .09, p), sale = ultimo ? 0 : suave(.915, .985, p), o = Math.min(entra, 1 - sale);
      if (p > -.25 && p < 1.25) paso(x.n, sujeta((p - JUEGA[0]) / (JUEGA[1] - JUEGA[0]), 0, 1));
      enseña(x.dicho, o, 14 * (1 - entra) - 14 * sale); enseña(x.juego, o);
    });

    if (mano.coge) { /* manda el dedo */ }
    else if (mano.espera > 0) mano.espera -= dt;
    else { [mano.giro, mano.v] = muelle(mano.giro, mano.v, mano.meta, 1.05, .82, dt); if (Math.abs(mano.giro - mano.meta) < .001 && Math.abs(mano.v) < .01) { mano.giro = mano.meta = 0; mano.v = 0; } }
    if (!mano.coge) [mano.cabeceo, mano.vc] = muelle(mano.cabeceo, mano.vc, 0, .9, .9, dt);
    raton.sx = mezcla(raton.sx, raton.x, 1 - Math.exp(-dt * 5)); raton.sy = mezcla(raton.sy, raton.y, 1 - Math.exp(-dt * 5));

    const seg = t / 1000, llega = 1 - Math.exp(-entrada * 3.2); entrada += pinta ? dt : 0;
    const flota = window.__quieto ? 0 : 1;   // las pruebas lo paran para comparar bajar con subir
    const tam = P.tam, x = P.x, yy = P.y + flota * Math.sin(seg * 1.05) * tam * .005;
    const giro = P.giro * RAD + mano.giro + flota * Math.sin(seg * .62) * .03 + (fino ? raton.sx * .11 : 0) + (1 - llega) * .55;
    const cab = P.cabeceo * RAD + mano.cabeceo + flota * Math.sin(seg * .8 + 1) * .014 + (fino ? raton.sy * .07 : 0);
    movil.position.set(x, yy, 0); movil.scale.setScalar(tam); movil.rotation.set(cab, giro, P.ladeo * RAD, 'XYZ');
    sombra.position.set(x, yy, -tam * .6); sombra.scale.setScalar(tam * 1.18); matSombra.uniforms.dir.value.x = Math.sin(giro) * .05;
    matBrillo.uniforms.giro.value = Math.sin(giro) + cab * .4;
    caja = { x: W / 2 + x, y: H / 2 - yy, w: tam * ANCHO * Math.max(.5, Math.abs(Math.cos(giro)) + .12), h: tam };

    /* Pantalla: depende solo de por dónde vas. En la frontera entre dos apartados la línea lima sube y cambia una por otra */
    const f = c < 0 ? 0 : (sc - caps[c].a) / largo, ant = f < .5 ? Math.max(0, c - 1) : Math.max(0, c), sig = Math.min(caps.length - 1, ant + 1), borde = caps[ant].b;
    const n1 = POSES[c < 0 ? 'portada' : caps[ant].n].pantalla, n2 = POSES[c < 0 ? 'hoy' : caps[sig].n].pantalla, cambio = n1 === n2 ? 0 : suave(-.085, .085, (sc - borde) / largo);
    /* un vídeo cada vez, y solo si te has parado a mirarlo: al pasar deprisa se ven las fotos */
    const ve = cambio < .5 ? n1 : n2;
    if (quietud > .16) enciende(ve);
    for (const n in pantallas) if (n !== ve) apaga(n);
    matPantalla.uniforms.a.value = imagen(n1); matPantalla.uniforms.b.value = imagen(n2); matPantalla.uniforms.paso.value = cambio;

    Object.assign(est, { n: c < 0 ? 'portada' : caps[c].n, pantalla: ve, cambio, dpr, giro, mano: mano.giro, caja, sc, y, pose: P, video: Object.keys(pantallas).filter((n) => pantallas[n].video && !pantallas[n].video.paused) });
    renderer.render(escena, camara);
  }
  const marcha = () => { const s = visible && !d.hidden && !roto; if (s && !vivo) { vivo = true; antes = performance.now(); sc = scAntes = donde(); requestAnimationFrame(cuadro); } else if (!s && vivo) { vivo = false; for (const n in pantallas) apaga(n); } };

  mide();
  let temp = 0; const otra = () => { clearTimeout(temp); temp = setTimeout(() => { if (hoja.clientWidth !== W || hoja.clientHeight !== H || copia.offsetHeight !== A) mide(); }, 120); };
  new ResizeObserver(otra).observe(hoja); new ResizeObserver(() => { clearTimeout(temp); temp = setTimeout(mide, 120); }).observe(copia.querySelector('.li-copy'));
  addEventListener('resize', otra);
  new IntersectionObserver(([x]) => { visible = x.isIntersecting; marcha(); }).observe(viaje);
  d.addEventListener('visibilitychange', marcha);
  lienzo.addEventListener('webglcontextlost', () => { vivo = false; roto = true; falla(new Error('se ha perdido WebGL')); });

  /* Se enseña cuando ya hay algo que enseñar; después, las demás fotos, para que al bajar deprisa estén todas */
  Promise.race([pide('hoy').lista, new Promise((r) => setTimeout(r, 4000))]).then(() => { pinta = true; requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add('lista-3d'))); caps.reduce((p, c) => p.then(() => pide(POSES[c.n].pantalla).lista), Promise.resolve()); });
  marcha();
  window.__movil3d = est;   // para medirlo desde las pruebas
  return {
    /* Ir a un apartado: a su final, con la respuesta ya puesta */
    ve: (n) => { const c = caps.find((x) => x.n === n); if (c) scrollTo({ top: y0 + c.a + (c.b - c.a) * .8, behavior: 'instant' }); },
    para: () => { vivo = false; roto = true; for (const n in pantallas) apaga(n); },
  };
}
