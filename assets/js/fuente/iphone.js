/* ════════════════════════════════════════════════════════════════
   MUEVET+ · el iPhone en 3D (solo el objeto y su luz; quien lo mueve es movil3d.js)
   Aluminio claro con los cantos redondos, la meseta de cámaras de lado a lado y el cristal mate detrás con el símbolo.
   Medidas de un iPhone de 150 × 71,9 × 8,75 mm; aquí su alto es 1.
   ════════════════════════════════════════════════════════════════ */
import {
  Scene, Group, Mesh, Shape, Vector2, Color, PMREMGenerator, CanvasTexture, SRGBColorSpace,
  ShapeGeometry, ExtrudeGeometry, PlaneGeometry, CylinderGeometry, SphereGeometry, CircleGeometry, BoxGeometry, LatheGeometry,
  MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, ShaderMaterial, AdditiveBlending, DoubleSide,
} from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const RAD = Math.PI / 180, VUELTA = Math.PI * 2;
const ALTO = 1, FONDO = .0583, MARCO = .0158;
const P_ALTO = ALTO - MARCO * 2, PT = P_ALTO / 844, P_ANCHO = 390 * PT;
export const ANCHO = P_ANCHO + MARCO * 2;
const R_PANTALLA = 58 * PT, R_CUERPO = R_PANTALLA + MARCO;

/* Rectángulo con las esquinas de Apple (curva continua, no un cuarto de círculo) */
function placa(w, h, r) {
  const s = new Shape(), x = w / 2, y = h / 2, k = r * 1.28, c = r * .36;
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
const liso = (g, ang = 38) => toCreasedNormals(g.scale(1e3, 1e3, 1e3), ang * RAD).scale(1e-3, 1e-3, 1e-3);   // (la función redondea a centésimas: se hace en grande)

/* El símbolo de la trasera: contorno de la letra del sistema, centrado; mide 698 × 833 */
const SIMBOLO = 'M7.6,194.1Q29.5,194.1 79.3,211.2Q129.2,228.3 165.8,228.3Q225.8,228.3 272.7,196Q299.1,177.5 325,145.8Q285.9,112.5 267.8,86.7Q235.1,39.8 235.1,-16.8Q235.1,-78.9 269.8,-128.7Q304.4,-178.5 348.9,-191.7Q330.3,-251.7 287.4,-317.1Q222.4,-415.3 158.4,-415.3Q133.1,-415.3 88.4,-399.2Q43.7,-383.1 12.9,-383.1Q-17.8,-383.1 -58.6,-399.9Q-99.4,-416.7 -124.8,-416.7Q-201.4,-416.7 -275.1,-286.9Q-348.9,-158.4 -348.9,-34.9Q-348.9,79.8 -292.5,152.1Q-236.1,224.4 -150.1,224.4Q-113.5,224.4 -61.5,209.2Q-9.5,194.1 7.6,194.1ZM160.4,395.8Q160.4,364.5 145.8,327.4Q131.1,290.3 99.4,258.5Q72,231.7 45.2,222.4Q28.1,217 -6.6,214.1Q-5.6,288.3 32.2,342.5Q70.1,396.7 157.5,416.7Q159.4,410.4 159.9,405.5Q160.4,400.6 160.4,395.8Z';
function contornos(ruta, k) {
  const salen = []; let s;
  for (const [, letra, resto] of ruta.matchAll(/([MQLZ])([^MQLZ]*)/g)) {
    const n = (resto.match(/-?[\d.]+/g) || []).map((x) => x * k);
    if (letra === 'M') { s = new Shape(); s.moveTo(n[0], n[1]); salen.push(s); } else if (letra === 'L') s.lineTo(n[0], n[1]); else if (letra === 'Q') s.quadraticCurveTo(...n);
  }
  return salen;
}

/* El fondo de cada objetivo: aros, el diafragma y los reflejos de color del tratamiento del cristal */
let fondoDeLente;
function lenteDibujada() {
  if (fondoDeLente) return fondoDeLente;
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), m = n / 2;
  const disco = (r, color) => { x.beginPath(); x.arc(m, m, r * m, 0, VUELTA); x.fillStyle = color; x.fill(); };
  disco(1, '#050506'); disco(.9, '#0d0e11'); disco(.86, '#040405'); disco(.68, '#101217'); disco(.655, '#050609');
  const g = x.createRadialGradient(m * .86, m * .8, 0, m, m, m * .6); g.addColorStop(0, '#33477e'); g.addColorStop(.4, '#1a2146'); g.addColorStop(.75, '#0c0e1d'); g.addColorStop(1, '#050609'); disco(.6, g);
  disco(.34, '#07080e'); disco(.3, '#020204');
  const arco = (r, a, b, color, w) => { x.beginPath(); x.arc(m, m, r * m, a * RAD, b * RAD); x.strokeStyle = color; x.lineWidth = w; x.lineCap = 'round'; x.stroke(); };
  x.filter = 'blur(3px)'; arco(.47, 200, 262, 'rgba(126,170,255,.55)', 13); arco(.48, 28, 76, 'rgba(160,110,220,.38)', 11); arco(.78, 212, 250, 'rgba(255,255,255,.16)', 8); x.filter = 'none';
  x.beginPath(); x.arc(m * .8, m * .74, 5, 0, VUELTA); x.fillStyle = 'rgba(235,242,255,.85)'; x.fill();
  fondoDeLente = new CanvasTexture(c); fondoDeLente.colorSpace = SRGBColorSpace; fondoDeLente.anisotropy = 4; return fondoDeLente;
}

export function hazMovil(pantalla, brillo) {
  const g = new Group();
  const pon = (geo, mat, x = 0, y = 0, z = 0, padre = g) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); padre.add(m); return m; };
  const metal = new MeshStandardMaterial({ color: '#c9cacc', metalness: 1, roughness: .3 });
  const satinado = new MeshStandardMaterial({ color: '#d2d3d6', metalness: .9, roughness: .46 });
  const cristalAtras = new MeshPhysicalMaterial({ color: '#eceded', metalness: .04, roughness: .52, clearcoat: .4, clearcoatRoughness: .4, envMapIntensity: 1.12 });
  const espejo = new MeshStandardMaterial({ color: '#8f9196', metalness: 1, roughness: .2 });
  const aroMetal = new MeshStandardMaterial({ color: '#b4b5b8', metalness: 1, roughness: .2 });
  const negro = new MeshBasicMaterial({ color: '#040404' }), hueco = new MeshBasicMaterial({ color: '#3a3b3d' });
  const raya = new MeshStandardMaterial({ color: '#a9aaad', metalness: .1, roughness: .7 });

  /* Cuerpo: una pieza de aluminio con el canto redondo por las dos caras */
  const bs = .0075, bz = .0165, cuerpo = new ExtrudeGeometry(placa(ANCHO - bs * 2, ALTO - bs * 2, R_CUERPO - bs), { depth: FONDO - bz * 2, bevelEnabled: true, bevelThickness: bz, bevelSize: bs, bevelSegments: 10, curveSegments: 30 });
  cuerpo.translate(0, 0, -(FONDO - bz * 2) / 2);
  pon(liso(cuerpo, 50), metal);

  /* Delante: el cristal negro, la pantalla y la isla */
  const zf = FONDO / 2 + .0004, wc = ANCHO - .0142, hc = ALTO - .0142;
  pon(new ShapeGeometry(placa(wc, hc, R_CUERPO - .0071), 30), negro, 0, 0, zf);
  const p = pon(enPantalla(new ShapeGeometry(placa(P_ANCHO, P_ALTO, R_PANTALLA), 30), P_ANCHO, P_ALTO), pantalla, 0, 0, zf + .0006);
  pon(new ShapeGeometry(pastilla(122 * PT, 35 * PT), 20), new MeshBasicMaterial({ color: '#000' }), 0, P_ALTO / 2 - 30 * PT, zf + .001);
  pon(new CircleGeometry(5.5 * PT, 24), new MeshPhysicalMaterial({ color: '#0a0d18', roughness: .1, clearcoat: 1 }), 43 * PT, P_ALTO / 2 - 30 * PT, zf + .0014).renderOrder = 1;
  pon(enPantalla(new ShapeGeometry(placa(wc, hc, R_CUERPO - .0071), 30), wc, hc), brillo, 0, 0, zf + .0022).renderOrder = 2;   // la luz que cruza el cristal al girar

  /* Detrás */
  const atras = new Group(); atras.rotation.y = Math.PI; atras.position.z = -FONDO / 2; g.add(atras);
  const m = .0215, altoMeseta = .262, wm = ANCHO - .021, ym = ALTO / 2 - .0105 - altoMeseta / 2;
  const abajoMeseta = ym - altoMeseta / 2, hg = abajoMeseta - m * .72 + ALTO / 2 - m, yg = -ALTO / 2 + m + hg / 2;
  pon(new ShapeGeometry(placa(wc, hc, R_CUERPO - .0071), 30), satinado, 0, 0, .0002, atras);
  pon(new ShapeGeometry(placa(ANCHO - m * 2 + .0028, hg + .0028, R_CUERPO - m + .001), 28), new MeshStandardMaterial({ color: '#8f9093', metalness: .8, roughness: .5 }), 0, yg, .0003, atras);   // la junta
  pon(new ShapeGeometry(placa(ANCHO - m * 2, hg, R_CUERPO - m), 28), cristalAtras, 0, yg, .0006, atras);
  for (const s of contornos(SIMBOLO, .118 / 833.5)) pon(new ShapeGeometry(s, 24), espejo, 0, yg + .018, .001, atras);

  /* La meseta de cámaras, de lado a lado */
  const cam = new Group(), bm = .0085; cam.position.set(0, ym, 0); atras.add(cam);
  pon(liso(new ExtrudeGeometry(placa(wm - bm * 2, altoMeseta - bm * 2, .083 - bm), { depth: .0055, bevelEnabled: true, bevelThickness: bm, bevelSize: bm, bevelSegments: 8, curveSegments: 26 }), 50), satinado, 0, 0, -bm + .001, cam);
  const zm = .0055 + .001, r = .0475, fondo = new MeshBasicMaterial({ map: lenteDibujada() });
  const vidrio = new MeshStandardMaterial({ color: '#000', roughness: .06, metalness: 0, envMapIntensity: 1.9, transparent: true, depthWrite: false, blending: AdditiveBlending });
  /* Cada objetivo: un aro torneado (no un cilindro: el filo coge la luz), el fondo dibujado y el cristal abombado */
  const perfil = [[r, 0], [r, .0105], [r - .0006, .0121], [r - .0018, .0128], [r - .0046, .0128], [r - .0056, .0121], [r - .006, .0098]].map(([a, b]) => new Vector2(a, b));
  const aro = new LatheGeometry(perfil, 72); aro.rotateX(Math.PI / 2);
  const ri = r - .0058, bola = .085, casquete = new SphereGeometry(bola, 56, 20, 0, VUELTA, 0, Math.asin(ri / bola)).rotateX(Math.PI / 2).translate(0, 0, -bola * Math.cos(Math.asin(ri / bola)));
  for (const [x, y] of [[-.1665, .0585], [-.1665, -.0585], [-.0615, 0]]) {
    pon(aro, aroMetal, x, y, zm, cam); pon(new CircleGeometry(ri + .0004, 60), fondo, x, y, zm + .0098, cam); pon(casquete, vidrio, x, y, zm + .0099, cam);
  }
  /* Flash, micrófono y sensor, a la derecha */
  pon(new CircleGeometry(.0175, 40), new MeshStandardMaterial({ color: '#9a9b9e', metalness: 1, roughness: .3 }), .168, .06, zm + .0003, cam);
  pon(new CircleGeometry(.0158, 40), new MeshStandardMaterial({ color: '#f3efe2', roughness: .3, emissive: '#6b675a', emissiveIntensity: .55 }), .168, .06, zm + .0006, cam);
  pon(new CircleGeometry(.0165, 40), new MeshStandardMaterial({ color: '#0b0b0d', roughness: .22 }), .168, -.06, zm + .0004, cam);
  pon(new CircleGeometry(.0034, 18), new MeshBasicMaterial({ color: '#1a1a1c' }), .168, 0, zm + .0004, cam);

  /* Botones */
  const boton = (x, y, alto, sale = .0026) => {
    const lado = x > 0 ? Math.PI / 2 : -Math.PI / 2;
    const geo = new ExtrudeGeometry(pastilla(.0205, alto), { depth: sale, bevelEnabled: true, bevelThickness: .0018, bevelSize: .0018, bevelSegments: 5, curveSegments: 16 }); geo.rotateY(lado); pon(liso(geo, 50), metal, x, y, 0);
    const junta = new ShapeGeometry(pastilla(.0262, alto + .0056), 16); junta.rotateY(lado); pon(junta, hueco, x + Math.sign(x) * .002, y, 0);
  };
  const xb = ANCHO / 2 - .0018;
  boton(-xb, .302, .036); boton(-xb, .218, .068); boton(-xb, .134, .068); boton(xb, .186, .108); boton(xb, -.118, .074, .0004);
  for (const [x, y, h] of [[-ANCHO / 2, .392, 1], [ANCHO / 2, .392, 1], [-ANCHO / 2, -.392, 1], [ANCHO / 2, -.392, 1], [.128, ALTO / 2, 0], [-.128, -ALTO / 2, 0]])
    pon(new BoxGeometry(h ? .0005 : .005, h ? .005 : .0005, FONDO - bz * 2), raya, x, y, 0);
  /* Conector y altavoces */
  const abajo = (geo, x) => { geo.rotateX(Math.PI / 2); pon(geo, new MeshBasicMaterial({ color: '#101011' }), x, -ALTO / 2 - .0003, 0); };
  abajo(new ShapeGeometry(pastilla(.058, .0175), 14), 0);
  for (let i = 0; i < 5; i++) { abajo(new CircleGeometry(.0054, 16), .07 + i * .0168); if (i < 4) abajo(new CircleGeometry(.0054, 16), -.07 - i * .0168); }
  return { grupo: g, pantalla: p };
}

/* La habitación que se refleja: un estudio claro, con dos banderas negras que dibujan el filo del metal sobre fondo blanco */
export function estudio(renderer) {
  const s = new Scene(); s.background = new Color('#4d4e52');
  const luz = (w, h, x, y, z, color, fuerza) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(fuerza), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  luz(9, 3, 0, 7, 1.5, '#ffffff', 5);          // techo
  luz(1.7, 9, -7, .5, 2.8, '#ffffff', 5);      // lados
  luz(1.1, 9, 7, 0, 2, '#f6f8ff', 5);
  luz(2.4, 10, -4.4, 0, 6, '#050506', 1);      // banderas
  luz(2.4, 10, 4.8, 0, 5.6, '#050506', 1);
  luz(1.4, 9, -7, 0, -1.6, '#060607', 1); luz(1.4, 9, 7, 0, -1.8, '#060607', 1);
  luz(6, 7.5, 5, 2.4, -6.4, '#ffffff', 2.3);     // para la trasera
  luz(5, 7, -5.2, 0, -6.2, '#ffffff', 2.9);
  luz(7, 1.4, 0, -6.6, 2, '#ffffff', 1.5);
  luz(3, 1, 3.4, 4.6, 7, '#ffffff', 3);
  const pm = new PMREMGenerator(renderer), t = pm.fromScene(s, .014).texture; pm.dispose(); return t;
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
    gl_FragColor = vec4(vec3(1.), banda * (.03 + .045 * vUv.y) * smoothstep(.02, .3, abs(giro)));
  }`;
export const matPantallaDe = () => new ShaderMaterial({ vertexShader: PLANO_VERT, fragmentShader: PANTALLA_FRAG, uniforms: { a: { value: null }, b: { value: null }, paso: { value: 0 }, brillo: { value: 1 } }, toneMapped: false });
export const matBrilloDe = () => new ShaderMaterial({ vertexShader: PLANO_VERT, fragmentShader: BRILLO_FRAG, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { giro: { value: 0 } } });
export { PLANO_VERT };
