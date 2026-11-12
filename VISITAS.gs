/**
 * MUEVET+ · Visitas — analítica propia, anónima y sin cookies de muevetmas.com
 *
 * La web manda cada visita aquí y se guarda como una fila de la pestaña «Visitas».
 * La misma visita se va completando (mismo identificador) mientras la persona sigue en la web.
 * «Resumen» calcula los totales y cada lunes a las 9:00 te llega un correo con la semana.
 * No hay datos personales: ni IP, ni nombre, ni lo que se escribe en el cuestionario.
 */
const ZONA = 'Europe/Madrid';
const MESES_GUARDADOS = 24;
const SECCIONES = ['Portada', 'Manifiesto', 'Comparador', 'Medir', 'Entrenar', 'Correr', 'App',
  'Instagram', 'Cuestionario', 'FAQ', 'Pie'];
const COLS = ['Visita', 'Fecha', 'Página', 'Origen', 'Referencia', 'Campaña', 'Dispositivo', 'Sistema',
  'Navegador', 'Idioma', 'Zona horaria', 'Pantalla (px)', 'Secciones', 'Hasta dónde (%)', 'Tiempo (s)',
  'Toques', 'Cuestionario', 'Interés', 'Clics en valoración', 'WhatsApp', 'Instagram', 'Comparador',
  'Sonido', 'FAQ abiertas']
  .concat(SECCIONES.map(function (s) { return 'Vio ' + s; }))
  .concat(['Envío n.º']);

function doGet() {
  return ContentService.createTextOutput('MUEVET+ · Visitas: activo');
}

function doPost(e) {
  const p = (e && e.parameter) || {};
  const id = String(p.v || '');
  if (!/^[a-z0-9]{8,24}$/.test(id)) return salida_('sin identificador');
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return salida_('ocupado');
  try {
    const hoja = hoja_(p.prueba === '1' ? 'Pruebas' : 'Visitas');
    const fila = fila_(p, id);
    const ultima = hoja.getLastRow();
    const celda = ultima > 1
      ? hoja.getRange(2, 1, ultima - 1, 1).createTextFinder(id).matchEntireCell(true).findNext()
      : null;
    if (celda) {
      const r = celda.getRow();
      const previo = hoja.getRange(r, 1, 1, COLS.length).getValues()[0];
      if (Number(previo[COLS.length - 1]) > Number(fila[COLS.length - 1])) return salida_('antiguo');
      fila[1] = previo[1]; // la fecha es la de la llegada
      hoja.getRange(r, 1, 1, COLS.length).setValues([fila]);
    } else {
      hoja.appendRow(fila);
    }
  } finally {
    lock.releaseLock();
  }
  return salida_('ok');
}

/* Ejecútala UNA vez a mano: prepara las pestañas, el resumen y el correo de los lunes. */
function prepararHoja() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  libro.setSpreadsheetTimeZone(ZONA);
  hoja_('Visitas');
  hoja_('Pruebas');
  /* Quita la pestaña vacía que trae toda hoja nueva */
  libro.getSheets().forEach(function (s) {
    if (/^(Hoja 1|Sheet1)$/.test(s.getName()) && s.getLastRow() === 0 && libro.getSheets().length > 1) libro.deleteSheet(s);
  });
  const r =libro.getSheetByName('Resumen') || libro.insertSheet('Resumen', 0);
  r.clear();
  const L = function (nombre) { return columna_(COLS.indexOf(nombre) + 1); };
  const rango = function (nombre) { return 'Visitas!' + L(nombre) + '2:' + L(nombre); };
  const fechas = 'Visitas!B2:B';
  const ult30 = '">="&TODAY()-29';
  const suma30 = function (nombre) { return '=SUMIFS(' + rango(nombre) + ',' + fechas + ',' + ult30 + ')'; };
  const pct30 = function (nombre) { return '=IFERROR(SUMIFS(' + rango(nombre) + ',' + fechas + ',' + ult30 + ')/$B$6,0)'; };
  const cuenta30 = function (nombre, valor) {
    return '=COUNTIFS(' + fechas + ',' + ult30 + ',' + rango(nombre) + ',"' + valor + '")';
  };

  const titulos = [], porcentajes = [];
  const titulo = function (texto, col) { filas.push([texto, col]); titulos.push(filas.length); };
  const filas = [
    ['MUEVET+ · Visitas a muevetmas.com', ''],
    ['Anónimas y sin cookies. Se actualiza solo.', ''],
    ['', ''],
    ['Visitas hoy', '=COUNTIFS(' + fechas + ',">="&TODAY())'],
    ['Últimos 7 días', '=COUNTIFS(' + fechas + ',">="&TODAY()-6)'],
    ['Últimos 30 días', '=COUNTIFS(' + fechas + ',' + ult30 + ')'],
    ['Desde el principio', '=COUNTA(Visitas!A2:A)'],
    ['Tiempo medio en la web (s), 30 días', '=IFERROR(ROUND(AVERAGEIFS(' + rango('Tiempo (s)') + ',' + fechas + ',' + ult30 + ')),0)'],
    ['', '']
  ];
  const pct = function (texto, formula) { filas.push([texto, formula]); porcentajes.push(filas.length); };
  titulo('Qué secciones ven (30 días)', '% de visitas');
  SECCIONES.forEach(function (s) { pct(s, pct30('Vio ' + s)); });
  filas.push(['', '']);
  titulo('Cuestionario (30 días)', '% de visitas');
  pct('Lo empiezan', '=IFERROR(COUNTIFS(' + fechas + ',' + ult30 + ',' + rango('Cuestionario') + ',"<>")/$B$6,0)');
  pct('Lo envían', '=IFERROR(COUNTIFS(' + fechas + ',' + ult30 + ',' + rango('Cuestionario') + ',"Enviado")/$B$6,0)');
  filas.push(['', '']);
  titulo('Qué tocan (30 días)', 'Veces');
  filas.push(['Botón «Empieza con tu valoración»', suma30('Clics en valoración')]);
  filas.push(['WhatsApp de RUN+', suma30('WhatsApp')]);
  filas.push(['Instagram', suma30('Instagram')]);
  filas.push(['Comparador', suma30('Comparador')]);
  filas.push(['Sonido del vídeo de la app', suma30('Sonido')]);
  filas.push(['Preguntas frecuentes', suma30('FAQ abiertas')]);
  r.getRange(1, 1, filas.length, 2).setValues(filas.map(function (f) { return [f[0], '']; }));
  filas.forEach(function (f, i) { if (String(f[1]).charAt(0) === '=') r.getRange(i + 1, 2).setFormula(f[1]); else r.getRange(i + 1, 2).setValue(f[1]); });

  /* Tablas de la derecha: de dónde vienen, desde qué dispositivo y con qué navegador (30 días) */
  const tabla = function (fila, titulo, nombre, valores) {
    r.getRange(fila, 4, 1, 2).setValues([[titulo, 'Visitas']]);
    valores.forEach(function (v, i) {
      r.getRange(fila + 1 + i, 4).setValue(v);
      r.getRange(fila + 1 + i, 5).setFormula(cuenta30(nombre, v));
    });
    const otros = fila + 1 + valores.length;
    r.getRange(otros, 4).setValue('Otros');
    r.getRange(otros, 5).setFormula('=$B$6-SUM(E' + (fila + 1) + ':E' + (otros - 1) + ')');
    r.getRange(fila, 4, 1, 2).setFontWeight('bold');
    return otros + 2;
  };
  let f = tabla(4, 'De dónde vienen (30 días)', 'Origen', ['Instagram', 'Google', 'Directo', 'WhatsApp', 'Facebook', 'La propia web']);
  f = tabla(f, 'Dispositivo (30 días)', 'Dispositivo', ['Móvil', 'Ordenador', 'Tablet']);
  f = tabla(f, 'Navegador (30 días)', 'Navegador', ['Safari', 'Chrome', 'Instagram']);

  /* Las 15 últimas visitas, con lo que hicieron */
  r.getRange(4, 7).setValue('Últimas 15 visitas').setFontWeight('bold');
  r.getRange(5, 7, 1, 6).setValues([['Fecha', 'Origen', 'Dispositivo', 'Secciones', 'Toques', 'Cuestionario']]).setFontWeight('bold');
  r.getRange(6, 7).setFormula('=QUERY(Visitas!B2:' + L('Interés') + ',"select B, D, G, M, P, Q where B is not null order by B desc limit 15",0)');
  r.getRange(6, 7, 15, 1).setNumberFormat('dd/mm hh:mm');

  /* Formato */
  r.getRange('A1').setFontSize(16).setFontWeight('bold');
  r.getRange('A2').setFontColor('#55564F');
  porcentajes.forEach(function (fila) { r.getRange(fila, 2).setNumberFormat('0%'); });
  titulos.forEach(function (fila) { r.getRange(fila, 1, 1, 2).setFontWeight('bold'); });
  r.setColumnWidth(1, 300); r.setColumnWidth(4, 220); r.setColumnWidth(7, 120);
  r.setFrozenRows(2);
  libro.setActiveSheet(r);

  /* Correo de los lunes (sin duplicar el aviso) */
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'resumenSemanal'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('resumenSemanal').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(9).inTimezone(ZONA).create();
  return 'Hoja preparada';
}

/* Cada lunes: la semana en un correo. Y borra las visitas de hace más de 24 meses. */
function resumenSemanal() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const h = libro.getSheetByName('Visitas');
  if (!h || h.getLastRow() < 2) return 'sin visitas';
  const datos = h.getRange(2, 1, h.getLastRow() - 1, COLS.length).getValues();
  const c = function (n) { return COLS.indexOf(n); };
  const hace7 = new Date(Date.now() - 7 * 864e5);
  const sem = datos.filter(function (f) { return f[c('Fecha')] instanceof Date && f[c('Fecha')] >= hace7; });
  const total = sem.length;
  const pct = function (n) { return total ? Math.round(n * 100 / total) + ' %' : '—'; };
  const suma = function (col) { return sem.reduce(function (t, f) { return t + (Number(f[c(col)]) || 0); }, 0); };
  const reparto = function (col) {
    const m = {};
    sem.forEach(function (f) { const k = f[c(col)] || '—'; m[k] = (m[k] || 0) + 1; });
    return Object.keys(m).sort(function (a, b) { return m[b] - m[a]; })
      .map(function (k) { return '  · ' + k + ': ' + m[k]; }).join('\n') || '  —';
  };
  const tiempos = sem.map(function (f) { return Number(f[c('Tiempo (s)')]) || 0; });
  const medio = total ? Math.round(tiempos.reduce(function (a, b) { return a + b; }, 0) / total) : 0;
  const empiezan = sem.filter(function (f) { return f[c('Cuestionario')]; }).length;
  const envian = sem.filter(function (f) { return f[c('Cuestionario')] === 'Enviado'; }).length;
  const cuerpo = [
    'MUEVET+ · La semana en muevetmas.com',
    '',
    'Visitas: ' + total + '   ·   Tiempo medio: ' + medio + ' s',
    '',
    'De dónde vienen:', reparto('Origen'),
    '',
    'Dispositivo:', reparto('Dispositivo'),
    '',
    'Qué secciones ven:',
    SECCIONES.map(function (s) { return '  · ' + s + ': ' + pct(suma('Vio ' + s)); }).join('\n'),
    '',
    'Cuestionario: lo empiezan ' + empiezan + ' (' + pct(empiezan) + ') · lo envían ' + envian + ' (' + pct(envian) + ')',
    '',
    'Qué tocan:',
    '  · Botón «Empieza con tu valoración»: ' + suma('Clics en valoración'),
    '  · WhatsApp de RUN+: ' + suma('WhatsApp'),
    '  · Instagram: ' + suma('Instagram'),
    '  · Comparador: ' + suma('Comparador'),
    '  · Sonido del vídeo de la app: ' + suma('Sonido'),
    '  · Preguntas frecuentes: ' + suma('FAQ abiertas'),
    '',
    'El detalle de cada visita está en la hoja «MUEVET+ · Visitas».'
  ].join('\n');
  if (total) MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), subject: 'MUEVET+ · ' + total + (total === 1 ? ' visita' : ' visitas') + ' esta semana', body: cuerpo });

  const limite = new Date();
  limite.setMonth(limite.getMonth() - MESES_GUARDADOS);
  for (let i = datos.length - 1; i >= 0; i--) {
    if (datos[i][c('Fecha')] instanceof Date && datos[i][c('Fecha')] < limite) h.deleteRow(i + 2);
  }
  return cuerpo;
}

/* ── Ayudantes ── */
function hoja_(nombre) {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let h = libro.getSheetByName(nombre);
  if (!h) {
    h = libro.insertSheet(nombre);
    h.appendRow(COLS);
    h.setFrozenRows(1);
    h.getRange(1, 1, 1, COLS.length).setFontWeight('bold').setBackground('#0A0A0A').setFontColor('#C8E000');
    h.getRange('B:B').setNumberFormat('dd/mm/yyyy hh:mm');
    h.hideColumns(1);
  }
  return h;
}

/* Texto limpio y sin fórmulas: nada de lo que llega se ejecuta en la hoja */
function txt_(v, max) {
  let s = String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max || 200);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}
function num_(v, max) {
  const n = Math.round(Number(v));
  return isFinite(n) && n >= 0 ? Math.min(n, max) : '';
}
function cuenta_(toques, prefijo) {
  if (!toques) return 0;
  return toques.split(' · ').reduce(function (t, x) {
    const m = x.match(/^(.*?)(?: ×(\d+))?$/);
    return m && m[1].indexOf(prefijo) === 0 ? t + Number(m[2] || 1) : t;
  }, 0);
}
function fila_(p, id) {
  const toques = txt_(p.toques, 1500);
  const secciones = txt_(p.secciones, 400);
  const vistas = secciones.split(' › ');
  return [
    id, new Date(), txt_(p.pagina, 60), txt_(p.origen, 60), txt_(p.ref, 80), txt_(p.campana, 80),
    txt_(p.dispositivo, 20), txt_(p.sistema, 20), txt_(p.navegador, 20), txt_(p.idioma, 10), txt_(p.zona, 40),
    num_(p.pantalla, 10000), secciones, num_(p.hasta, 100), num_(p.tiempo, 86400), toques,
    txt_(p.cuestionario, 30), txt_(p.interes, 40),
    cuenta_(toques, 'Valoración'), cuenta_(toques, 'WhatsApp'), cuenta_(toques, 'Instagram'),
    cuenta_(toques, 'Comparador'), cuenta_(toques, 'Sonido activado'), cuenta_(toques, 'FAQ:')
  ].concat(SECCIONES.map(function (s) { return vistas.indexOf(s) >= 0 ? 1 : 0; }))
    .concat([num_(p.n, 1000)]);
}
function columna_(n) {
  let s = '';
  while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
  return s;
}
function salida_(t) {
  return ContentService.createTextOutput(t);
}
