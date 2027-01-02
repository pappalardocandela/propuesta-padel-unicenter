// Escena y pantalla. La entrada es una filmación que se maneja con el dedo, para bajar y para subir; el botón lleva solo.
// Después se gira alrededor con el dedo (giro.js, con todo ya cargado). Si nada se mueve, no se dibuja nada.
{
const $ = i => document.getElementById(i), es = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const B = document.body, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const PO = CAM.plano; // plano medido en la toma desde arriba, en metros
const suave = x => x * x * (3 - 2 * x), tope = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mez = (a, b, t) => a + (b - a) * t;
const pone = (m, x, y) => { const w = m[6] * x + m[7] * y + m[8]; return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w]; };
const PASEO = Giro.simple ? { h: CLA.fin, v: CLA.fin } : { h: 74, v: 74 }, INI = CLA.fin, V = { u: 0, k: INI, vel: 0, meta: null, pas: null, sel: 0, a: 0, f: null, dia: 1, lim: 0, atr: 0, z: 0, ui: 0, vl: null }; // k: en qué punto de la vuelta está la cámara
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
  const cam = f != fmt || ya; fmt = f; G = CAM[f]; W = w; H = h; E = Math.min(devicePixelRatio || 1, f == 'v' && w < 700 ? 2.5 : 2); Giro.tam(Math.round(W * E), Math.round((H + Y) * E)); ubica(); encuadra(); TL = f == 'v' ? W < 700 ? 20 : 30 : H < 520 ? 16 : 34; AN.fill(0);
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
function pasa(f) { if (f == fase) return; fase = f; B.classList.remove('sube'); B.classList.toggle('vuela', f == 'vuela'); B.classList.toggle('adentro', f == 'adentro'); B.classList.toggle('listo', f == 'adentro'); if (f != 'adentro') { suelto(0); B.classList.remove('posa'); } }
const suelto = si => { for (const e of [B, document.documentElement]) e.classList.toggle('ini', !si); };
// un solo movimiento de cámara, de un punto con su velocidad a otro con la suya, sin frenar en el medio
const vuelo = (t, k1, v0, v1, T, z1, fin) => { V.meta = null; V.w = 0; V.vl = { a0: V.a, t0: t, k0: V.k, k1, a: v0 * T, b: v1 * T, T, z0: V.z, z1, fin }; };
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
  vuelta = 1; solo = v; arr = null; V.pas = null; esc.classList.remove('ag'); if (C) { C = null; enfoca(0); pinta(); } $('pis').classList.remove('ve'); B.classList.add('gira', 'rueda', 'sube'); B.classList.remove('posa'); cajon(); Rollo.apresta(DUR); if (v) Rollo.meta = 0;
  // la cámara toma velocidad y, sin parar, la filmación al revés sigue con esa misma velocidad
  const D = V.k - INI, r = v || 1.25, sig = D > 4 && !Giro.simple, T = Math.max(sig ? tope(1.5 * D / (r * VK), .45, 1.1) : tope(Math.abs(D) / 30, .06, 1.2), V.dia != luzF() ? .95 : 0, V.a > .05 ? 1 : 0);
  const pasa_ = () => { if (!vuelta) return; vuelta = 0; V.vl = null; V.z = 0; V.a = 0; const n = performance.now(); des = Giro.simple ? 0 : tope(V.k - kC(Rollo.visto(n)), -9, 9); alf = 1; ubica(); encuadra(); B.classList.add('rueda'); Rollo.impulso = r; tS = n; pasa('vuela'); B.classList.remove('gira', 'hay'); requestAnimationFrame(sigue); };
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
// cómo se acomoda cada número para que se lea de frente: derecho, sin inclinarse, y con las proporciones del 3, que es el del medio.
// Se calcula una vez por lado, en el punto de la vuelta donde la cámara queda de ese lado
const mira = (M, x, y, du, dv) => { const a = pone(M, x, y), b = pone(Giro.inv(M), a[0] + du, a[1] + dv), d = [b[0] - x, b[1] - y], h = Math.hypot(...d) || 1; return [d[0] / h, d[1] / h, h]; }, GIR = {};
function giros() {
  const A = Giro.arr, l = fmt + A[0] + A[1]; let t = GIR[l]; if (!t) {
    const up = [A[0], A[1]], de = [-up[1], up[0]], lar = Math.abs(up[0]) > .5, al = k => { const d = mira(enK(k, 'n'), 8, 0, 0, -.03); return d[0] * up[0] + d[1] * up[1]; }; let k = PASEO[fmt], m = al(k); if (m < .7) for (let j = Giro.CERO, f = ultimo(); j <= f; j += 2) { const v = al(j); if (v > m) { m = v; k = j; } }
    const M = enK(k, 'n'), g = s => { const L = [1, 2, 3, 4].map(c => { const o = lar ? [0, 4.2 * s] : [3.4 * s, 0], x = PO[c][0] + de[0] * o[0] + up[0] * o[1], y = PO[c][1] + de[1] * o[0] + up[1] * o[1], v = mira(M, x, y, 0, -.006), h = mira(M, x, y, .006, 0), q = d => [d[0] * de[0] + d[1] * de[1], d[0] * up[0] + d[1] * up[1]]; return { v: q(v), de: q(h), r: v[2] / h[2], h: h[2] }; }); return L.map((z, c) => { const n = tope(z.h / L[2].h, 1, 1.9) ** .8 * (c || s > 0 ? 1 : .76), e = Math.min(n * tope(z.r / L[2].r, .8, 1.5), c ? 9 : 1.2); return [z.de[0] * n, z.de[1] * n, z.v[0] * e, z.v[1] * e]; }); };
    const f = g(-1); t = GIR[l] = [f, f.flatMap(([a, b, c, d]) => { const D = a * d - b * c; return [d / D, -c / D, -b / D, a / D]; }), [0, 0, 0, k == PASEO[fmt] && !Giro.simple ? -.9 : 0]]; } // la 4, corrida apenas: un poste de la reja le tapaba el palito
  Giro.gf = t[0]; Giro.gm = t[1]; Giro.od = t[2];
}
// las letras del piso se leen siempre derechas: al dar la vuelta se borran un instante y se pintan para el otro lado
function orienta(dt) {
  if (!Giro.arr) return false; const A = Giro.arr, O = px(P, 0, 0), gr = (x, y) => { const p = px(P, -y * 3, x * 3); return Math.abs(Math.atan2(p[1] - O[1], p[0] - O[0])) * 57.3; }; // cuánto se ve inclinado el renglón si el nombre mira para ese lado
  const q = [[1, 0], [-1, 0], [0, 1], [0, -1]].reduce((a, b) => gr(...b) < gr(...a) ? b : a), bien = (q[0] == A[0] && q[1] == A[1]) || gr(A[0], A[1]) < gr(...q) + 10; if (bien) { if (A[2] >= 1) return false; A[2] = quieto ? 1 : Math.min(1, A[2] + dt / .22); } else { A[2] = quieto ? 0 : Math.max(0, A[2] - dt / .14); if (A[2] <= 0) { A[0] = q[0]; A[1] = q[1]; } } return true;
}
const px = (m, x, y) => { const [u, v] = pone(m, x, y); return [R.x + u * R.w, R.y + v * R.h]; };
// Al elegir una cancha la cámara baja hacia ella: se acerca sobre las mismas fotos del dron mientras termina de ponerse de frente. Nunca se acerca más de lo que la foto aguanta nítida
let BT = 0; const techo = () => { BT = (AB ? $('caj') : $('bar')).getBoundingClientRect().top - fij.getBoundingClientRect().top; };
function acerca(p) {
  if (!V.a || !V.f) return; const L = [[-10, -5], [10, -5], [10, 5], [-10, 5]].map(([a, b]) => px(p, V.f[0] + a, V.f[1] + b)), xs = L.map(q => q[0]), ys = L.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), ar = H < 520 ? 30 : 104, ab_ = (BT || H * .8) - (H < 520 ? 8 : 52);
  const nit = tope((fmt == 'v' ? 2.3 : 1.95) * (Giro.flojo ? .8 : 1), 1, 3), s = tope(Math.min(W * .94 / (x1 - x0), (ab_ - ar) / (y1 - y0)), 1, nit), z = suave(V.a), k = s ** z, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = R.w * k, h = R.h * k;
  let x = mez(cx, W / 2, z) - (cx - R.x) * k, y = mez(cy, (ar + ab_) / 2, z) - (cy - R.y) * k; x = tope(x, Math.min(W - w, R.x), Math.max(0, R.x)); if (fmt == 'h') y = tope(y, Math.min(H + Y - h, R.y), Math.max(0, R.y)); R = { x, y, w, h };
}
// desde dónde se ve más de frente esa cancha, sin dar más de un paso de vuelta para cada lado
function deFrente(c) {
  const q = Giro[fmt + (quiereDia ? 'd' : 'n')]; if (quieto || Giro.simple || V.vl || !q || !q.listo || V.dia != (quiereDia ? 1 : 0)) return; let m = null, b = 1e9; for (let k = Giro.CERO; k <= ultimo(); k += Giro.PASO) { if (Math.abs(k - V.k) > 24) continue; const p = enK(k, quiereDia ? 'd' : 'n'), A = pone(p, PO[c][0] - 8, PO[c][1]), B_ = pone(p, PO[c][0] + 8, PO[c][1]), g = Math.abs((A[0] - B_[0]) * R.w) + Math.abs(k - V.k) * .4 + [[-10, -5], [10, -5], [10, 5], [-10, 5]].reduce((s, [a, b]) => { const u = pone(p, PO[c][0] + a, PO[c][1] + b)[0]; return s + Math.max(0, -u, u - 1) * R.w * 3; }, 0); if (g < b) { b = g; m = k; } }
  if (m != null && Math.abs(m - V.k) > 1) { V.w = 2.6; V.meta = m; }
}
function pinta1() {
  if (Giro.arr) giros(); ubica(); const m = V.dia >= 1 ? 'd' : V.dia <= 0 ? 'n' : '', de = k => { const c = fmt + k, x = tope(V.k, Giro.CERO, Giro.CERO + Giro.PASO * FI(k)); return Giro.puede(c, x) ? [c, x, enK(x, k)] : null; };
  if (Giro.sirve) { const a = m != 'n' ? de('d') : null, b = m != 'd' ? de('n') : null; if (!a && !b) return; acerca((a || b)[2]); if (a) { P = a[2]; Giro.pinta(a[0], a[1], a[2], R, E, 1, est); } if (b) { P = b[2]; Giro.pinta(b[0], b[1], b[2], R, E, a ? suave(1 - V.dia) : 1, est); } }
  else { P = enK(V.k, m || 'n'); acerca(P); }
  carteles(0);
}
// Un cartel por cancha, con una línea hasta el centro. Si al girar dos se tapan, el de la cancha de atrás sube de a poco.
let TL = 34; const AN = [0, 0, 0, 0], AL = [0, 0, 0, 0]; function carteles(dt) {
  if (!$('p1')) return false; const mue = (arr && arr.m) || V.vl || V.pas || V.meta != null, fi = x => mue ? x.toFixed(1) : Math.round(x * E) / E, AH = W < 700 ? 27 : 30; let sigue = false; const L = [1, 2, 3, 4].map(c => { const b = $('p' + c), [u, v] = px(P, ...PO[c]), w = AN[c - 1] || (AN[c - 1] = b.offsetWidth); const me = w / 2 - 9, x = u + tope(tope(u, w / 2 + 8, W - w / 2 - 8) - u, -me, me), fu = x < w / 2 || x > W - w / 2 || (V.a > 0 && v - TL - AH < (H < 520 ? 4 : 66)) || v > (BT || H) - 4; b.style.visibility = fu ? 'hidden' : ''; return { c, b, u, v, w, x: u, fu }; }).filter(p => !p.fu);
  L.sort((a, b) => b.v - a.v); L.forEach((p, i) => {
    // cerca del borde el cartel se corre para no cortarse, sin soltarse de su línea
    const d = p.w / 2 - 9; p.x = p.u + tope(tope(p.u, p.w / 2 + 8, W - p.w / 2 - 8) - p.u, -d, d); let al = TL; for (const o of L.slice(0, i)) if (Math.abs(o.x - p.x) < (o.w + p.w) / 2 + 6 && Math.abs(p.v - al - (o.v - o.al)) < 36) al = p.v - (o.v - o.al) + 36; p.al = al;
    const j = p.c - 1, a = AL[j]; AL[j] = !a || quieto ? al : a + (al - a) * (1 - Math.exp(-dt * 11)); if (Math.abs(AL[j] - al) < .4) AL[j] = al; else sigue = true;
    p.b.style.transform = `translate3d(${fi(p.x - p.w / 2)}px,${fi(p.v - AL[j] - AH)}px,0)`; p.b.style.setProperty('--t', AL[j].toFixed(1) + 'px'); p.b.style.setProperty('--x', (p.u - p.x).toFixed(1) + 'px'); p.b.style.zIndex = Math.round(p.v); });
  return sigue;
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
    if (dr > 1) V.vel = (V.k - k0) / dr * 1000; V.z = q.z0 + (q.z1 - q.z0) * suave(x); if (vuelta) V.a = q.a0 * (1 - tope(x / .9)); if (!vuelta) { if (x > .3) muestra(1); if (x > .46) muestra(2); } otra = sucio = true;
    if (x >= 1 || (q.antes && (1 - x) * q.T <= q.antes)) { if (x >= 1) { V.vel = 0; V.vl = null; } q.fin(); if (fase != 'adentro') { corre_ = false; return; } }
  }
  else if (V.meta != null) { const w = V.w || 5.2, x = V.k - V.meta, c = V.vel + w * x, e = Math.exp(-w * dt); V.k = tope(V.meta + (x + c * dt) * e, Giro.CERO, Math.max(ultimo(), V.meta)); V.vel = (V.vel - w * c * dt) * e; if (Math.abs(V.k - V.meta) < .012 && Math.abs(V.vel) < .3) { V.k = V.meta; V.meta = null; V.vel = 0; V.w = 0; } otra = sucio = true; }
  else if (V.k > ultimo()) { V.meta = parada(ultimo()); otra = sucio = true; }
  if (!V.vl) { if (V.ui < 2 && !vuelta) muestra(2); const z = vuelta || (V.lim && fmt == 'v') ? 0 : 1; if (V.z != z) { V.z = quieto ? z : hacia(V.z, z, dt / 1.9); otra = sucio = true; } }
  const di = vuelta ? luzF() : quiereDia ? 1 : 0; if (V.dia != di) { if (!Giro.sirve || Giro.puede(fmt + (di ? 'd' : 'n'), tope(V.k, Giro.CERO, ultimo()))) { V.dia = quieto ? di : hacia(V.dia, di, dt / .9); sucio = otra = true; } }
  { const ob = V.sel && !V.lim && !vuelta ? 1 : 0; if (V.sel) { const c = PO[V.sel]; if (!V.a || !V.f) V.f = [...c]; else if (V.f[0] != c[0] || V.f[1] != c[1]) { const q = 1 - Math.exp(-dt * 4.5); V.f = V.f.map((v, i) => Math.abs(c[i] - v) < .02 ? c[i] : v + (c[i] - v) * q); otra = sucio = true; } } if (V.a != ob && !(vuelta && V.vl)) { V.a = quieto ? ob : hacia(V.a, ob, dt / 1.25); otra = sucio = true; } }
  if ((V.dia < .5) != V.ns) { V.ns = V.dia < .5; B.classList.toggle('dia', !V.ns); }
  // lo pintado sobre el césped cambia de a poco: la cancha ocupada se tiñe de punta a punta
  [1, 2, 3, 4].forEach((c, i) => { const nd = V.lim || vuelta || V.ui < 1, q = [nd || ONM[i] ? 0 : 1, nd ? 0 : CEM[i] ? 1 : 0, V.sel == c ? 1 : !V.lim && V.hov == c ? .42 : 0, nd ? 0 : 1]; q.forEach((v, j) => { if (est[i][j] != v) { est[i][j] = quieto ? v : hacia(est[i][j], v, dt / (V.vl && !vuelta ? .8 : j ? .22 : .55)); otra = sucio = true; } }); });
  { const a = V.meta != null ? V.meta : V.k; $('gi').disabled = a <= Giro.CERO + .5; $('gd').disabled = a >= ultimo() - .5; }
  if (sucio && Giro.libre && !Giro.libre()) otra = true; else if (sucio) { sucio = false; pinta1(); if (orienta(dt)) sucio = otra = true; }
  if (carteles(dt)) otra = true;
  if (otra || sucio) requestAnimationFrame(paso); else corre_ = false;
}

/* ---------- girar y tocar ---------- */
let vuelve = 0, movio = -1e4; // movio: recién se giró; ese mismo toque no elige cancha
esc.addEventListener('pointerdown', e => { if (fase != 'adentro' || vuelta || arr) return; arr = { pin: !!e.target.closest('.pin'), x0: e.clientX, k: V.k, v: 0, t: e.timeStamp, id: e.pointerId }; });
addEventListener('pointermove', e => { if (!arr || e.pointerId != arr.id || V.lim || vuelta) return; const dx = e.clientX - arr.x0; if (Math.abs(dx) > 6 && !arr.m) { arr.m = 1; arr.x0 = e.clientX; arr.k = arr.o = V.k; V.meta = V.vl = null; V.vel = 0; V.w = 0; esc.classList.add('ag'); B.classList.add('gira'); clearTimeout(vuelve); cajon(); $('pis').classList.remove('ve'); } if (!arr.m) return; const k = tope(arr.k - (e.clientX - arr.x0) * 72 / Math.min(W, 900), Giro.CERO, ultimo()), d = Math.max(1, e.timeStamp - arr.t); arr.v = arr.v * .6 + (k - arr.o) / d * 1000 * .4; arr.o = k; arr.t = e.timeStamp; dibuja(); });
const suelta = e => { if (!arr || e.pointerId != arr.id) return; const a = arr; arr = null; esc.classList.remove('ag'); vuelve = setTimeout(() => B.classList.remove('gira'), 350); if (V.lim) return limpio(0); if (a.m) { movio = performance.now(); const v = e.type == 'pointercancel' || e.timeStamp - a.t > 90 ? 0 : tope(a.v, -90, 90); V.vel = v; V.meta = parada(a.o + v * .38); window.Mide && Mide.anota(); return dibuja(); } dibuja(); if (e.type == 'pointercancel' || a.pin) return; cajon(); const q = esc.getBoundingClientRect(), c = donde(e.clientX - q.left, e.clientY - q.top); if (c) elige(c); };
addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
// flechas para la compu: cada toque da un paso de vuelta
function gira(n) { if (fase != 'adentro' || vuelta || V.lim) return; const b = V.meta != null ? V.meta : V.k; V.vl = null; V.w = 3.2; V.meta = parada(tope(b + n * 24, Giro.CERO, ultimo())); $('pis').classList.remove('ve'); window.Mide && Mide.anota('flechas', 1); dibuja(); }
$('gi').onclick = () => gira(-1); $('gd').onclick = () => gira(1);
esc.addEventListener('pointermove', e => { if (e.pointerType != 'mouse' || arr || fase != 'adentro' || V.lim) return; const q = esc.getBoundingClientRect(), c = donde(e.clientX - q.left, e.clientY - q.top), o = c && HO && elegibles(HO).includes(c) ? c : 0; if (o != V.hov) { V.hov = o; esc.style.cursor = o ? 'pointer' : ''; dibuja(); } });
esc.addEventListener('pointerleave', () => { if (V.hov) { V.hov = 0; esc.style.cursor = ''; dibuja(); } });
function donde(x, y) { if (!Giro.inv) return 0; const [gx, gy] = pone(Giro.inv(P), (x - R.x) / R.w, (y - R.y) / R.h); for (const c of [1, 2, 3, 4]) if (Math.abs(gx - PO[c][0]) < 10.6 && Math.abs(gy - PO[c][1]) < 5.8) return c; return 0; }
function enfoca(c) { V.sel = c || 0; $('ver').classList.toggle('ve', !!c); if (c) { $('pis').classList.remove('ve'); techo(); deFrente(c); } dibuja(); }
// Solo canchas: la cámara va y viene sola, sin nada encima
function limpio(si) {
  muestra(2);   V.lim = si; B.classList.toggle('limpio', !!si); cajon(); if (C) { C = null; enfoca(0); pinta(); } const p = $('pis'); clearTimeout(V.tp);
  if (si) { const u = ultimo(), a = (u - Giro.CERO) / 2, k = tope(V.k, Giro.CERO, u); V.vel = 0; V.meta = V.vl = null; if (!quieto) V.pas = { u, t: performance.now(), w: Math.PI / (u / 10), f: Math.acos(tope(1 - (k - Giro.CERO) / a, -1, 1)) }; dibuja(); aCanchas(); aviso('Tocá para volver', H * .86); V.tp = setTimeout(() => p.classList.remove('ve'), 2600); }
  else { if (V.pas) V.vel = (V.pas.u - Giro.CERO) / 2 * V.pas.w * Math.sin((performance.now() - V.pas.t) / 1000 * V.pas.w + V.pas.f); V.pas = null; V.meta = parada(V.k + V.vel * .38); p.classList.remove('ve'); dibuja(); }
}

/* ---------- pantalla ---------- */
const prof = () => CLUB.profes[PR], elegibles = h => M == 'p' ? Club.partidos(F, h) : Club.libres(F, h), sirve = h => !Club.paso(F, h) && (M != 'c' || Club.profeLibre(prof(), F, h)) && elegibles(h).length > 0;
const mejor = () => CLUB.horas.find(h => h >= '20:00' && sirve(h)) || CLUB.horas.find(sirve) || null;
const TXT = { j: ['Elegí una cancha libre. Las grises están ocupadas.'], c: ['Elegí profe y horario. La cancha está incluida en la clase.'], p: ['Partidos armados a los que les falta gente. Pagás solo tu parte.'] };
function corre(id) { const t = $(id), b = t.querySelector('[aria-pressed=true]'); if (b) t.scrollLeft = b.offsetLeft - t.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2; }
// un solo cajón a la vez: qué, profe, día u hora
// en el celu, en cambio, está todo a la vista: qué, día y hora, sin abrir nada
let AB = null; function cajon(q, foco) {
  const de = AB, todo = fmt == 'v'; AB = todo ? 'todo' : q || null; $('bar').classList.toggle('ab', !!AB); $('bar').classList.toggle('todo', todo); $('caj').hidden = !AB;
  for (const i of ['mod', 'pro', 'dia', 'hor']) { $(i).hidden = todo ? i == 'pro' && M != 'c' : i != AB; document.querySelector(`[data-a=${i}]`).setAttribute('aria-expanded', !todo && i == AB); }
  const ll = Club.E.ll[F]; $('baj').textContent = ll ? 'El club cerró este día por lluvia.' : { mod: TXT[M][0], pro: 'Profes de ejemplo. La cancha está incluida en la clase.' }[AB] || ''; $('baj').hidden = !$('baj').textContent;
  techo(); $('ver').style.bottom = (H - BT + 10) + 'px'; tiras(); if (AB && fmt == 'h') $('pis').classList.remove('ve'); if (foco && !todo) (AB ? $(AB).querySelector('[aria-pressed=true]') || $(AB).querySelector('button:not(:disabled)') : document.querySelector(`[data-a=${de}]`))?.focus({ preventScroll: true });
}
const tiras = () => { for (const i of ['pro', 'dia', 'hor']) if (AB && !$(i).hidden) corre(i); };
const LET = [1, 2, 3, 4].map(c => ({ n: String(c) })), letras = () => { if (Giro.letras && Pintado.haz(LET)) Giro.letras(Pintado.c); }; // el número de cada cancha, pintado en el piso
let cif = 0; function cifras() { if (cif || !document.fonts) return; cif = 1; Promise.all([document.fonts.load('400 100px Jost', '23'), document.fonts.load('600 15px Jost', '1')]).then(() => { AN.fill(0); Pintado.borra(); letras(); dibuja(); }, () => 0); }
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
    const e = HO ? Club.estado(F, HO, c) : 'cerrada', pa = HO && Club.partido(F, HO, c), si = HO && elegibles(HO).includes(c), b = $('p' + c); let t = { libre: M == 'p' ? 'Sin partido' : 'Libre', ocupada: 'Ocupada', telefono: 'Ocupada', mia: 'Tu turno', cerrada: HO ? 'Cerrada' : 'Sin turnos' }[e]; if (M == 'p' && si) t = pa.faltan == 1 ? 'Falta 1' : 'Faltan 2'; if (C == c) t = 'Elegida';
    b.className = 'pin' + (C == c ? ' sel' : e == 'mia' ? ' mio' : e == 'cerrada' ? ' oc' : si ? '' : ' oc'); b.querySelector('span').innerHTML = `<b>${c}</b><em>${t}</em>`; b.setAttribute('aria-label', `Cancha ${c}, ${t}`); b.setAttribute('aria-disabled', !si); b.setAttribute('aria-pressed', C == c); b.tabIndex = si ? 0 : -1; AN[c - 1] = 0;
    // azul: se puede elegir, o es tuya. Gris: no se puede
    ONM[c - 1] = e == 'mia' || e == 'cerrada' ? 1 : M == 'p' ? (si ? 1 : 0) : e == 'libre' ? 1 : 0; CEM[c - 1] = HO && Club.E.ll[F] ? 1 : 0;
  }
  letras(); dibuja();
  const q = HO ? `${largo(F)}, ${HO}${M == 'p' ? '' : ' a ' + fin(HO)}` : '', pa = C && M == 'p' && Club.partido(F, HO, C);
  $('res').innerHTML = !HO || Club.E.ll[F] ? (Club.E.ll[F] ? 'Cerrado por lluvia.' : M == 'p' ? 'No hay partidos ese día.' : 'No quedan horarios ese día.') + '<br><span>Probá con otro día.</span>' : C ? `<b>Cancha ${C}, ${M == 'c' ? 'desde ' + pesos(CLUB.clase[4]) : pesos(M == 'p' ? CLUB.precio(HO) / 4 : CLUB.precio(HO))}</b><br><span>${q}${pa ? '. Nivel ' + pa.cat : ''}</span>` : (n => `<b>${n} ${M == 'p' ? (n == 1 ? 'partido con lugar' : 'partidos con lugar') : n == 1 ? 'cancha libre' : 'canchas libres'}</b><br><span>${M == 'p' ? 'Tocá la cancha para sumarte' : n == 1 ? 'Tocala para elegirla' : 'Tocá una para elegirla'}</span>`)(elegibles(HO).length);
  $('seg').disabled = !C; misTurnos(); club();
}
function elige(c) { if (!HO || !elegibles(HO).includes(c)) return; C = C == c ? null : c; enfoca(C); pinta(); }
// plano chico de las cuatro canchas, con la misma ubicación que en la sede. La tuya, marcada
const plano = m => `<svg class="pla" viewBox="-19 -37 38 49" role="img" aria-label="Plano de la sede: tu cancha es la ${m}">${[1, 2, 3, 4].map(c => { const x = PO[c][1], y = -PO[c][0], si = c == m; return `<g class="${si ? 'si' : ''}"><rect x="${x - 5}" y="${y - 10}" width="10" height="20"/><path d="M${x - 5} ${y}h10M${x - 5} ${y - 7}h10M${x - 5} ${y + 7}h10M${x} ${y - 7}v14"/>${si ? `<circle cx="${x}" cy="${y}" r="4.1"/>` : ''}<text x="${x}" y="${y + 1.9}">${si ? c : ''}</text></g>`; }).join('')}</svg>`;
const cuando = d => DL[d.getDay()].toLowerCase() + ' ' + d.getDate() + '/' + (d.getMonth() + 1) + ' a las ' + f2(d.getHours()) + ':' + f2(d.getMinutes());
const pon = (id, h) => { const e = $(id); if (e._h != h) { e._h = h; e.innerHTML = h; } }; // solo se redibuja lo que cambió
function misTurnos() {
  const L = Club.E.t.filter(t => t.ok).sort((a, b) => (a.f + a.h).localeCompare(b.f + b.h)), es_ = Club.E.es.filter(k => !Club.paso(k.slice(0, 10), k.slice(10)) && !Club.E.ll[k.slice(0, 10)]);
  pon('lis', (L.length || es_.length ? '' : '<p class="no">Todavía no reservaste ninguno.</p>') + `<div class="cms">${L.map(t => {
    const n = t.tipo == 'c' ? t.van || 1 : t.tipo == 'p' ? 1 : 4, fa = t.to - t.pg;
    return `<article class="cm"><div class="cm1"><div><h3>${largo(t.f)}</h3><p class="ho">${t.h} a ${fin(t.h)}</p><p>Cancha ${t.c}${t.pr ? '<br>Clase con ' + es(t.pr) : t.tipo == 'p' ? '<br>Partido' + (t.det ? ', nivel ' + es(t.det) : '') : ''}</p></div>${plano(t.c)}</div>${t.mv ? `<p class="reg">El club cerró por lluvia el ${largo(t.mv).toLowerCase()}. Tu turno pasó a este día.</p>` : ''}<dl><div><dt>Pagaste</dt><dd>${pesos(t.pg)}</dd></div><div><dt>Falta pagar en el club</dt><dd>${fa > 0 ? pesos(fa) : 'Nada'}</dd></div><div><dt>${n > 1 ? `Cada uno pone, son ${n}` : 'Ponés vos'}</dt><dd>${pesos(t.to / n)}</dd></div><div><dt>Código</dt><dd class="cd">${t.id}</dd></div></dl>${Club.paso(t.f, t.h) ? '' : `<p class="no">${Club.limite(t.f, t.h) > new Date() ? `Si cancelás antes del ${cuando(Club.limite(t.f, t.h))}, te devolvemos lo que pagaste.` : `Faltan menos de ${CLUB.cancelar} horas: si cancelás, la seña no se devuelve.`}</p><button class="ok" data-gru="${t.id}">Avisarle al grupo</button><button class="ln" data-x="${t.id}">Cancelar el turno</button>`}</article>`; }).join('')}</div>` + es_.map(k => { const f = k.slice(0, 10), h = k.slice(10), n = Club.libres(f, h).length; return `<div class="tu"><p><b>${largo(f)}, ${h}</b><br><span class="${n ? 'av' : 'no'}">${n ? 'Se liberó una cancha' : 'Si se libera una cancha, te avisamos.'}</span></p><div class="bs">${n ? `<button class="ln" data-irh="${k}">Reservarla</button>` : ''}<button class="ln" data-w2="${k}">Ya no me avises</button></div></div>`; }).join(''));
}
// abre el menú de compartir del teléfono. Donde no existe (muchas compus), copia el mensaje. Devuelve si salió
async function comparte(text, b) {
  if (navigator.share) { try { await navigator.share({ text }); return true; } catch (e) { if (e.name == 'AbortError') return false; } }
  let bien = true; try { await navigator.clipboard.writeText(text); } catch (e) { const a = document.createElement('textarea'); a.value = text; (dl.open ? dl : B).append(a); a.select(); bien = document.execCommand('copy'); a.remove(); }
  if (b && b.isConnected) { const v = b.textContent; b.textContent = bien ? 'Copiado: pegalo en el chat' : 'No se pudo copiar'; setTimeout(() => { b.textContent = v; }, 2600); } return bien;
}
const paraGrupo = t => { const n = t.tipo == 'c' ? t.van || 1 : 4; return `Jugamos el ${largo(t.f).toLowerCase()} de ${t.h} a ${fin(t.h)} en Lasaigues Padel Unicenter, cancha ${t.c}.${t.tipo != 'p' && n > 1 ? ` Cada uno pone ${pesos(t.to / n)}.` : ''} Código ${t.id}.`; };
const agenda = t => { const a = momento(t.f, t.h), b = new Date(+a + CLUB.minutos * 6e4), z = d => d.toISOString().replace(/[-:]|\.\d+/g, ''); return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Pádel, cancha ' + t.c)}&dates=${z(a)}/${z(b)}&location=${encodeURIComponent('Lasaigues Padel Unicenter')}&details=${encodeURIComponent('Código ' + t.id)}`; };

/* ---------- vista del club ---------- */
let DF = '', VC = 0, MV = null; // día que se mira, cancha que se mira en el celu (0: todas), y el turno que se está moviendo
const pagado = t => t.pg >= t.to ? ['pg', 'Pagado'] : t.pg > 0 ? ['se', 'Señado, falta ' + pesos(t.to - t.pg)] : ['sn', 'Sin seña, falta ' + pesos(t.to)];
const marca = t => { const [k, x] = pagado(t); return `<span class="es ${k}"><i></i>${x}</span>`; };
const chips = (q, sel) => [...Array(14).keys()].map(i => { const s = masDias(iso(new Date()), i), d = dF(s); return `<button class="ch" data-${q}="${s}" aria-pressed="${s == sel}">${d.getDate()}<small>${i ? DC[d.getDay()] : 'hoy'}</small></button>`; }).join('');
function club() {
  const hoy = iso(new Date()); if (!DF || DF < hoy) DF = hoy; const T = Club.turnos(DF), co = T.reduce((s, t) => s + t.pg, 0), fa = T.reduce((s, t) => s + Math.max(0, t.to - t.pg), 0), px_ = T.find(t => momento(t.f, t.h) >= new Date()), ll = Club.E.ll[DF], av = Club.E.av[DF] || [], faA = av.filter(a => !a.ok).length, en = (h, c) => T.find(t => t.h == h && t.c == c), CE = Club.cerradas(DF), cer = (h, c) => CE.find(t => t.h == h && t.c == c);
  pon('cdi', chips('df', DF)); $('cti').textContent = largo(DF);
  pon('cab', `<div><dt>Próximo turno</dt><dd>${px_ ? px_.h : 'Ninguno'}</dd><p>${px_ ? `Cancha ${px_.c}, ${es(px_.nom)}` : 'No queda nada por jugar'}</p></div><div><dt>${DF == hoy ? 'Cobrado hoy' : 'Ya cobrado'}</dt><dd>${pesos(co)}</dd><p>de ${pesos(co + fa)} en turnos</p></div><div><dt>Falta cobrar</dt><dd>${pesos(fa)}</dd><p>${(n => n + (n == 1 ? ' turno' : ' turnos'))(T.filter(t => t.pg < t.to).length)}</p></div><div><dt>Ocupación</dt><dd>${Math.round(T.length / 40 * 100)}%</dd><p>${T.length} de 40 turnos</p></div>`);
  pon('llav', ll || av.length ? `<p>${ll ? '<b>Cerrado por lluvia.</b> ' : ''}${av.length ? (faA ? `Falta avisarle a ${faA} de ${av.length}.` : 'Ya avisaste a todos.') : 'No había turnos por jugar.'}</p>${av.length ? '<button class="ln" id="avs">Ver a quién avisar</button>' : ''}` : '');
  pon('vis', '<span>Cancha</span>' + [0, 1, 2, 3, 4].map(c => `<button data-vc="${c}" aria-pressed="${VC == c}" ${c ? `aria-label="Cancha ${c}">${c}` : '>Todas'}</button>`).join(''));
  const cel = (h, c, con) => { const t = en(h, c), pa = Club.paso(DF, h), q = con ? `<b class="nc">${c}</b>` : ''; return t ? `<button class="tt ${pa ? 'pa' : ''}" data-tc="${es(t.id)}">${q}<span><b>${es(t.nom)}</b><small>${es(t.tel) || 'Sin teléfono'}${t.det ? '<br>' + es(t.det) : ''}</small>${marca(t)}</span></button>` : (k => `<button class="li ${k ? 'cer' : ''}" data-ln="${h}|${c}" ${pa || ll ? 'disabled' : ''} aria-label="${h}, cancha ${c}, ${ll ? 'cerrada por lluvia' : k ? 'cerrada por el club' : pa ? 'ya pasó' : 'libre, tocá para cerrarla'}">${q}<span>${ll ? 'Lluvia' : k ? 'Cerrada' + (k.nom && k.nom != 'Cerrada' ? ': ' + es(k.nom).toLowerCase() : '') : pa ? 'Sin turno' : 'Libre'}</span></button>`)(cer(h, c)); };
  // compu: grilla de las cuatro. Celu: lista por hora, o una sola cancha
  const an = innerWidth >= 900; $('vis').hidden = an;
  pon('gri', an ? '<div class="gr"><div class="th"></div>' + [1, 2, 3, 4].map(c => `<div class="th">Cancha ${c}</div>`).join('') + CLUB.horas.map(h => `<div class="hr">${h}</div>` + [1, 2, 3, 4].map(c => cel(h, c)).join('')).join('') + '</div>'
    : CLUB.horas.map(h => { const L = VC ? [VC] : [1, 2, 3, 4], oc = L.filter(c => en(h, c) || (!VC && cer(h, c))), li = L.filter(c => !oc.includes(c)), pa = Club.paso(DF, h); return `<div class="fh"><h4>${h}</h4><div>${oc.map(c => cel(h, c, !VC)).join('')}${li.length ? VC ? cel(h, VC) : `<div class="lbs"><span>${ll ? (oc.length ? '' : 'Cerrado por lluvia') : pa ? (oc.length ? '' : 'Sin turnos') : li.length == 1 ? 'Libre' : 'Libres'}</span>${ll || pa ? '' : li.map(c => `<button data-ln="${h}|${c}" aria-label="Cerrar la cancha ${c} a las ${h}">${c}</button>`).join('')}</div>` : ''}</div></div>`; }).join(''));
  $('llu').textContent = ll ? 'Volver a abrir' : 'Cerrar por lluvia';
}
const dato2 = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
function verTurno(id, dice) {
  const t = Club.busca(id); if (!t) return ce(); const pa = Club.paso(t.f, t.h), d = Club.dato(id), fa = t.to - t.pg;
  ab(`<h2 id="dh">${es(t.nom)}</h2><p>${es(t.tel) || 'Sin teléfono'}<br>${largo(t.f)}, ${t.h} a ${fin(t.h)}, cancha ${t.c}${t.det ? '<br>' + es(t.det) : ''}</p>${dice ? `<p class="reg" role="status">${dice}</p>` : ''}<dl class="cu">${dato2('Total', pesos(t.to))}${dato2('Pagado', pesos(t.pg))}${dato2('Falta', fa > 0 ? pesos(fa) : 'Nada')}</dl>${fa > 0 ? `<button class="ok" data-cob="${es(id)}">Cobrar ${pesos(fa)}</button>` : 'an' in d ? `<button class="ln" data-des="${es(id)}">Deshacer el cobro</button>` : ''}${pa ? '' : `<button class="ln" data-mov="${es(id)}">Mover de cancha u horario</button><button class="ln" data-rec="${es(id)}">${t.re ? 'Recordatorio enviado. Mandar otro' : 'Mandarle un recordatorio'}</button>`}`);
}
function verMover(id, f) { // a dónde se puede mover: solo aparecen lugares libres
  const t = Club.busca(id); MV = { id, f: f || t.f, a: null }; const H_ = CLUB.horas.map(h => [h, [1, 2, 3, 4].filter(c => Club.entra(t, MV.f, h, c))]).filter(x => x[1].length);
  ab(`<h2 id="dh">Mover el turno</h2><p>${es(t.nom)}. Ahora está el ${largo(t.f).toLowerCase()}, ${t.h}, cancha ${t.c}.</p><div class="tira" id="mdi">${chips('md', MV.f)}</div><div class="lug">${H_.length ? H_.map(([h, L]) => `<div><b>${h}</b>${[1, 2, 3, 4].map(c => L.includes(c) ? `<button data-ma="${h}|${c}" aria-pressed="false" aria-label="${h}, cancha ${c}">${c}</button>` : '<i></i>').join('')}</div>`).join('') : '<p class="no">Ese día no hay lugar. Probá con otro.</p>'}</div><p class="no">Los números son las canchas libres a esa hora.</p><div class="pie"><p class="er" id="er" role="alert" hidden></p><button class="ok" id="mok" disabled>Elegí un lugar</button><button class="ln" data-tc="${es(id)}">Volver al turno</button></div>`); corre('mdi');
}
function verCierra(h, c) { const t = Club.cerradas(DF).find(t => t.h == h && t.c == c);
  ab(t ? `<h2 id="dh">Cancha ${c} cerrada</h2><p>${largo(DF)}, ${h} a ${fin(h)}${t.nom && t.nom != 'Cerrada' ? '<br>' + es(t.nom) : ''}</p><p class="no">Nadie la puede reservar en ese horario.</p><button class="ok" data-bor="a:${es(t.id)}">Volver a abrirla</button><button class="ln" data-z>Dejarla cerrada</button>`
    : `<h2 id="dh">Cerrar la cancha ${c}</h2><p>${largo(DF)}, ${h} a ${fin(h)}</p><p class="no">Queda ocupada y nadie la puede reservar. No suma como turno vendido.</p>${['Torneo', 'Arreglo', 'Otro motivo'].map(m => `<button class="ln" data-cie="${h}|${c}|${m}">${m}</button>`).join('')}<button class="ok" data-z>No cerrar</button>`); }
function verLluvia() { const n = Club.turnos(DF).filter(t => !Club.paso(DF, t.h)).length; ab(`<h2 id="dh">¿Cerrar por lluvia?</h2><p>${largo(DF)}</p><p>${n ? `${n == 1 ? 'El turno que falta jugar pasa' : `Los ${n} turnos que faltan jugar pasan`} al primer día con lugar a la misma hora. Lo que ya pagaron queda a su favor.` : 'No hay turnos por jugar. Nadie va a poder reservar ese día.'}</p><button class="ok" id="llsi">Cerrar el día</button><button class="ln" data-z>Volver</button>`); }
function verAvisos(f = DF) { const L = Club.E.av[f] || []; ab(`<h2 id="dh">A quién avisar</h2><p>${largo(f)}, cerrado por lluvia. ${L.length == 1 ? 'El turno ya tiene' : `Los ${L.length} turnos ya tienen`} su nuevo lugar.</p><div class="avl">${L.map((a, i) => `<div><p><b>${es(a.nom)}</b><br>${a.tel ? es(a.tel) + '<br>' : ''}<span>${a.h}, cancha ${a.c}. ${a.a ? `Pasa al ${largo(a.a.f).toLowerCase()}, ${a.a.h}, cancha ${a.a.c}` : 'Sin lugar libre: acordá otro día'}</span></p><button class="ln" data-avi="${f}|${i}">${a.ok ? 'Avisado' : 'Avisar'}</button></div>`).join('')}</div><button class="ok" data-z>Listo</button>`); }
const refresca = () => { if (!HO || !sirve(HO)) HO = mejor(); pinta(); };

/* ---------- ventanas ---------- */
const dl = $('dl'), ab = h => { dl.innerHTML = '<div class="in">' + h + '</div><button class="x0" data-z aria-label="Cerrar">✕</button>'; dl.open || dl.showModal(); dl.scrollTop = 0; const t = $('dh'); t.tabIndex = -1; t.focus({ preventScroll: true }); }, ce = () => dl.close(); let rel = 0; dl.addEventListener('close', () => clearInterval(rel));
function cuenta() { const n = X.tipo == 'c' ? X.van : 1, b = X.tipo == 'c' ? CLUB.clase[X.van] * n : X.tipo == 'p' ? CLUB.precio(X.h) / 4 : CLUB.precio(X.h); X.to = b + CLUB.extras.reduce((s, e) => s + (X.ex[e.id] || 0) * e.p, 0); if (X.tipo == 'p') X.q = 1; X.pg = X.to * X.q; const v = X.rep ? 4 : 1; for (const [i, q] of [['q5', .5], ['q1', 1], ['q2', .25]]) if ($(i)) $(i).textContent = pesos(X.to * q * v); for (const e of CLUB.extras) if ($('o' + e.id)) $('o' + e.id).textContent = X.ex[e.id] || 0; if ($('pag')) $('pag').textContent = 'Ir a pagar ' + pesos(X.pg * v); }
function ficha() {
  const s = Club.semanas(F, HO, C), malas = s.filter(x => !x.ok), li_ = Club.limite(F, HO), tarde = li_ < new Date(), pa = M == 'p' && Club.partido(F, HO, C);
  X = { tipo: M, f: F, h: HO, c: C, pr: M == 'c' ? prof().n : '', ex: {}, van: 1, q: M == 'p' ? 1 : .5, rep: 0, det: pa ? pa.cat : '' };
  ab(`<h2 id="dh">${M == 'c' ? 'Clase con ' + X.pr : M == 'p' ? 'Te sumás al partido' : `Cancha <b>${C}</b>`}</h2><p>${largo(F)}, ${HO} a ${fin(HO)}${M != 'j' ? ', cancha ' + C : ''}${pa ? '<br>Nivel ' + pa.cat + '. ' + (pa.faltan == 1 ? 'Falta 1 jugador.' : 'Faltan 2 jugadores.') : ''}</p>
<form id="fr" novalidate class="in" style="padding:0">${M == 'c' ? `<fieldset><legend>¿Cuántos van?</legend>${[1, 2, 3, 4].map(n => `<label class="op"><input type="radio" name="van" value="${n}" ${n == 1 ? 'checked' : ''}>${n == 1 ? 'Solo yo' : 'Somos ' + n}<b>${pesos(CLUB.clase[n])}${n > 1 ? ' c/u' : ''}</b></label>`).join('')}</fieldset>` : ''}
<label>Nombre<input type="text" id="nom" maxlength="60" autocomplete="name" required value="${es(Club.E.nom)}"></label><label>WhatsApp<input type="tel" id="tel" maxlength="20" autocomplete="tel" required placeholder="11 5555 5555" value="${es(Club.E.tel)}"></label><p class="no">Lo usamos solo para mandarte el código y los avisos. Los turnos se reservan únicamente por esta página.</p>
${M == 'p' ? '' : `<fieldset><legend>¿Cuánto pagás ahora?</legend><label class="op"><input type="radio" name="q" value=".5" checked>Seña del 50%<b id="q5"></b></label><label class="op"><input type="radio" name="q" value="1">Todo<b id="q1"></b></label>${M == 'j' ? '<label class="op"><input type="radio" name="q" value=".25">Mi parte, somos 4<b id="q2"></b></label>' : ''}</fieldset>`}
${CLUB.extras.map(e => `<div class="ex"><p>${e.n}, ${pesos(e.p)}<small>${e.d}</small></p><button type="button" data-ex="${e.id}|-1" aria-label="Sacar ${e.n}">−</button><output id="o${e.id}">0</output><button type="button" data-ex="${e.id}|1" aria-label="Sumar ${e.n}">+</button></div>`).join('')}
${M == 'j' ? `<label class="op" ${malas.length ? 'style="color:var(--s);cursor:default"' : ''}><input type="checkbox" id="rep" ${malas.length ? 'disabled' : ''}><span>Turno fijo, 4 semanas<br><small class="no">${malas.length ? 'El ' + largo(malas[0].f).toLowerCase() + ' esa cancha ya está ocupada' : 'Mismo día, hora y cancha'}</small></span></label>` : ''}
<p class="reg">${tarde ? `Faltan menos de ${CLUB.cancelar} horas para este turno: si cancelás, la seña no se devuelve.` : `Si cancelás hasta ${CLUB.cancelar} horas antes, te devolvemos lo que pagaste. Tenés tiempo hasta el <b>${cuando(li_)}</b>. Después, la seña queda para el club.`} Si llueve y el club cierra, tu turno pasa a otro día.</p><p class="no">Es una demostración: los precios son de ejemplo, no se reserva de verdad y tus datos quedan solo en este equipo.</p>
<label class="op"><input type="checkbox" id="acu"><span>Leí y acepto la regla de cancelación</span></label>
<div class="pie"><p class="er" id="er" role="alert" hidden></p><button class="ok" id="pag">Ir a pagar</button></div></form>`); cuenta();
}
function pago() {
  let s = CLUB.guardar * 60; const v = X.rep ? 4 : 1; ab(`<h2 id="dh">Pagás ${pesos(X.pg * v)}</h2><p>En la página real, acá se abre Mercado Pago con la cuenta del club.</p><p class="no">Te guardamos la cancha <b id="ct">${f2(CLUB.guardar)}:00</b> minutos. Si no pagás, se libera.</p><button class="ok" data-si>Simular pago aprobado</button><button class="ln" data-no>Simular pago rechazado</button><p class="er" id="er" role="alert" hidden></p>`);
  clearInterval(rel); rel = setInterval(() => { if (--s < 0) { ce(); return; } $('ct').textContent = f2(s / 60 | 0) + ':' + f2(s % 60); }, 1000);
}
function salio() { clearInterval(rel); const L = Club.reserva({ ...X, fechas: X.rep ? Club.semanas(X.f, X.h, X.c).map(s => s.f) : [X.f] }), t = L[0], v = L.length; DF = X.f; C = null; enfoca(0); pinta(); ab(`<h2 id="dh">${X.tipo == 'p' ? 'Estás adentro' : 'La cancha es tuya'}</h2><p class="cg">Código del turno<b class="co">${t.id}</b></p><p>${v > 1 ? 'Cuatro ' + (/s$/.test(DL[dF(X.f).getDay()]) ? DL[dF(X.f).getDay()].toLowerCase() : DL[dF(X.f).getDay()].toLowerCase() + 's') + ' desde el ' + largo(X.f).split(' ')[1] : largo(X.f)}, ${X.h} a ${fin(X.h)}, cancha ${X.c}${X.pr ? ', con ' + X.pr : ''}</p><p class="no">Pagaste ${pesos(X.pg * v)}${X.pg < X.to ? '. Quedan ' + pesos((X.to - X.pg) * v) + ' para pagar en el club' : ''}. En la página real, este mensaje también llega por WhatsApp.</p><button class="ok" data-gru="${t.id}">Avisarle al grupo</button><a class="ln" href="${agenda(t)}" target="_blank" rel="noopener">Guardar en el calendario</a><button class="ln" data-z>Listo</button>`); }
const baja = q => { $(q).scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); };
const cambia = fn => { fn(); if (!HO || !sirve(HO)) HO = mejor(); pinta(); };
document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (!b) { if (e.target == dl) ce(); return; } const d = b.dataset;
  if (d.a) cajon(AB == d.a ? null : d.a, 1); else if (b.id == 'ver') { C = null; enfoca(0); pinta(); } else if (b.id == 'lim') limpio(1); else if ('z' in d) ce(); else if (b.id == 'mj' || b.id == 'mc' || b.id == 'mp') { cambia(() => { M = b.id[1]; C = null; enfoca(0); }); cajon(M == 'c' ? 'pro' : null, 1); }
  else if (d.p) { cambia(() => { PR = +d.p; }); cajon('dia', 1); } else if (d.f) { cambia(() => { F = d.f; }); cajon('hor', 1); } else if (d.h) { HO = d.h; pinta(); cajon(null, 1); }
  else if (d.w) { const h = d.w; ab(`<h2 id="dh">${Club.E.es.includes(F + h) ? 'Ya estás en la lista' : 'Está completo'}</h2><p>${largo(F)}, ${h}</p><p class="no">Si se libera una cancha, te avisamos.</p><button class="ok" data-w2="${F + h}">${Club.E.es.includes(F + h) ? 'Ya no me avises' : 'Avisame si se libera'}</button>`); }
  else if (d.w2) { const s = Club.espera(d.w2.slice(0, 10), d.w2.slice(10)); if (dl.open) { if (s) ab(`<h2 id="dh">Listo, quedaste anotado</h2><p class="no">Lo ves en Mis turnos. En la página real el aviso llega por WhatsApp.</p><button class="ok" data-z>Entendido</button>`); else ce(); } pinta(); }
  else if (d.irh) { M = 'j'; F = d.irh.slice(0, 10); HO = d.irh.slice(10); C = null; pinta(); aCanchas(); }
  else if (d.x) { const t = Club.E.t.find(t => t.id == d.x), v = Club.devuelve(t), g = v == t.pg; ab(`<h2 id="dh">¿Cancelás el turno?</h2><p>${largo(t.f)}, ${t.h} a ${fin(t.h)}, cancha ${t.c}</p><p>${g ? `Estás a tiempo: te devolvemos ${pesos(v)}.` : `Faltan menos de ${CLUB.cancelar} horas: la seña queda para el club${v ? ` y te devolvemos ${pesos(v)}` : ''}.`}</p><button class="ok" data-y="${t.id}">Sí, cancelar</button><button class="ln" data-z>No, lo dejo</button>`); }
  else if (d.y) { const t = Club.cancela(d.y); refresca(); ab(`<h2 id="dh">Turno cancelado</h2><p>${t ? largo(t.f) + ', ' + t.h + ', cancha ' + t.c : ''}</p><p>${t && t.dv ? `Te devolvemos ${pesos(t.dv)}. En la página real vuelve por Mercado Pago.` : 'La seña quedó para el club.'}</p><button class="ok" data-z>Entendido</button>`); }
  else if (d.gru) comparte(paraGrupo(Club.E.t.find(t => t.id == d.gru)), b);
  else if (d.df) { DF = d.df; club(); corre('cdi'); } else if (d.vc) { VC = +d.vc; club(); } else if (d.tc) verTurno(d.tc); else if (d.ln) { const [h, c] = d.ln.split('|'); verCierra(h, +c); } else if (d.cie) { const [h, c, m] = d.cie.split('|'); Club.anota({ f: DF, h, c: +c, nom: m == 'Otro motivo' ? 'Cerrada' : m, tel: '', to: 0, pg: 0 }); ce(); refresca(); }
  else if (d.cob) { const v = Club.cobra(d.cob); pinta(); verTurno(d.cob, v ? 'Cobraste ' + pesos(v) + '.' : ''); } else if (d.des) { Club.descobra(d.des); pinta(); verTurno(d.des); }
  else if (d.mov) verMover(d.mov); else if (d.md) verMover(MV.id, d.md); else if (d.ma) { const [h, c] = d.ma.split('|'); MV.a = [h, +c]; for (const x of dl.querySelectorAll('[data-ma]')) x.setAttribute('aria-pressed', x == b); $('mok').disabled = false; $('mok').textContent = `Mover al ${largo(MV.f).toLowerCase()}, ${h}, cancha ${c}`; }
  else if (b.id == 'mok') { if (Club.mueve(MV.id, MV.f, ...MV.a)) { refresca(); verTurno(MV.id, 'Listo, quedó en el lugar nuevo.'); } else { verMover(MV.id, MV.f); $('er').hidden = false; $('er').textContent = 'Ese lugar se acaba de ocupar. Elegí otro.'; } }
  else if (d.rec) { const t = Club.busca(d.rec); comparte(`Hola ${t.nom.split(' ')[0]}, te recordamos tu turno del ${largo(t.f).toLowerCase()} a las ${t.h} en Lasaigues Padel Unicenter, cancha ${t.c}.${t.pg < t.to ? ' Quedan ' + pesos(t.to - t.pg) + ' para pagar en el club.' : ''}`, b).then(si => { if (si) { Club.dato(d.rec).re = 1; Club.guarda(); } }); }
  else if (d.bor) { Club.borra(d.bor); ce(); refresca(); } else if (b.id == 'avs') verAvisos(); else if (b.id == 'llsi') { Club.cierra(DF); refresca(); (Club.E.av[DF] || []).length ? verAvisos() : ce(); }
  else if (d.avi) { const [f, i] = d.avi.split('|'), a = Club.E.av[f][i]; comparte(`Hola ${a.nom.split(' ')[0]}, hoy cerramos por lluvia. ${a.a ? `Tu turno de las ${a.h} pasa al ${largo(a.a.f).toLowerCase()} a las ${a.a.h}, cancha ${a.a.c}.` : 'Te llamamos para darte otro día.'}`).then(si => { if (si) { a.ok = 1; Club.guarda(); club(); b.textContent = 'Avisado'; } }); }
  else if (d.c) { if (performance.now() - movio > 250) { cajon(); elige(+d.c); } }
  else if (b.id == 'llu') { if (Club.E.ll[DF]) { Club.abre(DF); refresca(); } else verLluvia(); } else if (b.id == 'vol') aCanchas();
  else if (b.id == 'seg') ficha(); else if (b.id == 'ir') baja('mis'); else if (b.id == 'ic') { baja('clu'); corre('cdi'); }
  else if (d.ex) { const [i, n] = d.ex.split('|'), x = CLUB.extras.find(x => x.id == i); X.ex[i] = tope((X.ex[i] || 0) + +n, 0, x.max); cuenta(); }
  else if ('si' in d) salio(); else if ('no' in d) { $('er').hidden = false; $('er').textContent = 'El pago no salió. La cancha sigue guardada: probá con otro medio.'; }
});
addEventListener('keydown', e => { if (fase != 'adentro' || dl.open) return; if (V.lim) { limpio(0); $('lim').focus({ preventScroll: true }); } else if (e.key == 'Escape' && AB) cajon(null, 1); });
document.addEventListener('input', e => { const i = e.target; if (i.id == 'nom' || i.id == 'tel') { Club.E[i.id] = i.value; Club.guarda(); $('er').hidden = true; } else if (i.name == 'van') { X.van = +i.value; cuenta(); } else if (i.name == 'q') { X.q = +i.value; cuenta(); } else if (i.id == 'acu') $('er').hidden = true; else if (i.id == 'rep') { X.rep = +i.checked; cuenta(); } });
document.addEventListener('submit', e => { e.preventDefault(); const n = $('nom').value.trim(), t = $('tel').value.trim(), x = $('er'); Club.E.nom = n; Club.E.tel = t; x.hidden = true; if (!n || t.replace(/\D/g, '').length < 8) { x.hidden = false; x.textContent = n ? 'Revisá el WhatsApp: faltan números.' : 'Falta tu nombre.'; { const c = $(n ? 'tel' : 'nom'); c.focus({ preventScroll: true }); c.scrollIntoView({ block: 'center' }); } return; } if (!$('acu').checked) { x.hidden = false; x.textContent = 'Marcá que aceptás la regla de cancelación.'; $('acu').focus({ preventScroll: true }); $('acu').scrollIntoView({ block: 'center' }); return; } Club.guarda(); pago(); });

/* ---------- arranque ---------- */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; scrollTo(0, 0);
F = iso(new Date()); if (!mejor()) F = masDias(F, 1); HO = mejor(); fmt = ''; mide(1); pinta();
let tm = 0; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(() => { mide(); club(); }, 120); });
window.__v = V; V.kDe = kDe; V.letras = () => { Pintado.borra(); letras(); dibuja(); }; V.pon = k => { V.k = k; V.meta = V.vl = null; V.vel = 0; dibuja(); }; V.px = c => [[-10, -5], [10, -5], [10, 5], [-10, 5]].map(([a, b]) => px(P, PO[c][0] + a, PO[c][1] + b)); V.fin = () => { if (fase != 'adentro') { pasa('vuela'); llega(); } else scrollTo(0, 0); };
}
