// Escena y pantalla. La entrada es una filmación que se maneja con el dedo, para bajar y para subir; el botón lleva solo.
// Después se gira alrededor con el dedo (giro.js, con todo ya cargado). Si nada se mueve, no se dibuja nada.
{
const $ = i => document.getElementById(i), es = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const B = document.body, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const PO = CAM.plano; // plano medido en la toma desde arriba, en metros
const suave = x => x * x * (3 - 2 * x), tope = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mez = (a, b, t) => a + (b - a) * t;
const pone = (m, x, y) => { const w = m[6] * x + m[7] * y + m[8]; return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w]; };
const PASEO = Giro.simple ? { h: CLA.fin, v: CLA.fin } : { h: 74, v: 74 }, INI = CLA.fin, V = { u: 0, k: INI, vel: 0, meta: null, pas: null, sel: 0, dia: 1, lim: 0, atr: 0, z: 0, ui: 0, vl: null }; // k: en qué punto de la vuelta está la cámara
let fmt = 'h', G = CAM.h, W = 1, H = 1, Y = 0, E = 1, R = { x: 0, y: 0, w: 1, h: 1 }, P = CAM.h.d[14], fase = 'ini', quiereDia = false, arr = null, corre_ = false, sucio = true;
let M = 'j', PR = 0, F, HO, C = null, X = null;
const ONM = [1, 1, 1, 1], CEM = [0, 0, 0, 0], est = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
const vi = $('vi'), vr = $('vr'), po = $('po'), vu = $('vu'), esc = $('esc'), fij = $('fijo'), ent = $('ent');
const FI = m => CLA[fmt][m].n - 1, ultimo = () => Giro.CERO + Giro.PASO * FI(quiereDia ? 'd' : 'n');
const parada = k => tope(Giro.CERO + Giro.PASO * Math.round((k - Giro.CERO) / Giro.PASO), Giro.CERO, ultimo());
const enK = (k, m) => { const L = G[m], i = tope(Math.floor(k), 0, L.length - 1), j = Math.min(L.length - 1, i + 1), f = tope(k - i); return f ? L[i].map((x, n) => x + (L[j][n] - x) * f) : L[i]; };

/* ---------- tamaños ---------- */
// La filmación y las fotos comparten encuadre: donde termina una, sigue la otra. ESV: dónde cae la foto dentro de la filmación parada
const ESV = { a: 1008 / 2184, y: 263.2 / 2340 };
const med = (m, k) => { const o = enK(k, m); let a = 9, b = -9; for (const c of [1, 2, 3, 4]) for (const [x, y] of [[-10, -5], [10, -5], [10, 5], [-10, 5]]) { const q = pone(o, PO[c][0] + x, PO[c][1] + y)[0]; a = Math.min(a, q); b = Math.max(b, q); } return (a + b) / 2; };
function ubica() {
  const a = G.w / G.h; let w, h, x, y;
  if (fmt == 'v') { // en pantallas muy finitas la filmación se recorta a los costados; al llegar se aleja hasta que entran las cuatro canchas
    const T = H + Y, w0 = Math.max(W, T * ESV.a), h0 = w0 / a, y9 = Math.max(H * .42 - h0 * .44, H - h0) - H * .075, y0 = Math.max(y9, T - h0), h1 = W / a, y1 = Math.max(H * .345 - h1 * .44, H - 250 - h1, Math.min((W < 900 ? 90 : 88) - h1 * .267, H - 288 - h1 * .53)), z = suave(V.z); w = mez(w0, W, z); h = w / a; x = (W - w) / 2; y = w0 > W + 6 ? mez(y0, y1, z) : mez(y0, Math.max(y9, y1), z); }
  else { w = Math.max(W, H * a); h = w / a; y = (H - h) * (H < 520 ? 1 : .72); x = w > W + 1 ? tope(W / 2 - med(V.dia >= .5 ? 'd' : 'n', V.k) * w, W - w, 0) : (W - w) / 2; }
  R = { x: Math.round(x * E) / E, y: Math.round(y * E) / E, w, h };
}
function encuadra() { // la filmación: arranca con el nombre en su lugar y termina justo donde empieza el giro
  const q = suave(tope((V.u - 88) / 58)); let w, h, x, y;
  if (fmt == 'v') { w = R.w; h = w / ESV.a; x = R.x; y = mez(tope(H * .42 - h * .42, H + Y - h, 0), R.y - ESV.y * h, q); }
  else { w = R.w; h = R.h; y = mez((H - h) / 2, R.y, q); x = mez((W - w) / 2, R.x, q); }
  for (const e of [vi, vr, po]) { e.style.width = w + 'px'; e.style.height = h + 'px'; e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; }
}
// iPhone: la barra de Safari es de vidrio y deja ver lo que sigue abajo. La escena llega hasta el borde del telefono; los botones quedan arriba de la barra
const IOS = window.CSS && CSS.supports('-webkit-touch-callout', 'none'), debajo = (w, h) => (IOS || window.__ios) && h > w && w < 600 && ($('sv') || 0).offsetHeight > 0 ? (s => Math.round(tope(s - ([852, 874, 912, 932, 956].includes(s) ? 57 : 44) - h, 0, 190)))(Math.max(screen.width, screen.height)) : 0;
function mide(ya) {
  const w = fij.clientWidth, h = fij.clientHeight - Y, y = debajo(w, h); if (y != Y) { Y = y; fij.style.setProperty('--bj', Y + 'px'); ya = ya || 0; W = 0; }
  const f = w > h * 1.08 ? 'h' : 'v'; if (!ya && w == W && h == H) return;
  const cam = f != fmt || ya; fmt = f; G = CAM[f]; W = w; H = h; E = Math.min(devicePixelRatio || 1, f == 'v' && w < 700 ? 2.5 : 2); Giro.tam(Math.round(W * E), Math.round((H + Y) * E)); ubica(); encuadra(); $('pin').style.setProperty('--t', (f == 'v' ? 18 : 34) + 'px');
  if (cam) { cajon(); po.src = `v/ini_${f}.webp`; if (fase == 'vuela') llega(); filma(); } dibuja();
}

/* ---------- carga ---------- */
let cual = '', peli = null, falta = 1; // la filmación se baja entera antes de arrancar: así no se corta por la conexión
// qué video conviene. Formato: el que este equipo lee mejor (a: AV1, h: HEVC para iPhone, x: H.264 para todos). Tamaño: según la velocidad real de la conexión
const SAF = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg/.test(navigator.userAgent), CO = navigator.connection || {};
const COD = { a: 'video/mp4; codecs="av01.0.13M.08"', h: 'video/mp4; codecs="hvc1.1.6.L153.B0"', x: 'video/mp4; codecs="avc1.64002A"' };
let tip = '', leeA = false, veloz = 0, poca = CO.saveData || /2g|3g/.test(CO.effectiveType || '');
async function formato() {
  if (tip) return; const [w, h] = fmt == 'v' ? [1008, 2184] : [1920, 1080], movil = matchMedia('(pointer:coarse)').matches, pide = (location.hash.match(/f=([ahx])/) || [])[1];
  const sabe = async c => { try { const r = await Promise.race([navigator.mediaCapabilities.decodingInfo({ type: 'file', video: { contentType: COD[c], width: w, height: h, bitrate: 5e6, framerate: 60 } }), new Promise(s => setTimeout(s, 500, null))]); return r && r.supported ? r : null; } catch (e) { return document.createElement('video').canPlayType(COD[c]) ? { smooth: true } : null; } };
  if (SAF) { tip = pide || (await sabe('h') ? 'h' : 'x'); return; }
  const a = await sabe('a'); leeA = !!a && pide != 'x'; tip = pide || (a && a.smooth && (a.powerEfficient || (!movil && (navigator.hardwareConcurrency || 4) >= 6)) ? 'a' : 'x');
}
const cual_ = (p = poca) => p ? tip == 'h' ? 'hl' : leeA ? 'al' : 'xl' : tip, arch = (q, n) => `v/${q}_${n}.${cual_()}.mp4`; // la l es de liviana
async function trae(n, sigo) { const r = await fetch(n); if (!r.ok) throw n; const b = await r.blob(); return sigo() ? new Blob([b], { type: 'video/mp4' }) : null; }
// baja la filmación de ida y avisa apenas se puede arrancar sin que se corte: no hace falta que haya llegado entera
async function bajaPeli(n, sigo, ya) {
  for (;;) {
    const u = arch('entra', n), r = await fetch(u, { priority: 'high' }); if (!r.ok) throw u;
    const T = +r.headers.get('content-length') || PESO[u] || 5e6, L = [], q = r.body.getReader(); let a = 0, t0 = 0, t1 = 0, a1 = 0, visto = 0, fl = null, otra = 0;
    for (;;) {
      const { done, value } = await q.read(); if (!sigo()) { q.cancel(); return; } if (done) break;
      const t = performance.now(); t0 = t0 || t; L.push(value); a += value.length; if (fl) fl.mete(value);
      if (!t1 && t - t0 > 180) { t1 = t; a1 = a; } // los primeros instantes no cuentan: la conexión recién toma velocidad
      if (t1 && t - t1 > 200) veloz = (a - a1) / (t - t1) * 1000;
      if (veloz && !visto) { visto = 1; if (!poca && cual_(true) != cual_() && T / veloz > (SAF ? 5 : 6) && (T - a) / veloz > 2) { poca = true; otra = 1; q.cancel(); break; } fl = await Rollo.flujo(COD[cual_()[0]]); if (fl) for (const c of L) fl.mete(c); }
      const resta = veloz ? (T - a) / veloz * 1.25 + .3 : 99, hace = fl ? Math.max(T * .08, T - veloz * (DUR - .6) / 1.25) : T;
      if (fl && !fl.roto() && fl.listo() && !peli && Rollo.hasta() > .7 && resta < DUR - .3) ya(); else { falta = 1 - Math.min(.99, a / hace); espera(); }
    }
    if (otra) continue; if (!veloz) veloz = a / Math.max(.05, (performance.now() - t0) / 1000);
    if (fl && !fl.roto()) { fl.fin(); for (let i = 0; i < 40 && !fl.listo(); i++) await new Promise(s => setTimeout(s, 50)); }
    Rollo.medio = 0; if (fl && !fl.roto() && fl.listo()) { peli || ya(); return; }
    try { if (peli) return; await Rollo.carga('ida', new Blob(L, { type: 'video/mp4' })); if (sigo()) ya(); return; } catch (e) { if (tip == 'x') throw e; tip = 'x'; leeA = false; } // este equipo no pudo con ese formato: va el de siempre
  }
}
const quieta = async () => { while (fase == 'vuela' || V.vl || arr) await new Promise(r => setTimeout(r, 150)); };
async function filma() {
  if (fase == 'ini') { V.ns = !quiereDia; B.classList.toggle('dia', quiereDia); }
  const n = fmt + (quiereDia ? 'd' : 'n'), sigo = () => n == cual; if (sigo()) return cargaLuz(); cual = n; peli = null; falta = 1; Rollo.carga('vta', null);
  try { await formato(); await bajaPeli(n, sigo, () => { peli = 1; falta = 0; if (fase == 'ini') Rollo.apresta(0); window.Mide && Mide.anota('peliculaLista', Mide.desde()); espera(); }); if (!sigo()) return; }
  catch (e) { if (sigo()) { falta = 0; peli = 'no'; espera(); } }
  await cargaLuz(); const flo = () => Giro.flojo && Giro[n] && Giro[n].mejora && sigo();
  if (flo()) await Giro[n].mejora(12, 3, quieta).catch(() => 0); // después de las fotos, la misma filmación al revés, para poder volver al logo
  if (!fina) for (let i = 0; i < 25 && fase == 'ini' && sigo(); i++) await new Promise(r => setTimeout(r, 200)); // en el celu, no gastar datos si la persona no va a entrar
  try { const b = sigo() && peli == 1 && await trae(arch('sale', n), sigo); await quieta(); if (b && sigo()) { await Rollo.carga('vta', b); if (fase == 'adentro' && !vuelta) { B.classList.remove('rueda'); Rollo.apresta(DUR); } window.Mide && Mide.anota('vueltaLista', Mide.desde()); } } catch (e) { }
  if (flo()) Giro[n].mejora(12, 0, quieta).catch(() => 0);
}
let quiso = 0; function espera() { if (quiso && peli) { quiso = 0; ent.textContent = 'Entrar a las canchas'; return arranca(VEL); } if (quiso) ent.textContent = `Cargando ${Math.round((1 - falta) * 100)}%`; }
// las fotos del giro: primero las de la luz que hace falta; la otra se baja solo si se elige un turno de esa luz
function cargaLuz() { cifras(); Giro.flojo = !window.SINLIV && veloz > 0 && veloz < 1.4e6; const f = fmt, m = quiereDia ? 'd' : 'n'; return Giro.sirve ? Giro.carga(f, m, dibuja, fase == 'adentro' ? (V.k - Giro.CERO) / Giro.PASO : 9.4).then(() => { calienta(f + m); dibuja(); const z = Giro[f + m]; if (fase == 'adentro' && z && z.mejora && cual != f + m) z.mejora((V.k - Giro.CERO) / Giro.PASO, 0, quieta).catch(() => 0); }, () => 0) : null; }
// el primer dibujo en 3D es el más lento: se hace de antemano, sin que se vea, así al llegar ya está en marcha
let tibio = ''; function calienta(q) { if (Giro.simple || tibio == q || fase != 'ini') return; tibio = q; letras(); const k = V.k, d = V.dia, L = [P0, 6.7, P1].map(kC).concat(56, 66, PASEO[fmt]); let i = 0; const e = () => { if (fase != 'ini') return; V.dia = q[1] == 'd' ? 1 : 0; V.k = L[i++]; const ul = i > L.length - 2, ar = Giro.arr[2]; if (ul) { est.forEach(e => { e[3] = 1; e[0] = 1; }); Giro.arr[2] = 1; } pinta1(); if (ul) { est.forEach(e => e.fill(0)); Giro.arr[2] = ar; } V.k = k; V.dia = d; if (i < L.length) requestAnimationFrame(e); }; requestAnimationFrame(e); }
// con la cámara quieta se va dejando a mano la otra luz: en compu, entera; en el celu, solo las fotos de donde está la cámara
let otr = ''; function otraLuz() { const m = quiereDia ? 'n' : 'd', q = fmt + m, i = (V.k - Giro.CERO) / Giro.PASO; if (Giro.simple || !Giro.sirve || otr == q || Giro.flojo || poca) return; otr = q;
  if (fmt == 'h' && (navigator.deviceMemory || 8) >= 8) return void Giro.carga(fmt, m, null, i).catch(() => 0);
  const L = [`g/${q}_f.webp`]; if (fmt == 'v') L.push(`g/${q}_b.webp`); for (const j of [Math.floor(i), Math.ceil(i)]) { const p = String(tope(j, 0, CLA[fmt][m].n - 1)).padStart(2, '0'); L.push(`g/${q}_${p}.webp`, `g/${q}_${p}o.webp`); } (async () => { for (const u of L) try { await (await fetch(u, { priority: 'low' })).blob(); } catch (e) { } })(); }
const planea = () => { if (fase == 'ini') filma(); else cargaLuz(); };
Giro.perdio = () => location.reload();

/* ---------- la entrada ---------- */
const DUR = Rollo.DUR, VEL = 1, tabla = (L, t) => { const x = tope(t * 60, 0, CLA.cua - 1) / CLA.paso, i = Math.min(L.length - 2, Math.floor(x)); return mez(L[i], L[i + 1], x - i); }, uDe = t => tabla(CLA.u, t), kDe = t => tabla(CLA.k, t - .5 / 60), kC = c => tabla(CLA.k, c);
// el cruce: entre P0 y P1 la filmación y el 3D muestran lo mismo. El 3D aparece de a poco encima, según por dónde va, para los dos lados
const P0 = 6.47, P1 = 6.93, VK = CLA.rit * 60; let des = 0, alf = 0, tS = 0;
let yendo = 0, tFue = -1e4, solo = 0, ges = null, vuelta = 0, tq = 0, bloW = 0, uW = 0; // solo: va sin el dedo. ges: el gesto en curso. vuelta: está dejando las canchas para subir
function pasa(f) { if (f == fase) return; fase = f; B.classList.toggle('vuela', f == 'vuela'); B.classList.toggle('adentro', f == 'adentro'); B.classList.toggle('listo', f == 'adentro'); if (f != 'adentro') { suelto(0); B.classList.remove('posa'); } }
const suelto = si => { for (const e of [B, document.documentElement]) e.classList.toggle('ini', !si); };
// un solo movimiento de cámara, de un punto con su velocidad a otro con la suya, sin frenar en el medio
const vuelo = (t, k1, v0, v1, T, z1, fin) => { V.meta = null; V.w = 0; V.vl = { t0: t, k0: V.k, k1, a: v0 * T, b: v1 * T, T, z0: V.z, z1, fin }; };
// ya casi quieta la cámara: recién ahí aparecen los colores, los números y el panel
function muestra(n) { if (V.ui < n) V.ui = n; if (n < 2) return; for (const e of document.querySelectorAll('img[data-src]')) { e.src = e.dataset.src; e.removeAttribute('data-src'); } if (!B.classList.contains('posa')) return; suelto(1); B.classList.remove('posa');
  if (!V.vio && fase == 'adentro' && !vuelta) { V.vio = 1; aviso(matchMedia('(pointer:fine)').matches ? 'Arrastrá para girar' : 'Deslizá de costado para girar'); setTimeout(() => fase == 'adentro' && $('pis').classList.remove('ve'), 5200); } }
function entra(directo) { if (fase != 'ini') return; if (directo && quieto) return llega(); if (!peli) { quiso = 1; return espera(); } arranca(VEL); }
function arranca(v) { // v: velocidad si va sola; 0 si la lleva el dedo
  if (fase != 'ini') return; if (peli == 'no') return llega(); solo = v; Rollo.meta = v ? DUR : 0; pasa('vuela'); requestAnimationFrame(() => requestAnimationFrame(() => fase == 'vuela' && B.classList.add('rueda'))); requestAnimationFrame(sigue);
}
// el final de la filmación y las fotos del giro muestran lo mismo en el mismo momento: se pasa de una a la otra en movimiento, sin frenar
const luzF = () => cual[1] == 'd' ? 1 : 0;
function junta(p, t, dt) {
  if (!Giro.simple) {
    const c = Rollo.visto(t), k = Math.max(kC(c) + des, 20), a = suave(tope((c - P0) / (P1 - P0))), ok = a > 0 && Giro.sirve && Giro.puede(cual, k); des *= Math.exp(-dt / .09); V.k = k;
    alf = !ok ? 0 : a > alf ? Math.min(a, alf + dt / .16) : a; if (ok && Giro.libre()) { V.dia = luzF(); pinta1(); } Giro.c.style.opacity = Math.min(alf, .992).toFixed(3); return alf >= 1;
  }
  const ok = p > DUR - (Giro.simple ? .04 : .48) && Giro.sirve && Giro.puede(cual, V.k); if (ok && Giro.libre()) { V.dia = luzF(); pinta1(); } B.classList.toggle('hay', ok && p > DUR - .02); return false; }
function sigue(t) {
  if (fase != 'vuela' || yendo) return; const p = Rollo.paso(t, solo, ges && ges.on), m = Rollo.meta, dt = tope((t - tS) / 1000, 0, .05); tS = t; V.u = uDe(p); V.k = kDe(p); const ya = junta(p, t, dt); if (fmt == 'v' || R.w > W + 1) { if (R.w > W + 1) ubica(); encuadra(); }
  if (ya && m > DUR - .05) return llega(t); if (m > DUR - .05 && p > DUR - .06) return llega(); if (m < .03 && p < .035 && !(ges && ges.on)) return inicio();
  if (solo || Math.abs(m - p) > .03 || (ges && ges.on)) { tq = t; B.classList.remove('para'); } else if (t - tq > 900 && !B.classList.contains('para')) { B.classList.add('para'); aviso('Seguí deslizando, o tocá y te llevo', H * .84); }
  requestAnimationFrame(sigue);
}
function inicio() { // de vuelta en el logo
  Rollo.apresta(0); des = alf = 0; Giro.c.style.opacity = ''; for (const e of est) e.fill(0); V.k = kDe(0); V.u = 0; encuadra(); solo = 0; B.classList.remove('rueda', 'para', 'hay', 'gira'); $('pis').classList.remove('ve'); pasa('ini'); filma();
}
function llega(cr) { // cr: viene del cruce, ya se ve el 3D y la cámara sigue con la velocidad que traía. Si no, espera las fotos en el último cuadro
  if (yendo) return; yendo = 1; Rollo.meta = DUR;
  const tasa = cr ? Rollo.real() : 0; window.Mide && Mide.anota('pelicula', Rollo.calidad()); Rollo.frena(); B.classList.remove('para'); solo = 0; bloW = performance.now() - uW < 400;
  const ti = performance.now(), mp = cual[1], m = Giro.puede && Giro.puede(fmt + mp, INI) ? mp : quiereDia ? 'd' : 'n', ra = tope(tasa, 0, 2); for (const e of est) e.fill(0);
  V.u = 190; V.z = 0; if (!cr) V.k = quieto ? PASEO[fmt] : INI; V.meta = V.vl = null; V.vel = 0; V.ui = 0; V.dia = m == 'd' ? 1 : 0; ubica(); encuadra();
  let lento = 0; const va = () => {
    yendo = 0; clearTimeout(lento); if (B.classList.contains('para')) { B.classList.remove('para'); $('pis').classList.remove('ve'); } window.Mide && Mide.anota('esperaFotos', Math.round(performance.now() - ti)); pinta1(); Giro.c.style.opacity = ''; B.classList.add('hay', 'posa'); pasa('adentro'); let T = 0;
    if (!quieto && !V.fijo && PASEO[fmt] != V.k) { const D = PASEO[fmt] - V.k, v0 = cr ? Math.max(0, ra) * VK : 0; T = tope(2.1 * D / Math.max(v0, 1), 1.1, 2.5); vuelo(cr || performance.now(), PASEO[fmt], v0, 0, T, 1, () => muestra(2)); } else muestra(2);
    dibuja(); setTimeout(() => { if (fase == 'adentro' && !vuelta && !V.vl) { B.classList.remove('rueda'); peli == 1 && Rollo.apresta(DUR); otraLuz(); } }, T * 1000 + 500);
  };
  if (!Giro.sirve || Giro.puede(fmt + m, V.k)) return va(); let n = 0; cargaLuz(); lento = setTimeout(() => { if (yendo) { B.classList.add('para'); aviso('Cargando las canchas', H * .84); } }, 500); const e = () => Giro.puede(fmt + m, V.k) || ++n > 600 ? va(1) : setTimeout(e, 50); e();
}
// dejar las canchas: la cámara vuelve al punto donde terminó la entrada y desde ahí se recorre al revés
function sube(v) {
  if (fase != 'adentro' || V.lim || vuelta) return; if (quieto || peli != 1 || cual[0] != fmt) { Rollo.frena(); return inicio(); }
  vuelta = 1; solo = v; arr = null; V.pas = null; esc.classList.remove('ag'); if (C) { C = null; enfoca(0); pinta(); } $('pis').classList.remove('ve'); B.classList.add('gira', 'rueda'); B.classList.remove('posa'); cajon(); Rollo.apresta(DUR); if (v) Rollo.meta = 0;
  // la cámara toma velocidad y, sin parar, la filmación al revés sigue con esa misma velocidad
  const D = V.k - INI, r = v || 1.25, sig = D > 4 && !Giro.simple, T = Math.max(sig ? tope(1.5 * D / (r * VK), .45, 1.1) : tope(Math.abs(D) / 30, .06, 1.2), V.dia != luzF() ? .95 : 0);
  const pasa_ = () => { if (!vuelta) return; vuelta = 0; V.vl = null; V.z = 0; const n = performance.now(); des = Giro.simple ? 0 : tope(V.k - kC(Rollo.visto(n)), -9, 9); alf = 1; ubica(); encuadra(); B.classList.add('rueda'); Rollo.impulso = r; tS = n; pasa('vuela'); B.classList.remove('gira', 'hay'); requestAnimationFrame(sigue); };
  if (!Giro.simple) Giro.c.style.opacity = .992; // no se nota, y obliga a tener listo el video que está abajo
  vuelo(performance.now(), INI, V.vel, sig ? -r * VK : 0, T, 0, pasa_); V.vl.antes = sig ? .07 : 0; dibuja();
}
addEventListener('scroll', () => { if (scrollY > 1) tFue = performance.now(); }, { passive: true }); // recién llegó arriba: ese impulso no cuenta
const PASADA = 2.8, arriba = () => scrollY <= 1 && !dl.open; // cuántos segundos de filmación recorre un dedo de punta a punta de la pantalla
const manda = () => { if (solo) { solo = 0; Rollo.meta = Rollo.pos(); } }; // el que toca le saca el mando al botón
esc.addEventListener('click', () => { Rollo.destraba(); if (fase == 'ini') entra(); else if (fase == 'vuela' && B.classList.contains('para')) { solo = VEL; Rollo.meta = DUR; $('pis').classList.remove('ve'); } });
const fina = matchMedia('(pointer:fine)').matches; if (fina) document.querySelector('#ini span').textContent = 'Bajá con la rueda para entrar';
ent.onclick = e => { e.stopPropagation(); entra(); }; $('alto').onclick = () => { if (scrollY > 1) return aCanchas(); sube(1.8); };
addEventListener('wheel', e => {
  if (e.ctrlKey || dl.open) return; const t = performance.now(), hueco = t - uW, d = e.deltaY * (e.deltaMode == 1 ? 33 : e.deltaMode == 2 ? H : 1); uW = t;
  if (fase == 'adentro' && !vuelta) { if (bloW && hueco < 180) return e.preventDefault(); bloW = 0; if (V.lim || d >= 0 || scrollY > 1) return; e.preventDefault(); if (hueco < 180 || t - tFue < 700) return; sube(0); if (fase == 'ini') return; }
  else e.preventDefault(); if (fase == 'ini') { if (d <= 0) return; if (quieto || peli != 1) return entra(1); arranca(0); } manda(); Rollo.mueve(d * .0042, 2.4);
}, { passive: false });
addEventListener('touchstart', e => { const p = e.touches[0]; ges = e.touches.length > 1 ? null : { x0: p.clientX, y0: p.clientY, y: p.clientY, t: e.timeStamp, v: 0, de: fase, top: arriba(), on: 0 }; }, { passive: true });
addEventListener('touchmove', e => {
  const g = ges, frena = () => e.cancelable && e.preventDefault(); if (!g || dl.open) { if (fase != 'adentro') frena(); return; } const p = e.touches[0], y = p.clientY, dy = y - g.y0;
  if (!g.on) {
    if (fase == 'adentro') { if (g.de != 'adentro') return frena(); if (!g.top || V.lim || (arr && arr.m) || dy <= 0 || dy < Math.abs(p.clientX - g.x0) * 1.2) return; frena(); if (dy < 12) return; sube(0); if (fase == 'ini') { ges = null; return; } }
    else { frena(); if (Math.abs(dy) < 6) return; if (fase == 'ini') { if (dy > 0) return; if (quieto || peli != 1) { ges = null; return entra(1); } arranca(0); } manda(); }
    g.on = 1; g.y = y; g.t = e.timeStamp; return;
  }
  frena(); if (fase == 'adentro' && !vuelta) return; const d = (g.y - y) / H * PASADA, dt = Math.max(1, e.timeStamp - g.t); g.v = g.v * .55 + d / dt * 1000 * .45; g.y = y; g.t = e.timeStamp; Rollo.mueve(d, 1.5);
}, { passive: false });
const fines = e => { const g = ges; ges = null; Rollo.destraba(); if (g && g.on && (fase == 'vuela' || vuelta)) Rollo.suelta(e.timeStamp - g.t > 90 ? 0 : tope(g.v * .3, -1.5, 1.5)); };
addEventListener('touchend', fines); addEventListener('touchcancel', fines);
addEventListener('keydown', e => { if (e.target != B || dl.open) return; const ba = ['ArrowDown', 'PageDown', ' '].includes(e.key), su = ['ArrowUp', 'PageUp', 'Home'].includes(e.key); if (!ba && !su) return; if (fase == 'ini') { if (ba) { e.preventDefault(); entra(); } } else if (fase == 'vuela') { e.preventDefault(); manda(); Rollo.mueve(ba ? .6 : -.6, 2.4); } else if (su && arriba()) { e.preventDefault(); sube(1.8); } });
addEventListener('keydown', e => { if (fase == 'adentro' && e.target == B && !dl.open && (e.key == 'ArrowLeft' || e.key == 'ArrowRight')) { e.preventDefault(); gira(e.key == 'ArrowRight' ? 1 : -1); } });
const aCanchas = () => scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' });
const aviso = (t, y) => { const p = $('pis'), e = AB ? $('caj') : $('bar'); p.textContent = t; p.style.top = (y || e.getBoundingClientRect().top - fij.getBoundingClientRect().top - 48) + 'px'; p.classList.add('ve'); };

/* ---------- dibujo ---------- */
// las letras del piso se leen siempre derechas: al dar la vuelta se borran un instante y se pintan para el otro lado
function orienta(dt) {
  if (!Giro.arr) return false; const a = pone(P, 8, 0), k = Giro.inv(P), b = pone(k, a[0], a[1] - .03), d = [b[0] - 8, b[1]], h = Math.hypot(...d) || 1, A = Giro.arr, x = d[0] / h, y = d[1] / h, q = Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)];
  const bien = A[0] * x + A[1] * y > .6 || (q[0] == A[0] && q[1] == A[1]); if (bien) { if (A[2] >= 1) return false; A[2] = quieto ? 1 : Math.min(1, A[2] + dt / .22); } else { A[2] = quieto ? 0 : Math.max(0, A[2] - dt / .14); if (A[2] <= 0) { A[0] = q[0]; A[1] = q[1]; } } return true;
}
const px = (m, x, y) => { const [u, v] = pone(m, x, y); return [R.x + u * R.w, R.y + v * R.h]; };
function pinta1() {
  ubica(); const m = V.dia >= 1 ? 'd' : V.dia <= 0 ? 'n' : '', de = k => { const c = fmt + k, x = tope(V.k, Giro.CERO, Giro.CERO + Giro.PASO * FI(k)); return Giro.puede(c, x) ? [c, x, enK(x, k)] : null; };
  if (Giro.sirve) { const a = m != 'n' ? de('d') : null, b = m != 'd' ? de('n') : null; if (!a && !b) return; if (a) { P = a[2]; Giro.pinta(a[0], a[1], a[2], R, E, 1, est); } if (b) { P = b[2]; Giro.pinta(b[0], b[1], b[2], R, E, a ? suave(1 - V.dia) : 1, est); } }
  else P = enK(V.k, m || 'n');
  const al = 0; for (const c of [1, 2, 3, 4]) { const b = $('p' + c); if (!b) continue; const [u, v] = px(P, ...PO[c]); b.style.transform = `translate3d(${u.toFixed(1)}px,${(v - al).toFixed(1)}px,0) translate(-50%,-100%)`; }
}
let ant = 0; function dibuja() { sucio = true; if (!corre_ && fase == 'adentro') { corre_ = true; ant = performance.now(); requestAnimationFrame(paso); } }
const hacia = (a, b, q) => Math.abs(b - a) <= q ? b : a + Math.sign(b - a) * q;
function paso(t) {
  if (fase != 'adentro') { corre_ = false; return; }
  const dr = t - ant, dt = Math.min(.1, dr / 1000); ant = t; let otra = false; if (window.Mide && (arr && arr.m || V.vel || V.pas)) Mide.giro(dr);
  if (V.pas) { V.k = Giro.CERO + (V.pas.u - Giro.CERO) / 2 * (1 - Math.cos((t - V.pas.t) / 1000 * V.pas.w + V.pas.f)); otra = sucio = true; }
  else if (arr && arr.m) { if (arr.o != null && arr.o != V.k) { V.k += (arr.o - V.k) * (1 - Math.exp(-dt * 24)); if (Math.abs(arr.o - V.k) < .004) V.k = arr.o; else otra = true; sucio = true; } }
  else if (V.vl) {
    const q = V.vl, x = tope((t - q.t0) / 1000 / q.T), D = q.k1 - q.k0, k0 = V.k, y = x * x * x; V.k = q.k0 + q.a * x + y * ((10 * D - 6 * q.a - 4 * q.b) + x * ((-15 * D + 8 * q.a + 7 * q.b) + x * (6 * D - 3 * q.a - 3 * q.b)));
    if (dr > 1) V.vel = (V.k - k0) / dr * 1000; V.z = q.z0 + (q.z1 - q.z0) * suave(x); if (!vuelta) { if (x > .3) muestra(1); if (x > .46) muestra(2); } otra = sucio = true;
    if (x >= 1 || (q.antes && (1 - x) * q.T <= q.antes)) { if (x >= 1) { V.vel = 0; V.vl = null; } q.fin(); if (fase != 'adentro') { corre_ = false; return; } }
  }
  else if (V.meta != null) { const w = V.w || 5.2, x = V.k - V.meta, c = V.vel + w * x, e = Math.exp(-w * dt); V.k = tope(V.meta + (x + c * dt) * e, Giro.CERO, Math.max(ultimo(), V.meta)); V.vel = (V.vel - w * c * dt) * e; if (Math.abs(V.k - V.meta) < .012 && Math.abs(V.vel) < .3) { V.k = V.meta; V.meta = null; V.vel = 0; V.w = 0; } otra = sucio = true; }
  else if (V.k > ultimo()) { V.meta = parada(ultimo()); otra = sucio = true; }
  if (!V.vl) { if (V.ui < 2 && !vuelta) muestra(2); const z = vuelta || (V.lim && fmt == 'v') ? 0 : 1; if (V.z != z) { V.z = quieto ? z : hacia(V.z, z, dt / 1.9); otra = sucio = true; } }
  const di = vuelta ? luzF() : quiereDia ? 1 : 0; if (V.dia != di) { if (!Giro.sirve || Giro.puede(fmt + (di ? 'd' : 'n'), tope(V.k, Giro.CERO, ultimo()))) { V.dia = quieto ? di : hacia(V.dia, di, dt / .9); sucio = otra = true; } }
  if ((V.dia < .5) != V.ns) { V.ns = V.dia < .5; B.classList.toggle('dia', !V.ns); }
  // lo pintado sobre el césped cambia de a poco: la cancha ocupada se tiñe de punta a punta
  [1, 2, 3, 4].forEach((c, i) => { const nd = V.lim || vuelta || V.ui < 1, q = [nd || ONM[i] ? 0 : 1, nd ? 0 : CEM[i] ? 1 : 0, V.sel == c ? 1 : !V.lim && (V.hov == c || INV[i]) ? .42 : 0, nd ? 0 : 1]; q.forEach((v, j) => { if (est[i][j] != v) { est[i][j] = quieto ? v : hacia(est[i][j], v, dt / (V.vl && !vuelta ? .8 : j ? .22 : .55)); otra = sucio = true; } }); });
  { const a = V.meta != null ? V.meta : V.k; $('gi').disabled = a <= Giro.CERO + .5; $('gd').disabled = a >= ultimo() - .5; }
  if (sucio && Giro.libre && !Giro.libre()) otra = true; else if (sucio) { sucio = false; pinta1(); if (orienta(dt)) sucio = otra = true; }
  if (otra || sucio) requestAnimationFrame(paso); else corre_ = false;
}

/* ---------- girar y tocar ---------- */
let vuelve = 0;
esc.addEventListener('pointerdown', e => { if (fase != 'adentro' || vuelta || e.target.closest('.pin') || arr) return; arr = { x0: e.clientX, k: V.k, v: 0, t: e.timeStamp, id: e.pointerId }; });
addEventListener('pointermove', e => { if (!arr || e.pointerId != arr.id || V.lim || vuelta) return; const dx = e.clientX - arr.x0; if (Math.abs(dx) > 6 && !arr.m) { arr.m = 1; arr.x0 = e.clientX; arr.k = arr.o = V.k; V.meta = V.vl = null; V.vel = 0; V.w = 0; esc.classList.add('ag'); B.classList.add('gira'); clearTimeout(vuelve); cajon(); $('pis').classList.remove('ve'); } if (!arr.m) return; const k = tope(arr.k - (e.clientX - arr.x0) * 72 / Math.min(W, 900), Giro.CERO, ultimo()), d = Math.max(1, e.timeStamp - arr.t); arr.v = arr.v * .6 + (k - arr.o) / d * 1000 * .4; arr.o = k; arr.t = e.timeStamp; dibuja(); });
const suelta = e => { if (!arr || e.pointerId != arr.id) return; const a = arr; arr = null; esc.classList.remove('ag'); vuelve = setTimeout(() => B.classList.remove('gira'), 350); if (V.lim) return limpio(0); if (a.m) { const v = e.type == 'pointercancel' || e.timeStamp - a.t > 90 ? 0 : tope(a.v, -90, 90); V.vel = v; V.meta = parada(a.o + v * .38); window.Mide && Mide.anota(); return dibuja(); } dibuja(); if (e.type == 'pointercancel') return; cajon(); const q = esc.getBoundingClientRect(), c = donde(e.clientX - q.left, e.clientY - q.top); if (c) elige(c); };
addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
// flechas para la compu: cada toque da un paso de vuelta
function gira(n) { if (fase != 'adentro' || vuelta || V.lim) return; const b = V.meta != null ? V.meta : V.k; V.vl = null; V.w = 3.2; V.meta = parada(tope(b + n * 24, Giro.CERO, ultimo())); $('pis').classList.remove('ve'); window.Mide && Mide.anota('flechas', 1); dibuja(); }
$('gi').onclick = () => gira(-1); $('gd').onclick = () => gira(1);
esc.addEventListener('pointermove', e => { if (e.pointerType != 'mouse' || arr || fase != 'adentro' || V.lim) return; const q = esc.getBoundingClientRect(), c = donde(e.clientX - q.left, e.clientY - q.top), o = c && HO && elegibles(HO).includes(c) ? c : 0; if (o != V.hov) { V.hov = o; esc.style.cursor = o ? 'pointer' : ''; dibuja(); } });
esc.addEventListener('pointerleave', () => { if (V.hov) { V.hov = 0; esc.style.cursor = ''; dibuja(); } });
function donde(x, y) { if (!Giro.inv) return 0; const [gx, gy] = pone(Giro.inv(P), (x - R.x) / R.w, (y - R.y) / R.h); for (const c of [1, 2, 3, 4]) if (Math.abs(gx - PO[c][0]) < 10.6 && Math.abs(gy - PO[c][1]) < 5.8) return c; return 0; }
function enfoca(c) { V.sel = c || 0; dibuja(); }
// Solo canchas: la cámara va y viene sola, sin nada encima
function limpio(si) {
  muestra(2);   V.lim = si; B.classList.toggle('limpio', !!si); cajon(); if (C) { C = null; enfoca(0); pinta(); } const p = $('pis'); clearTimeout(V.tp);
  if (si) { const u = ultimo(), a = (u - Giro.CERO) / 2, k = tope(V.k, Giro.CERO, u); V.vel = 0; V.meta = V.vl = null; if (!quieto) V.pas = { u, t: performance.now(), w: Math.PI / (u / 10), f: Math.acos(tope(1 - (k - Giro.CERO) / a, -1, 1)) }; dibuja(); aCanchas(); aviso('Tocá para volver', H * .86); V.tp = setTimeout(() => p.classList.remove('ve'), 2600); }
  else { if (V.pas) V.vel = (V.pas.u - Giro.CERO) / 2 * V.pas.w * Math.sin((performance.now() - V.pas.t) / 1000 * V.pas.w + V.pas.f); V.pas = null; V.meta = parada(V.k + V.vel * .38); p.classList.remove('ve'); dibuja(); }
}

/* ---------- pantalla ---------- */
const prof = () => CLUB.profes[PR], elegibles = h => M == 'p' ? Club.partidos(F, h) : Club.libres(F, h), sirve = h => !Club.paso(F, h) && (M != 'c' || Club.profeLibre(prof(), F, h)) && elegibles(h).length > 0;
const mejor = () => CLUB.horas.find(h => h >= '20:00' && sirve(h)) || CLUB.horas.find(sirve) || null;
const TXT = { j: ['Elegí una cancha libre. Las bordó ya están ocupadas.', 'Tocá una cancha libre', 'Reservar'], c: ['Elegí profe y horario. La cancha está incluida en la clase.', 'Tocá una cancha libre', 'Reservar clase'], p: ['Partidos armados a los que les falta gente. Pagás solo tu parte.', 'Tocá un partido', 'Sumarme'] };
function corre(id) { const t = $(id), b = t.querySelector('[aria-pressed=true]'); if (b) t.scrollLeft = b.offsetLeft - t.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2; }
// un solo cajón a la vez: qué, profe, día u hora
// en el celu, en cambio, está todo a la vista: qué, día y hora, sin abrir nada
let AB = null; function cajon(q, foco) {
  const de = AB, todo = fmt == 'v'; AB = todo ? 'todo' : q || null; $('bar').classList.toggle('ab', !!AB); $('bar').classList.toggle('todo', todo); $('caj').hidden = !AB;
  for (const i of ['mod', 'pro', 'dia', 'hor']) { $(i).hidden = todo ? i == 'pro' && M != 'c' : i != AB; document.querySelector(`[data-a=${i}]`).setAttribute('aria-expanded', !todo && i == AB); }
  const ll = Club.E.ll[F]; $('baj').textContent = ll ? 'El club cerró este día por lluvia.' : { mod: TXT[M][0], pro: 'Profes de ejemplo. La cancha está incluida en la clase.' }[AB] || ''; $('baj').hidden = !$('baj').textContent;
  tiras(); if (AB && fmt == 'h') $('pis').classList.remove('ve'); if (foco && !todo) (AB ? $(AB).querySelector('[aria-pressed=true]') || $(AB).querySelector('button:not(:disabled)') : document.querySelector(`[data-a=${de}]`))?.focus({ preventScroll: true });
}
const tiras = () => { for (const i of ['pro', 'dia', 'hor']) if (AB && !$(i).hidden) corre(i); };
const INV = [0, 0, 0, 0], LET = [], letras = () => { if (Giro.letras && LET.length == 4 && Pintado.haz(LET)) Giro.letras(Pintado.c); };
let cif = 0; function cifras() { if (cif || !document.fonts) return; cif = 1; Promise.all([document.fonts.load('400 100px Montserrat', '1234'), document.fonts.load('500 100px Montserrat', 'Libre')]).then(() => { Pintado.borra(); letras(); dibuja(); }, () => 0); }
function pinta() {
  for (const m of 'jcp') $('m' + m).setAttribute('aria-pressed', M == m); $('c-pro').hidden = M != 'c'; $('v-mod').textContent = { j: 'Jugar libre', c: 'Clase', p: 'Partido' }[M]; $('v-pro').textContent = prof().n; { const d = dF(F); $('v-dia').textContent = (F == iso(new Date()) ? 'Hoy' : DC[d.getDay()][0].toUpperCase() + DC[d.getDay()].slice(1)) + ' ' + d.getDate() + '/' + (d.getMonth() + 1); } $('v-hor').textContent = HO || 'Sin lugar';
  $('pro').innerHTML = CLUB.profes.map((p, i) => `<button class="ch" data-p="${i}" aria-pressed="${i == PR}">${p.n}<small>${p.d}</small></button>`).join('');
  const hoy = iso(new Date()); $('dia').innerHTML = [...Array(14).keys()].map(i => { const s = masDias(hoy, i), d = dF(s); return `<button class="ch" data-f="${s}" aria-pressed="${s == F}">${d.getDate()}<small>${i ? DC[d.getDay()] : 'hoy'}</small></button>`; }).join('');
  $('hor').innerHTML = CLUB.horas.filter(h => M != 'c' || prof().h.includes(h)).map(h => { const pa = Club.paso(F, h), n = elegibles(h).length, tom = M == 'c' && !Club.profeLibre(prof(), F, h), ll = Club.E.ll[F], lleno = !pa && !tom && !n && M != 'p' && !ll, es = Club.E.es.includes(F + h); return `<button class="ch ${lleno ? 'lle' : ''}" ${lleno ? 'data-w' : 'data-h'}="${h}" aria-pressed="${h == HO}" ${pa || tom || ll || (!n && M == 'p') ? 'disabled' : ''}>${h}<small>${pa ? 'ya pasó' : ll ? 'lluvia' : tom ? 'tomado' : n ? n + (M == 'p' ? (n == 1 ? ' partido' : ' partidos') : n == 1 ? ' libre' : ' libres') : M == 'p' ? 'ninguno' : es ? 'te avisamos' : 'avisame'}</small></button>`; }).join('');
  if (AB == 'todo') $('pro').hidden = M != 'c'; tiras();
  if (C && (!HO || !elegibles(HO).includes(C))) { C = null; enfoca(0); }
  if (HO) { const q = !esNoche(F, HO); if (q != quiereDia) { quiereDia = q; planea(); } }
  if (!$('p1')) $('pin').innerHTML = [1, 2, 3, 4].map(c => `<button class="pin" id="p${c}" data-c="${c}"><i></i><span></span></button>`).join('');
  for (const c of [1, 2, 3, 4]) {
    const e = HO ? Club.estado(F, HO, c) : 'cerrada', pa = HO && Club.partido(F, HO, c), si = HO && elegibles(HO).includes(c), b = $('p' + c); let t = { libre: M == 'p' ? 'Sin partido' : 'Libre', ocupada: 'Ocupada', telefono: 'Ocupada', mia: 'Tu turno', cerrada: HO ? 'Cerrada por lluvia' : 'Sin turnos' }[e]; if (M == 'p' && si) t = pa.faltan == 1 ? 'Falta 1' : 'Faltan 2'; if (C == c) t = 'Elegida';
    b.className = 'pin' + (C == c ? ' sel' : e == 'mia' ? ' mio' : e == 'cerrada' ? ' ce oc' : M == 'p' && si ? ' ab' : e == 'libre' && si ? '' : M == 'p' ? ' ce oc' : ' oc'); b.querySelector('span').innerHTML = `<b>${c}</b><em>${t}</em>`; b.setAttribute('aria-label', `Cancha ${c}, ${t}`); b.setAttribute('aria-disabled', !si); b.setAttribute('aria-pressed', C == c); b.tabIndex = si ? 0 : -1; LET[c - 1] = { n: '' + c, t: e == 'mia' ? (Club.E.nom || '').trim().split(' ')[0].slice(0, 9) || 'Tuya' : M == 'p' && si ? t : '' }; INV[c - 1] = M == 'p' && si ? 1 : 0; Giro.mio && (Giro.mio[c - 1] = e == 'mia' || INV[c - 1] ? 1 : 0); ONM[c - 1] = e == 'libre' || e == 'cerrada' ? 1 : e == 'mia' ? 1 : 0; CEM[c - 1] = HO && Club.E.ll[F] ? 1 : 0;
  }
  letras(); dibuja();
  const q = HO ? `${largo(F)}, ${HO} a ${fin(HO)}` : '', pa = C && M == 'p' && Club.partido(F, HO, C);
  $('res').innerHTML = !HO || Club.E.ll[F] ? (Club.E.ll[F] ? 'Cerrado por lluvia.' : M == 'p' ? 'No hay partidos ese día.' : 'No quedan horarios ese día.') + '<br><span>Probá con otro día.</span>' : C ? `<b>Cancha ${C}, ${M == 'c' ? 'desde ' + pesos(CLUB.clase[4]) : pesos(M == 'p' ? CLUB.precio(HO) / 4 : CLUB.precio(HO))}</b><br><span>${q}${pa ? '. Nivel ' + pa.cat : ''}</span>` : (n => `<b>${n} ${M == 'p' ? (n == 1 ? 'partido con lugar' : 'partidos con lugar') : n == 1 ? 'cancha libre' : 'canchas libres'}</b><br><span>${M == 'p' ? 'Tocá la cancha para sumarte' : n == 1 ? 'Tocala para elegirla' : 'Tocá una. Las bordó están ocupadas'}</span>`)(elegibles(HO).length);
  $('seg').disabled = !C; $('seg').textContent = TXT[M][2]; misTurnos(); club();
}
function elige(c) { if (!HO || !elegibles(HO).includes(c)) return; C = C == c ? null : c; enfoca(C); pinta(); }
const cuando = d => DL[d.getDay()].toLowerCase() + ' ' + d.getDate() + '/' + (d.getMonth() + 1) + ' a las ' + f2(d.getHours()) + ':' + f2(d.getMinutes());
function misTurnos() {
  const L = [...Club.E.t].sort((a, b) => b.ok - a.ok || (a.f + a.h).localeCompare(b.f + b.h)), es_ = Club.E.es.filter(k => !Club.paso(k.slice(0, 10), k.slice(10)));
  $('lis').innerHTML = (L.length || es_.length ? '' : '<p class="no">Todavía no reservaste ninguno.</p>') + es_.map(k => { const f = k.slice(0, 10), h = k.slice(10), n = Club.libres(f, h).length; return `<div class="tu"><p><b>${largo(f)}, ${h}</b><br><span class="${n ? 'av' : 'no'}">${n ? 'Se liberó una cancha' : 'Completo. Te avisamos si se libera'}</span></p><div class="bs">${n ? `<button class="ln" data-irh="${k}">Reservarla</button>` : ''}<button class="ln" data-w2="${k}">Ya no me avises</button></div></div>`; }).join('') + L.map(t => { const ll = t.ok && Club.E.ll[t.f]; return `<div class="tu ${t.ok ? '' : 'x'}"><p><b>${largo(t.f)}, ${t.h}</b><br>Cancha ${t.c}${t.pr ? ', clase con ' + es(t.pr) : t.tipo == 'p' ? ', partido' : ''}. Código ${t.id}<br><span class="${ll ? 'av' : 'no'}">${ll ? 'El club cerró por lluvia. Cambialo de día o te devuelven todo.' : t.ok ? 'Pagaste ' + pesos(t.pg) + (t.pg < t.to ? ', quedan ' + pesos(t.to - t.pg) + ' en el club' : '') : t.dv ? 'Cancelado, con devolución de ' + pesos(t.dv) : 'Cancelado, sin devolución'}</span></p>${t.ok && !Club.paso(t.f, t.h) ? `<div class="bs"><a class="ln" href="${avisa(t)}" target="_blank" rel="noopener">Avisarle al grupo</a><button class="ln" data-x="${t.id}">Cancelar</button></div>` : ''}</div>`; }).join('');
}
const avisa = t => 'https://wa.me/?text=' + encodeURIComponent(`Jugamos el ${largo(t.f).toLowerCase()} a las ${t.h} en Lasaigues Unicenter, cancha ${t.c}. Código ${t.id}.`);
const agenda = t => { const a = momento(t.f, t.h), b = new Date(+a + CLUB.minutos * 6e4), z = d => d.toISOString().replace(/[-:]|\.\d+/g, ''); return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Pádel, cancha ' + t.c)}&dates=${z(a)}/${z(b)}&location=${encodeURIComponent('Lasaigues Padel Unicenter')}&details=${encodeURIComponent('Código ' + t.id)}`; };
function club() {
  let oc = 0, to = 0, pl = 0; const G = CLUB.horas.map(h => `<div class="th">${h}</div>` + [1, 2, 3, 4].map(c => { const e = Club.estado(F, h, c), pa = Club.paso(F, h); to++; if (e == 'ocupada' || e == 'mia' || e == 'telefono') { oc++; pl += CLUB.precio(h); } const t = { libre: 'Libre', ocupada: 'Señada', mia: es((Club.E.nom || 'Vos').split(' ')[0]), telefono: 'Teléfono', cerrada: 'Lluvia' }[e]; return `<button class="${{ libre: 'lb', ocupada: 'oc', mia: 'mi', telefono: 'te', cerrada: 'ce' }[e]} ${pa ? 'pa' : ''}" data-g="${h}|${c}" ${(e != 'libre' && e != 'telefono') || pa ? 'disabled' : ''} aria-label="${h}, cancha ${c}, ${t}">${t}</button>`; }).join('')).join('');
  $('gri').innerHTML = '<div class="th">Cancha</div>' + [1, 2, 3, 4].map(c => `<div class="th">${c}</div>`).join('') + G;
  $('cab').innerHTML = `<h3>${largo(F)}</h3><p><b>${Math.round(oc / to * 100)}%</b>ocupado</p><p><b>${oc} de ${to}</b>turnos vendidos</p><p><b>${pesos(pl)}</b>en el día, de ejemplo</p>`; $('llu').textContent = Club.E.ll[F] ? 'Volver a abrir' : 'Cerrar por lluvia';
}

/* ---------- ventanas ---------- */
const dl = $('dl'), ab = h => { dl.innerHTML = '<div class="in">' + h + '</div><button class="x0" data-z aria-label="Cerrar">✕</button>'; dl.open || dl.showModal(); dl.scrollTop = 0; const t = $('dh'); t.tabIndex = -1; t.focus({ preventScroll: true }); }, ce = () => dl.close(); let rel = 0; dl.addEventListener('close', () => clearInterval(rel));
function cuenta() { const n = X.tipo == 'c' ? X.van : 1, b = X.tipo == 'c' ? CLUB.clase[X.van] * n : X.tipo == 'p' ? CLUB.precio(X.h) / 4 : CLUB.precio(X.h); X.to = b + CLUB.extras.reduce((s, e) => s + (X.ex[e.id] || 0) * e.p, 0); if (X.tipo == 'p') X.q = 1; X.pg = X.to * X.q; const v = X.rep ? 4 : 1; for (const [i, q] of [['q5', .5], ['q1', 1], ['q2', .25]]) if ($(i)) $(i).textContent = pesos(X.to * q * v); for (const e of CLUB.extras) if ($('o' + e.id)) $('o' + e.id).textContent = X.ex[e.id] || 0; if ($('pag')) $('pag').textContent = 'Ir a pagar ' + pesos(X.pg * v); }
function ficha() {
  const s = Club.semanas(F, HO, C), malas = s.filter(x => !x.ok), li_ = Club.limite(F, HO), tarde = li_ < new Date(), pa = M == 'p' && Club.partido(F, HO, C);
  X = { tipo: M, f: F, h: HO, c: C, pr: M == 'c' ? prof().n : '', ex: {}, van: 1, q: M == 'p' ? 1 : .5, rep: 0, det: pa ? pa.cat : '' };
  ab(`<h2 id="dh">${M == 'c' ? 'Clase con ' + X.pr : M == 'p' ? 'Te sumás al partido' : `Cancha <b>${C}</b>`}</h2><p>${largo(F)}, ${HO} a ${fin(HO)}${M != 'j' ? ', cancha ' + C : ''}${pa ? '<br>Nivel ' + pa.cat + '. ' + (pa.faltan == 1 ? 'Falta 1 jugador.' : 'Faltan 2 jugadores.') : ''}</p>
<form id="fr" novalidate class="in" style="padding:0">${M == 'c' ? `<fieldset><legend>¿Cuántos van?</legend>${[1, 2, 3, 4].map(n => `<label class="op"><input type="radio" name="van" value="${n}" ${n == 1 ? 'checked' : ''}>${n == 1 ? 'Solo yo' : 'Somos ' + n}<b>${pesos(CLUB.clase[n])}${n > 1 ? ' c/u' : ''}</b></label>`).join('')}</fieldset>` : ''}
<label>Nombre<input type="text" id="nom" autocomplete="name" required value="${es(Club.E.nom)}"></label><label>WhatsApp<input type="tel" id="tel" autocomplete="tel" required placeholder="11 5555 5555" value="${es(Club.E.tel)}"></label>
${M == 'p' ? '' : `<fieldset><legend>¿Cuánto pagás ahora?</legend><label class="op"><input type="radio" name="q" value=".5" checked>Seña del 50%<b id="q5"></b></label><label class="op"><input type="radio" name="q" value="1">Todo<b id="q1"></b></label>${M == 'j' ? '<label class="op"><input type="radio" name="q" value=".25">Mi parte, somos 4<b id="q2"></b></label>' : ''}</fieldset>`}
${CLUB.extras.map(e => `<div class="ex"><p>${e.n}, ${pesos(e.p)}<small>${e.d}</small></p><button type="button" data-ex="${e.id}|-1" aria-label="Sacar ${e.n}">−</button><output id="o${e.id}">0</output><button type="button" data-ex="${e.id}|1" aria-label="Sumar ${e.n}">+</button></div>`).join('')}
${M == 'j' ? `<label class="op" ${malas.length ? 'style="opacity:.7"' : ''}><input type="checkbox" id="rep" ${malas.length ? 'disabled' : ''}><span>Turno fijo, 4 semanas<br><small class="no">${malas.length ? 'El ' + largo(malas[0].f).toLowerCase() + ' ya está ocupada' : 'Mismo día, hora y cancha'}</small></span></label>` : ''}
<p class="reg">${tarde ? 'Faltan menos de ' + CLUB.cancelar + ' horas: si cancelás, se pierde la seña.' : `Cancelás gratis hasta el <b>${cuando(li_)}</b>. Después se pierde la seña.`} Si llueve y el club cierra, lo cambiás de día o te devuelven todo.</p><p class="no">Es una demostración: los precios son de ejemplo, no se reserva de verdad y tus datos quedan solo en este equipo.</p>
<div class="pie"><p class="er" id="er" role="alert" hidden></p><button class="ok" id="pag">Ir a pagar</button></div></form>`); cuenta();
}
function pago() {
  let s = CLUB.guardar * 60; const v = X.rep ? 4 : 1; ab(`<h2 id="dh">Pagás ${pesos(X.pg * v)}</h2><p>En la página real, acá se abre Mercado Pago con la cuenta del club.</p><p class="no">Te guardamos la cancha <b id="ct">${f2(CLUB.guardar)}:00</b> minutos. Si no pagás, se libera.</p><button class="ok" data-si>Simular pago aprobado</button><button class="ln" data-no>Simular pago rechazado</button><p class="er" id="er" role="alert" hidden></p>`);
  clearInterval(rel); rel = setInterval(() => { if (--s < 0) { ce(); return; } $('ct').textContent = f2(s / 60 | 0) + ':' + f2(s % 60); }, 1000);
}
function salio() { clearInterval(rel); const L = Club.reserva({ ...X, fechas: X.rep ? Club.semanas(X.f, X.h, X.c).map(s => s.f) : [X.f] }), t = L[0], v = L.length; C = null; enfoca(0); pinta(); ab(`<h2 id="dh">${X.tipo == 'p' ? 'Estás adentro' : 'La cancha es tuya'}</h2><p class="cg">Código del turno<b class="co">${t.id}</b></p><p>${v > 1 ? 'Cuatro ' + (/s$/.test(DL[dF(X.f).getDay()]) ? DL[dF(X.f).getDay()].toLowerCase() : DL[dF(X.f).getDay()].toLowerCase() + 's') + ' desde el ' + largo(X.f).split(' ')[1] : largo(X.f)}, ${X.h} a ${fin(X.h)}, cancha ${X.c}${X.pr ? ', con ' + X.pr : ''}</p><p class="no">Pagaste ${pesos(X.pg * v)}${X.pg < X.to ? '. Quedan ' + pesos((X.to - X.pg) * v) + ' para pagar en el club' : ''}. En la página real, este mensaje también llega por WhatsApp.</p><a class="ok" href="${avisa(t)}" target="_blank" rel="noopener">Avisarle al grupo</a><a class="ln" href="${agenda(t)}" target="_blank" rel="noopener">Guardar en el calendario</a><button class="ln" data-z>Listo</button>`); }
const baja = q => { $(q).scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); };
const cambia = fn => { fn(); if (!HO || !sirve(HO)) HO = mejor(); pinta(); };
document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (!b) { if (e.target == dl) ce(); return; } const d = b.dataset;
  if (d.a) cajon(AB == d.a ? null : d.a, 1); else if (b.id == 'lim') limpio(1); else if ('z' in d) ce(); else if (b.id == 'mj' || b.id == 'mc' || b.id == 'mp') { cambia(() => { M = b.id[1]; C = null; enfoca(0); }); cajon(M == 'c' ? 'pro' : null, 1); }
  else if (d.p) { cambia(() => { PR = +d.p; }); cajon('dia', 1); } else if (d.f) { cambia(() => { F = d.f; }); cajon('hor', 1); } else if (d.h) { HO = d.h; pinta(); cajon(null, 1); }
  else if (d.w) { const h = d.w; ab(`<h2 id="dh">${Club.E.es.includes(F + h) ? 'Ya estás en la lista' : 'Está completo'}</h2><p>${largo(F)}, ${h}</p><p class="no">Si alguien cancela, te avisamos por WhatsApp y tenés 10 minutos para tomarla antes que el resto.</p><button class="ok" data-w2="${F + h}">${Club.E.es.includes(F + h) ? 'Ya no me avises' : 'Avisame si se libera'}</button>`); }
  else if (d.w2) { const s = Club.espera(d.w2.slice(0, 10), d.w2.slice(10)); if (dl.open) { if (s) ab(`<h2 id="dh">Listo, quedaste anotado</h2><p class="no">Lo ves en Mis turnos. En la página real el aviso llega por WhatsApp.</p><button class="ok" data-z>Entendido</button>`); else ce(); } pinta(); }
  else if (d.irh) { M = 'j'; F = d.irh.slice(0, 10); HO = d.irh.slice(10); C = null; pinta(); aCanchas(); }
  else if (d.c) elige(+d.c); else if (d.g) { const [h, c] = d.g.split('|'); Club.llamado(F, h, +c); pinta(); document.querySelector(`[data-g="${d.g}"]`)?.focus({ preventScroll: true }); }
  else if (b.id == 'llu') { Club.lluvia(F); if (!HO) HO = mejor(); pinta(); } else if (b.id == 'vol') aCanchas();
  else if (b.id == 'seg') ficha(); else if (b.id == 'ir') baja('mis'); else if (b.id == 'ic') baja('clu');
  else if (d.ex) { const [i, n] = d.ex.split('|'), x = CLUB.extras.find(x => x.id == i); X.ex[i] = tope((X.ex[i] || 0) + +n, 0, x.max); cuenta(); }
  else if ('si' in d) salio(); else if ('no' in d) { $('er').hidden = false; $('er').textContent = 'El pago no salió. La cancha sigue guardada: probá con otro medio.'; }
  else if (d.x) { const t = Club.E.t.find(t => t.id == d.x), ll = Club.E.ll[t.f], v = ll ? t.pg : Club.devuelve(t), g = ll || v == t.pg; ab(`<h2 id="dh">¿Cancelás el turno?</h2><p>${largo(t.f)}, ${t.h}, cancha ${t.c}</p><p>${g ? `Estás a tiempo: se te devuelven ${pesos(v)}.` : `Faltan menos de ${CLUB.cancelar} horas: se pierde la seña${v ? ' y se te devuelven ' + pesos(v) : ''}.`}</p><button class="ok" data-y="${t.id}">Sí, cancelar</button><button class="ln" data-z>No, lo dejo</button>`); }
  else if (d.y) { const t = Club.cancela(d.y); if (Club.E.ll[t.f]) { t.dv = t.pg; Club.guarda(); } ce(); pinta(); }
});
addEventListener('keydown', e => { if (fase != 'adentro' || dl.open) return; if (V.lim) { limpio(0); $('lim').focus({ preventScroll: true }); } else if (e.key == 'Escape' && AB) cajon(null, 1); });
document.addEventListener('input', e => { const i = e.target; if (i.id == 'nom' || i.id == 'tel') { Club.E[i.id] = i.value; Club.guarda(); $('er').hidden = true; } else if (i.name == 'van') { X.van = +i.value; cuenta(); } else if (i.name == 'q') { X.q = +i.value; cuenta(); } else if (i.id == 'rep') { X.rep = +i.checked; cuenta(); } });
document.addEventListener('submit', e => { e.preventDefault(); const n = $('nom').value.trim(), t = $('tel').value.trim(), x = $('er'); Club.E.nom = n; Club.E.tel = t; x.hidden = true; if (!n || t.replace(/\D/g, '').length < 8) { x.hidden = false; x.textContent = n ? 'Revisá el WhatsApp: faltan números.' : 'Falta tu nombre.'; { const c = $(n ? 'tel' : 'nom'); c.focus({ preventScroll: true }); c.scrollIntoView({ block: 'center' }); } return; } Club.guarda(); pago(); });

/* ---------- arranque ---------- */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; scrollTo(0, 0);
F = iso(new Date()); if (!mejor()) F = masDias(F, 1); HO = mejor(); fmt = ''; mide(1); pinta();
let tm = 0; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(() => mide(), 120); });
window.__v = V; V.kDe = kDe; V.letras = () => { Pintado.borra(); letras(); dibuja(); }; V.pon = k => { V.k = k; V.meta = V.vl = null; V.vel = 0; dibuja(); }; V.px = c => [[-10, -5], [10, -5], [10, 5], [-10, 5]].map(([a, b]) => px(P, PO[c][0] + a, PO[c][1] + b)); V.fin = () => { if (fase != 'adentro') { pasa('vuela'); llega(); } else scrollTo(0, 0); };
}
