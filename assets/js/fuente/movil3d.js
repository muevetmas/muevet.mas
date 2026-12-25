/* ════════════════════════════════════════════════════════════════
   MUEVET+ · el móvil en 3D de la portada (index.html)
   Un iPhone de verdad (WebGL, three.js) que acompaña la página: cada apartado tiene un hueco ([data-escena] .li-hueco)
   y el móvil va de un hueco al siguiente, girando y cambiando de pantalla. Se arrastra (gira con inercia) y sigue al ratón.
   Este fichero es la FUENTE; el que carga la web es ../movil3d.js (cómo se hace: LISTA.md).
   Sin WebGL, con «reducir movimiento» o con ahorro de datos no se carga: queda el móvil plano del HTML.
   ════════════════════════════════════════════════════════════════ */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Shape, Path, Vector2, Color, Texture, VideoTexture, PMREMGenerator,
  ShapeGeometry, ExtrudeGeometry, PlaneGeometry, CylinderGeometry, SphereGeometry, CircleGeometry, RingGeometry, BoxGeometry,
  MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, ShaderMaterial, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, SRGBColorSpace,
  AdditiveBlending, CustomBlending, OneFactor, OneMinusSrcAlphaFactor, ACESFilmicToneMapping, DoubleSide, DirectionalLight,
} from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const LIMA = '#C8E000', RAD = Math.PI / 180, VUELTA = Math.PI * 2;
const sujeta = (x, a, b) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { const t = sujeta((x - a) / (b - a), 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };
const mezcla = (a, b, t) => a + (b - a) * t;

/* Cómo está el móvil en cada apartado. giro: grados sobre el eje vertical (sigue contando de una escena a otra, así
   entre dos escenas puede dar la vuelta entera); cabeceo y ladeo, los otros dos ejes. movil/ancho: pantalla estrecha/ancha. */
const POSES = {
  portada:  { ancho: [-24, 7, 3],     movil: [-15, 13, 3],    pantalla: 'hoy',      noche: 0, halo: .3 },
  entrenar: { ancho: [-352, 3, 0],    movil: [-354, 3, 0],    pantalla: 'entrenar', noche: 0, halo: 0 },
  hoy:      { ancho: [-712, 3, 0],    movil: [-714, 3, 0],    pantalla: 'hoy',      noche: 0, halo: 0 },
  analisis: { ancho: [-744, 4, 2],    movil: [-740, 5, 1.5],  pantalla: 'analisis', noche: 0, halo: 0 },
  objetivo: { ancho: [-1070, 4, -3],  movil: [-1072, 5, -2],  pantalla: 'objetivo', noche: 0, halo: 0 },
  dif:      { ancho: [-1250, 10, 14], movil: [-1250, 10, 14], pantalla: 'objetivo', noche: 0, halo: 0 },
  final:    { ancho: [-1464, 7, 3],   movil: [-1455, 13, 3],  pantalla: 'terminar', noche: 1, halo: .9 },
};
/* Los apartados que se quedan pegados (.li-cap): qué hace el móvil mientras bajas por ellos. p: por dónde vas, de 0 a 1;
   fuera: espera a la derecha, sin verse; dx: cuánto se aparta de su hueco (en anchos de pantalla, o de la columna en pantallas anchas); dy: en altos del móvil; k: tamaño. */
const JUEGOS = {
  entrenar: [{ p: 0 }, { p: .74, giro: 8 }, { p: 1, giro: 8 }],
  hoy:      [{ p: 0, giro: -6 }, { p: .36 }, { p: .6, k: 1.035 }, { p: .78 }, { p: 1 }],
  analisis: [{ p: 0, fuera: true, giro: 120 }, { p: .5, fuera: true, giro: 120 }, { p: .8, dx: .225, k: .86 }, { p: 1, dx: .225, k: .86 }],
  objetivo: [{ p: 0, dy: -.07, k: .92, ladeo: -2 }, { p: .72, dy: .035, k: .92, ladeo: 3 }, { p: 1, dy: .035, k: .92, ladeo: 3 }],
};

/* ── El iPhone. Unidades: su alto es 1 ── */
const ALTO = 1, FONDO = .054, MARCO = .0215;
const P_ALTO = ALTO - MARCO * 2, PT = P_ALTO / 844, P_ANCHO = 390 * PT, ANCHO = P_ANCHO + MARCO * 2;
const R_PANTALLA = 55 * PT, R_CUERPO = R_PANTALLA + MARCO;

/* Rectángulo con las esquinas de Apple (curva continua, no un cuarto de círculo) */
function placa(w, h, r, Clase = Shape) {
  const s = new Clase(), x = w / 2, y = h / 2, k = r * 1.28, c = r * .36;
  s.moveTo(-x + k, -y); s.lineTo(x - k, -y); s.bezierCurveTo(x - c, -y, x, -y + c, x, -y + k);
  s.lineTo(x, y - k); s.bezierCurveTo(x, y - c, x - c, y, x - k, y);
  s.lineTo(-x + k, y); s.bezierCurveTo(-x + c, y, -x, y - c, -x, y - k);
  s.lineTo(-x, -y + k); s.bezierCurveTo(-x, -y + c, -x + c, -y, -x + k, -y);
  return s;
}
const pastilla = (w, h) => { const s = new Shape(), r = Math.min(w, h) / 2, x = w / 2 - r, y = h / 2 - r;
  s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, VUELTA); return s; };
const enPantalla = (g, w, h) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; };

/* Curvas sin facetas: las normales se funden salvo en las aristas de verdad */
const liso = (g) => toCreasedNormals(g.scale(1e3, 1e3, 1e3), 38 * RAD).scale(1e-3, 1e-3, 1e-3);   // (la función redondea a centésimas: se hace en grande)

/* El logo de Víctor: los tres polígonos trazados de su fichero (los mismos de la app) */
const LOGO = [
  ['blanco', '2,2 92,2 130,123 135,114 174,2 284,2 329,156 333,149 376,2 577,2 577,51 423,51 374,192 288,192 226,16 258,145 257,192 202,191 203,67 156,192 105,191 63,77 62,192 2,192'],
  ['blanco', '510,69 551,69 551,192 493,191 494,161 545,114 544,110'],
  ['lima', '459,68 483,68 483,97 512,97 512,121 483,121 483,150 459,150 459,121 430,121 430,97 459,97'],
];

function hazMovil(pantalla, brillo) {
  const g = new Group();
  const pon = (geo, mat, x = 0, y = 0, z = 0, padre = g) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); padre.add(m); return m; };
  const metal = new MeshStandardMaterial({ color: '#8b8b88', metalness: 1, roughness: .27 });
  const canto = new MeshStandardMaterial({ color: '#7d7d7a', metalness: 1, roughness: .3 });
  const trasera = new MeshPhysicalMaterial({ color: '#17181a', metalness: .15, roughness: .5, clearcoat: .5, clearcoatRoughness: .36, envMapIntensity: .8 });
  const aroMetal = new MeshStandardMaterial({ color: '#77777a', metalness: 1, roughness: .26 });
  const negro = new MeshBasicMaterial({ color: '#050505' });
  const hueco = new MeshBasicMaterial({ color: '#0c0c0d' });
  const raya = new MeshStandardMaterial({ color: '#2c2c2b', metalness: .2, roughness: .6 });

  /* Cuerpo: canto de metal con el bisel fino por las dos caras */
  const b = .0085, cuerpo = new ExtrudeGeometry(placa(ANCHO - b * 2, ALTO - b * 2, R_CUERPO - b), { depth: FONDO - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 6, curveSegments: 28 });
  cuerpo.translate(0, 0, -(FONDO - b * 2) / 2);
  pon(liso(cuerpo), metal);

  const zf = FONDO / 2 + .0004;
  pon(new ShapeGeometry(placa(ANCHO - .0125, ALTO - .0125, R_CUERPO - .0062), 28), negro, 0, 0, zf);
  const p = pon(enPantalla(new ShapeGeometry(placa(P_ANCHO, P_ALTO, R_PANTALLA), 28), P_ANCHO, P_ALTO), pantalla, 0, 0, zf + .0008);
  pon(new ShapeGeometry(pastilla(124 * PT, 36 * PT), 20), new MeshBasicMaterial({ color: '#000' }), 0, P_ALTO / 2 - 30 * PT, zf + .0014);
  const ojo = pon(new CircleGeometry(5.5 * PT, 24), new MeshPhysicalMaterial({ color: '#0a0d18', roughness: .1, clearcoat: 1 }), 43 * PT, P_ALTO / 2 - 30 * PT, zf + .0018);
  ojo.renderOrder = 1;
  /* El cristal: una banda de luz que cruza al girar */
  const wc = ANCHO - .0125, hc = ALTO - .0125;
  const cristal = pon(enPantalla(new ShapeGeometry(placa(wc, hc, R_CUERPO - .0062), 28), wc, hc), brillo, 0, 0, zf + .0024);
  cristal.renderOrder = 2;

  /* Trasera */
  const zb = -FONDO / 2 - .0004, atras = new Group();
  atras.rotation.y = Math.PI; atras.position.z = zb; g.add(atras);
  pon(new ShapeGeometry(placa(ANCHO - .0125, ALTO - .0125, R_CUERPO - .0062), 28), trasera, 0, 0, 0, atras);
  const letras = new MeshStandardMaterial({ color: '#f5f5f0', metalness: .35, roughness: .34 }), lima = new MeshStandardMaterial({ color: LIMA, emissive: LIMA, emissiveIntensity: .42, roughness: .4 });
  const marca = new Group(), k = .235 / 577;
  for (const [tono, puntos] of LOGO) {
    const s = new Shape(puntos.split(' ').map((q) => { const [x, y] = q.split(',').map(Number); return new Vector2((x - 289.5) * k, (97 - y) * k); }));
    pon(new ExtrudeGeometry(s, { depth: .0012, bevelEnabled: false }), tono === 'lima' ? lima : letras, 0, 0, 0, marca);
  }
  marca.position.set(0, -.015, .0003); atras.add(marca);

  /* Cámaras */
  const cam = new Group(), lado = .205, bc = .004;
  cam.position.set(-ANCHO / 2 + .024 + lado / 2, ALTO / 2 - .024 - lado / 2, 0); atras.add(cam);
  pon(liso(new ExtrudeGeometry(placa(lado - bc * 2, lado - bc * 2, .058), { depth: .006, bevelEnabled: true, bevelThickness: bc, bevelSize: bc, bevelSegments: 5, curveSegments: 22 })), trasera, 0, 0, 0, cam);
  const fondo = new MeshBasicMaterial({ color: '#07080b' }), lente = new MeshStandardMaterial({ color: '#000', roughness: .12, metalness: 0, envMapIntensity: 2.2, transparent: true, depthWrite: false, blending: AdditiveBlending });
  for (const [x, y] of [[-.049, .049], [-.049, -.049], [.049, 0]]) {
    const aro = new CylinderGeometry(.0385, .0395, .013, 48), vidrio = new SphereGeometry(.05, 48, 20, 0, Math.PI * 2, 0, Math.asin(.0335 / .05)).rotateX(Math.PI / 2).translate(0, 0, -.05 * Math.cos(Math.asin(.0335 / .05))).scale(1, 1, .5);   // abombada: plana, refleja un foco entero y se ve blanca
    aro.rotateX(Math.PI / 2);
    pon(aro, aroMetal, x, y, .0145, cam); pon(new CircleGeometry(.0335, 48), fondo, x, y, .0212, cam);
    pon(new RingGeometry(.0165, .0205, 40), new MeshStandardMaterial({ color: '#30333b', metalness: 1, roughness: .4, envMapIntensity: .5 }), x, y, .0214, cam);
    pon(new CircleGeometry(.0085, 28), new MeshBasicMaterial({ color: '#141a33' }), x, y, .0215, cam);
    pon(vidrio, lente, x, y, .0218, cam);
  }
  pon(new CircleGeometry(.0125, 28), new MeshStandardMaterial({ color: '#e9e6da', roughness: .35, emissive: '#55524a', emissiveIntensity: .5 }), .052, .064, .0104, cam);
  pon(new CircleGeometry(.0105, 28), new MeshStandardMaterial({ color: '#0a0a0b', roughness: .25 }), .052, -.064, .0104, cam);

  /* Botones y rayas de antena */
  const boton = (x, y, alto) => {
    const geo = new ExtrudeGeometry(pastilla(.0195, alto), { depth: .0026, bevelEnabled: true, bevelThickness: .002, bevelSize: .002, bevelSegments: 4, curveSegments: 14 });
    geo.rotateY(x > 0 ? Math.PI / 2 : -Math.PI / 2);
    pon(liso(geo), canto, x, y, 0);
    const junta = new ShapeGeometry(pastilla(.0262, alto + .0066), 14); junta.rotateY(x > 0 ? Math.PI / 2 : -Math.PI / 2); pon(junta, hueco, x + Math.sign(x) * .0021, y, 0);
  };
  const xb = ANCHO / 2 - .0018;
  boton(-xb, .305, .034); boton(-xb, .222, .066); boton(-xb, .138, .066); boton(xb, .19, .104); boton(xb, -.115, .062);
  for (const [x, y, w, h] of [[-ANCHO / 2, .385, 0, 1], [ANCHO / 2, .385, 0, 1], [-ANCHO / 2, -.385, 0, 1], [ANCHO / 2, -.385, 0, 1], [.13, ALTO / 2, 1, 0], [-.13, -ALTO / 2, 1, 0]])
    pon(new BoxGeometry(h ? .0006 : .0052, h ? .0052 : .0006, FONDO - b * 2), raya, x, y, 0);
  /* Conector y altavoces */
  const abajo = (geo, x) => { geo.rotateX(Math.PI / 2); pon(geo, new MeshBasicMaterial({ color: '#050505' }), x, -ALTO / 2 - .0003, 0); };
  abajo(new ShapeGeometry(pastilla(.056, .017), 12), 0);
  for (let i = 0; i < 5; i++) { abajo(new CircleGeometry(.0052, 14), .068 + i * .0165); if (i < 4) abajo(new CircleGeometry(.0052, 14), -.068 - i * .0165); }
  return { grupo: g, pantalla: p };
}

/* La habitación que se refleja en el metal: luces largas de estudio y una rendija lima */
function estudio(renderer) {
  const s = new Scene(); s.background = new Color('#0b0b0c');
  const luz = (w, h, x, y, z, color, fuerza) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(fuerza), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  luz(7, 2.4, 0, 7, 2, '#ffffff', 7);
  luz(1.5, 9, -7, 1, 3, '#ffffff', 5.2);
  luz(1.2, 7, -6, -1, -3.4, '#ffffff', 2.2);
  luz(.8, 9, 7, 0, 1.5, '#f3f6ff', 5.4);
  luz(1.2, 7, 6, 1, -3.4, '#ffffff', 2);
  luz(3, 6, 6, 2, -6, '#ffffff', 1.5);
  luz(4, 5, -5, 2, -7, '#ffffff', 1.7);
  luz(5, 1, 0, -6.5, 3, LIMA, 2.4);
  luz(2.2, 1.2, 3.6, 4.4, 7, '#ffffff', 5);
  const pm = new PMREMGenerator(renderer), t = pm.fromScene(s, .012).texture; pm.dispose(); return t;
}

const PLANO_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
/* Pantalla: de una captura a otra con una línea lima que sube, como quien mide */
const PANTALLA_FRAG = `
  varying vec2 vUv; uniform sampler2D a, b; uniform float paso, brillo;
  void main(){
    vec3 A = texture2D(a, vUv).rgb, B = texture2D(b, vUv).rgb;
    float y = mix(-.12, 1.12, paso), d = vUv.y - y;
    vec3 c = mix(B, A, smoothstep(-.004, .004, d));
    float activo = step(.001, paso) * step(paso, .999);
    c += vec3(.784, .878, 0.) * activo * (exp(-abs(d) * 260.) + .38 * exp(-max(-d, 0.) * 16.) * step(d, 0.) * .5);
    gl_FragColor = vec4(c * brillo, 1.);
  }`;
const BRILLO_FRAG = `
  varying vec2 vUv; uniform float giro;
  void main(){
    float x = vUv.x + (vUv.y - .5) * .62 + giro * 1.5 - .5;
    float banda = smoothstep(-.34, -.30, x) * (1. - smoothstep(-.02, .02, x)) + .55 * smoothstep(.06, .09, x) * (1. - smoothstep(.15, .18, x));
    gl_FragColor = vec4(vec3(1.), banda * (.035 + .05 * vUv.y) * smoothstep(.02, .3, abs(giro)));
  }`;
/* Detrás: de noche, el halo; de día, la sombra y un halo más corto. Con grano para que el degradado no haga bandas. */
const AURA_FRAG = `
  varying vec2 vUv; uniform float noche, halo; uniform vec2 dir;
  float azar(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float caja(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
  void main(){
    vec2 p = (vUv - .5) * 2.6; float g = (azar(gl_FragCoord.xy) - .5) / 255.;
    float r = length(p * vec2(1.12, 1.)), h = pow(max(0., 1. - r / 1.24), 2.2);
    float luz = h * halo * mix(.42, .30, noche);
    float s = 1. - smoothstep(-.12, .30, caja(p - vec2(dir.x, -.085), vec2(.215, .47), .1));
    float som = s * s * .40 * (1. - noche);
    gl_FragColor = vec4(vec3(.784, .878, 0.) * luz + g, som + luz * (1. - noche) * .55 + g);
  }`;

export function arranca({ raiz = document.documentElement, viaje, escenario, lienzo, paso = () => {}, falla = () => {} }) {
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
    q.lista = new Promise((ok) => { const i = new Image(); i.decoding = 'async'; i.onload = () => { const t = nivel(new Texture(i)); t.needsUpdate = true; q.foto = t; ok(true); }; i.onerror = () => ok(false); i.src = `assets/img/lista/${n}.jpg?v=2`; });
    return q;
  };
  const enciende = (n) => {
    const q = pide(n);
    if (!q.video) {
      const v = q.video = d.createElement('video');
      Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: `assets/img/lista/${n}.mp4?v=2` });
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.tabIndex = -1; v.className = 'li-cinta'; escenario.appendChild(v);
      v.addEventListener('timeupdate', () => { if (!q.tv && v.currentTime > 0 && v.readyState >= 2) q.tv = nivel(new VideoTexture(v)); });
    }
    if (q.video.paused && !q.pidiendo) { q.pidiendo = true; q.video.play().catch(() => {}).finally(() => { setTimeout(() => { q.pidiendo = false; }, 800); }); }
  };
  const apaga = (n) => { const q = pantallas[n]; if (q && q.video && !q.video.paused) q.video.pause(); };
  const imagen = (n) => { const q = pantallas[n]; return (q && (q.tv || q.foto)) || vacia; };

  const matPantalla = new ShaderMaterial({ vertexShader: PLANO_VERT, fragmentShader: PANTALLA_FRAG, uniforms: { a: { value: vacia }, b: { value: vacia }, paso: { value: 0 }, brillo: { value: 1 } }, toneMapped: false });
  const matBrillo = new ShaderMaterial({ vertexShader: PLANO_VERT, fragmentShader: BRILLO_FRAG, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { giro: { value: 0 } } });
  const { grupo: movil } = hazMovil(matPantalla, matBrillo);
  const matAura = new ShaderMaterial({ vertexShader: PLANO_VERT, fragmentShader: AURA_FRAG, transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, uniforms: { noche: { value: 1 }, halo: { value: 1 }, dir: { value: new Vector2() } } });
  const aura = new Mesh(new PlaneGeometry(2.6, 2.6), matAura); aura.renderOrder = -5; escena.add(aura, movil);

  /* ── Las paradas: dónde está cada hueco cuando su apartado está delante ── */
  const secciones = [...viaje.querySelectorAll('[data-escena]')].map((el) => ({ el, n: el.dataset.escena, hueco: el.querySelector('.li-hueco'), texto: el.querySelector('.li-dicho'), cap: el.classList.contains('li-cap') }));
  let W = 1, H = 1, dpr = 1, paradas = [], topeDpr = 2, textos = [];
  const arriba = (el) => el.getBoundingClientRect().top + scrollY;
  function mide() {
    W = escenario.clientWidth; H = escenario.clientHeight;
    dpr = Math.min(devicePixelRatio || 1, topeDpr, Math.max(1, Math.sqrt(3.4e6 / (W * H))));   // como mucho 2, y en pantallas grandes con tope de píxeles
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    camara.aspect = W / H; camara.position.z = H / (2 * Math.tan(camara.fov * RAD / 2)); camara.updateProjectionMatrix();
    const fin = Math.max(0, d.documentElement.scrollHeight - innerHeight), v = ancho.matches ? 'ancho' : 'movil';
    paradas = [];
    let tamAntes = H * .5;
    for (const s of secciones) {
      const p = POSES[s.n], alto = s.el.offsetHeight, y0 = arriba(s.el), [giro, cabeceo, ladeo] = p[v];
      if (!s.hueco) {   // la comparación: el móvil se va por arriba, siguiendo la línea, y deja sitio
        for (const e of [y0 - innerHeight * .42, y0 + alto - innerHeight]) paradas.push({ n: s.n, p, s: sujeta(e, 0, fin), x: W * .9, y: H * .75, tam: tamAntes * .8, giro, cabeceo, ladeo });
        continue;
      }
      const r = s.hueco.getBoundingClientRect(), cx = r.left + r.width / 2;
      const base = { n: s.n, p, x: cx - W / 2, tam: r.height, giro, cabeceo, ladeo };
      if (s.cap) {   // pegado: su sitio es el de la hoja que se queda quieta, no el de la página
        const hoja = s.hueco.closest('.li-juego'), dy = r.top - hoja.getBoundingClientRect().top + r.height / 2, y = H / 2 - dy, uw = ancho.matches ? W * .44 : W;
        s.s0 = y0; s.s1 = y0 + alto - hoja.offsetHeight;
        for (const k of JUEGOS[s.n]) paradas.push({ ...base, lineal: true, s: sujeta(mezcla(s.s0, s.s1, k.p), 0, fin), x: k.fuera ? W / 2 + r.height : base.x + (k.dx || 0) * uw, y: y - (k.dy || 0) * -r.height, tam: r.height * (k.k || 1), giro: giro + (k.giro || 0), ladeo: ladeo + (k.ladeo || 0) });
        tamAntes = r.height; continue;
      }
      const cy = r.top + scrollY + r.height / 2;
      const en = (scroll, mas = {}) => { const e = sujeta(scroll, 0, fin); paradas.push({ ...base, s: e, y: H / 2 - (cy - e), ...mas }); };   // pegado a la página, salvo que se diga otra cosa
      if (s.n === 'portada') { en(0); if (cy > H * .62) en(cy - H * .52); }   // en el teléfono asoma bajo el correo: primero sube con la página
      else { en(cy - H * 1.4, { salta: true, giro: giro + 200 }); en(cy - H * (ancho.matches ? .52 : .46)); en(fin); }
    }
    paradas.sort((a, b) => a.s - b.s);
    textos = secciones.filter((s) => s.cap).map((s) => ({ n: s.n, texto: s.texto, a: s.s0, b: s.s1 }));
  }

  /* ── El dedo: gira 1:1, sale con su inercia y vuelve a la postura del apartado (dando la vuelta entera si iba fuerte) ── */
  const mano = { giro: 0, v: 0, cabeceo: 0, vc: 0, coge: false, id: null, x: 0, y: 0, t: 0, espera: 0, meta: 0 };
  const raton = { x: 0, y: 0, sx: 0, sy: 0 };
  let caja = { x: 0, y: 0, w: 0, h: 0 };
  const encima = (e, m = 24) => { const r = lienzo.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return Math.abs(x - caja.x) < caja.w / 2 + m && Math.abs(y - caja.y) < caja.h / 2 + m; };
  lienzo.addEventListener('pointerdown', (e) => {
    if (mano.coge || (e.pointerType === 'mouse' && e.button !== 0) || !encima(e)) return;
    Object.assign(mano, { coge: true, id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), v: 0, vc: 0, total: 0 });
    try { lienzo.setPointerCapture(e.pointerId); } catch {}
    lienzo.classList.add('cogido');
  });
  addEventListener('pointermove', (e) => {
    if (fino) { raton.x = (e.clientX / innerWidth) * 2 - 1; raton.y = (e.clientY / innerHeight) * 2 - 1; }
    if (!mano.coge) { if (fino) lienzo.classList.toggle('encima', e.target === lienzo && encima(e, 6)); return; }
    if (e.pointerId !== mano.id) return;
    const ahora = performance.now(), dt = Math.max(1, ahora - mano.t) / 1000, dx = e.clientX - mano.x, dy = e.clientY - mano.y;
    const k = Math.PI / Math.max(170, caja.w * 1.15);
    mano.giro += dx * k; mano.v = mezcla(mano.v, dx * k / dt, .45); mano.total += Math.abs(dx);
    if (e.pointerType === 'mouse') { const lim = 42 * RAD, res = 1 - Math.min(1, Math.abs(mano.cabeceo) / lim) * .85; mano.cabeceo += dy * k * .55 * res; mano.vc = 0; }
    mano.x = e.clientX; mano.y = e.clientY; mano.t = ahora;
    if (mano.total > 24) raiz.classList.add('ya-girado');   // «Gíralo» ya no hace falta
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

  /* ── El bucle ── */
  let vivo = false, roto = false, visible = true, antes = 0, sc = scrollY, scAntes = scrollY, lentos = 0, cuenta = 0, seguidas = 0, entrada = 0, pinta = false;
  const est = { fps: 0, n: '', dpr: 0, giro: 0 };
  function cuadro(t) {
    if (!vivo) return;
    requestAnimationFrame(cuadro);
    const dt = sujeta((t - antes) / 1000, .001, .05); antes = t;
    if (!paradas.length) return;
    /* si va justo de fuerza, menos píxeles antes que menos fluidez */
    if (dt > .024) lentos++;
    if (++cuenta >= 60) { est.fps = Math.round(60000 / (t - (est.t0 || t - 1000))); est.t0 = t; seguidas = lentos > 26 ? seguidas + 1 : 0; if (seguidas > 1 && dpr > 1.3) { topeDpr = Math.max(1.3, dpr - .35); seguidas = 0; mide(); } lentos = cuenta = 0; }
    const salto = Math.abs(scrollY - scAntes) > H * .5; scAntes = scrollY;   // «Avísame» o un enlace: de golpe, no de camino
    sc = salto || Math.abs(scrollY - sc) > H * 2.5 ? scrollY : mezcla(sc, scrollY, 1 - Math.exp(-dt * 13));
    let i = 0; while (i < paradas.length - 2 && sc >= paradas[i + 1].s) i++;
    const A = paradas[i], B = paradas[i + 1] || A, u = B.s > A.s ? sujeta((sc - A.s) / (B.s - A.s), 0, 1) : 0;
    const e = B.salta ? +(u >= .5) : A.n === B.n && A.lineal ? suave(0, 1, u) : suave(.1, .9, u), q = suave(.36, .66, u), ey = A.n === B.n && !A.lineal ? u : e;

    if (mano.coge) { /* manda el dedo */ }
    else if (mano.espera > 0) mano.espera -= dt;
    else { [mano.giro, mano.v] = muelle(mano.giro, mano.v, mano.meta, 1.05, .82, dt); if (Math.abs(mano.giro - mano.meta) < .001 && Math.abs(mano.v) < .01) { mano.giro = mano.meta = 0; mano.v = 0; } }
    if (!mano.coge) [mano.cabeceo, mano.vc] = muelle(mano.cabeceo, mano.vc, 0, .9, .9, dt);
    raton.sx = mezcla(raton.sx, raton.x, 1 - Math.exp(-dt * 5)); raton.sy = mezcla(raton.sy, raton.y, 1 - Math.exp(-dt * 5));

    const seg = t / 1000, llega = 1 - Math.exp(-entrada * 3.2); entrada += pinta ? dt : 0;
    const tam = mezcla(A.tam, B.tam, e) * (1 + .05 * Math.sin(Math.PI * e) * (ancho.matches ? 1 : -.6));
    const x = mezcla(A.x, B.x, e), y = mezcla(A.y, B.y, ey) + Math.sin(seg * 1.05) * tam * .006;
    const giro = mezcla(A.giro, B.giro, e) * RAD + mano.giro + Math.sin(seg * .62) * .035 + (fino ? raton.sx * .13 : 0) + (1 - llega) * .55;
    const cab = mezcla(A.cabeceo, B.cabeceo, e) * RAD + mano.cabeceo + Math.sin(seg * .8 + 1) * .018 + (fino ? raton.sy * .09 : 0);
    movil.position.set(x, y, 0); movil.scale.setScalar(tam); movil.rotation.set(cab, giro, mezcla(A.ladeo, B.ladeo, e) * RAD, 'XYZ');
    aura.position.set(x, y, -tam * .6); aura.scale.setScalar(tam * 1.18);
    const noche = mezcla(A.p.noche, B.p.noche, suave(.3, .75, u));
    matAura.uniforms.noche.value = noche; matBrillo.uniforms.giro.value = Math.sin(giro) + cab * .4; matAura.uniforms.halo.value = mezcla(A.p.halo, B.p.halo, e); matAura.uniforms.dir.value.x = Math.sin(giro) * .05;
    caja = { x: W / 2 + x, y: H / 2 - y, w: tam * ANCHO * Math.max(.5, Math.abs(Math.cos(giro)) + .12), h: tam };
    const fuera = caja.x + tam * .8 < 0 || caja.x - tam * .8 > W || caja.y + tam * .8 < 0 || caja.y - tam * .8 > H;

    /* Pantallas: en marcha solo la que se ve (y la que entra) */
    const a = A.p.pantalla, b = B.p.pantalla;
    /* un vídeo cada vez (dos a la vez parten los fotogramas a la mitad): el que se va se queda quieto, el que entra
       enseña su foto, que es justo su primer fotograma, y arranca con la línea a medio camino */
    const veA = u < .5 || a === b, veB = !veA;
    enciende(veA ? a : b); if (u > .04) pide(b);
    for (const n in pantallas) if (!(n === a && veA) && !(n === b && veB)) apaga(n);
    matPantalla.uniforms.a.value = imagen(a); matPantalla.uniforms.b.value = imagen(b); matPantalla.uniforms.paso.value = a === b ? 0 : q;

    /* Cada apartado: por dónde va su juego, y su texto, que llega con el móvil ya en su sitio y se va antes de que se mueva */
    for (const s of textos) {
      const antesDe = (s.a - sc) / H, pasado = (sc - s.b) / H;
      if (antesDe < 1.6 && pasado < 1.2) paso(s.n, sujeta((sc - s.a) / (s.b - s.a), 0, 1));
      const o = antesDe > 0 ? 1 - suave(0, .09, antesDe) : 1 - suave(.01, .12, pasado);   // casi en su sitio: así no pasa por encima del móvil
      if (s.o !== o) { s.o = o; s.texto.style.opacity = o === 1 ? '' : o.toFixed(3); s.texto.style.visibility = o < .01 ? 'hidden' : ''; }
    }
    const enPortada = A.n === 'portada' && (B.n === 'portada' || u < .12);
    if (enPortada !== est.portada) raiz.classList.toggle('en-portada', est.portada = enPortada);
    est.n = u < .5 ? A.n : B.n; est.pantalla = u < .5 ? a : b; est.dpr = dpr; est.giro = giro; est.mano = mano.giro; est.caja = caja; est.video = Object.keys(pantallas).filter((n) => pantallas[n].video && !pantallas[n].video.paused);
    if (!fuera) renderer.render(escena, camara); else if (!est.fuera) renderer.clear();
    est.fuera = fuera;
  }
  const marcha = () => { const s = visible && !d.hidden && !roto; if (s && !vivo) { vivo = true; antes = performance.now(); sc = scrollY; requestAnimationFrame(cuadro); } else if (!s && vivo) { vivo = false; for (const n in pantallas) apaga(n); } };

  mide();
  let ultimo = W, altoAntes = H, temp = 0;
  new ResizeObserver(() => { clearTimeout(temp); temp = setTimeout(() => { if (viaje.offsetHeight || W !== ultimo || H !== altoAntes) { ultimo = W; altoAntes = H; mide(); } }, 120); }).observe(viaje);
  addEventListener('resize', () => { clearTimeout(temp); temp = setTimeout(mide, 120); });
  new IntersectionObserver(([x]) => { visible = x.isIntersecting; marcha(); }).observe(viaje);
  d.addEventListener('visibilitychange', marcha);
  lienzo.addEventListener('webglcontextlost', () => { vivo = false; roto = true; falla(new Error('se ha perdido WebGL')); });

  /* Se enseña cuando ya hay algo que enseñar */
  Promise.race([pide('hoy').lista, new Promise((r) => setTimeout(r, 4000))]).then(() => { pinta = true; requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add('lista-3d'))); });
  marcha();
  window.__movil3d = est;   // para medirlo desde las pruebas
}
