// Datos de ejemplo y reglas del club. Todo lo que cambia de un club a otro está acá.
const CLUB = {
  minutos: 90, cancelar: 12, guardar: 10,
  horas: ['08:00', '09:30', '11:00', '12:30', '14:00', '15:30', '17:00', '18:30', '20:00', '21:30'],
  precio: h => h >= '18:00' ? 44000 : 36000,
  extras: [{ id: 'pa', n: 'Paleta', d: 'alquiler por el turno', p: 6000, max: 4 }, { id: 'pe', n: 'Tubo de pelotas', d: 'tres pelotas nuevas', p: 14000, max: 3 }],
  clase: { 1: 48000, 2: 28000, 3: 21000, 4: 17000 }, // por persona, según cuántos van
  profes: [
    { n: 'Tomás', d: 'arranca de cero', h: ['08:00', '09:30', '11:00', '17:00', '18:30', '20:00'] },
    { n: 'Lucía', d: 'nivel medio', h: ['09:30', '11:00', '15:30', '18:30', '20:00'] },
    { n: 'Bruno', d: 'competencia', h: ['14:00', '17:00', '18:30', '20:00', '21:30'] }],
  categorias: ['7ma', '6ta', '5ta', 'mixto, 7ma', 'mixto, 6ta'],
  // hora en que sale y se pone el sol en Buenos Aires, mes por mes
  sol: [[5.8, 20.1], [6.3, 19.8], [6.75, 19.1], [7.1, 18.4], [7.5, 17.9], [7.9, 17.8], [8, 18], [7.6, 18.35], [6.9, 18.7], [6.2, 19.1], [5.7, 19.6], [5.5, 20]]
};
const f2 = n => String(n).padStart(2, '0'), iso = d => d.getFullYear() + '-' + f2(d.getMonth() + 1) + '-' + f2(d.getDate());
const dF = s => { const [a, b, c] = s.split('-'); return new Date(a, b - 1, c); };
const DC = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], DL = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const largo = s => { const d = dF(s); return DL[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1); };
const momento = (f, h) => { const d = dF(f), [a, b] = h.split(':'); d.setHours(a, b); return d; };
const fin = h => { const [a, b] = h.split(':'), t = a * 60 + +b + CLUB.minutos; return f2((t / 60 | 0) % 24) + ':' + f2(t % 60); };
const masDias = (f, n) => { const d = dF(f); d.setDate(d.getDate() + n); return iso(d); };
const pesos = n => '$\u00a0' + Math.round(n).toLocaleString('es-AR');
const esNoche = (f, h) => { const [sale, pone] = CLUB.sol[dF(f).getMonth()], [a, b] = h.split(':'), m = +a + b / 60 + CLUB.minutos / 120; return m < sale + .2 || m > pone - .2; };
// azar fijo: el mismo día y horario da siempre lo mismo
const azar = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ h >>> 15) >>> 0) / 4294967296; };

const Club = (() => {
  const KEY = 'prendida-v1';
  let E = { t: [], nom: '', tel: '', es: [], ll: {}, te: [] };
  try { E = { ...E, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { }
  const guarda = () => { try { localStorage.setItem(KEY, JSON.stringify(E)); } catch (e) { } };
  const mio = (f, h, c) => E.t.find(t => t.ok && t.f == f && t.h == h && t.c == c);
  const paso = (f, h) => momento(f, h) < new Date();
  const base = (f, h, c) => azar(f + h + 'c' + c) < (h >= '18:00' ? .58 : .3);
  const telefono = (f, h, c) => E.te.includes(f + h + c);
  const partido = (f, h, c) => { // partido armado por otros, al que le falta gente
    if (!base(f, h, c) || telefono(f, h, c)) return null; const a = azar(f + h + 'p' + c);
    return a < .5 ? { faltan: a < .2 ? 2 : 1, cat: CLUB.categorias[azar(f + h + 'k' + c) * CLUB.categorias.length | 0] } : null;
  };
  const estado = (f, h, c) => mio(f, h, c) ? 'mia' : E.ll[f] ? 'cerrada' : telefono(f, h, c) ? 'telefono' : base(f, h, c) ? 'ocupada' : 'libre';
  const libres = (f, h) => [1, 2, 3, 4].filter(c => estado(f, h, c) == 'libre');
  const partidos = (f, h) => [1, 2, 3, 4].filter(c => estado(f, h, c) == 'ocupada' && partido(f, h, c));
  const profeLibre = (p, f, h) => p.h.includes(h) && !E.t.some(t => t.ok && t.f == f && t.h == h && t.pr == p.n);
  const semanas = (f, h, c) => [0, 7, 14, 21].map(n => masDias(f, n)).map(d => ({ f: d, ok: estado(d, h, c) == 'libre' }));
  const limite = (f, h) => new Date(momento(f, h) - CLUB.cancelar * 36e5);
  const devuelve = t => new Date() <= limite(t.f, t.h) ? t.pg : Math.max(0, t.pg - t.to / 2);
  const codigo = () => { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 5; i++)s += a[Math.random() * a.length | 0]; return s; };
  const reserva = P => { const L = P.fechas.map(f => ({ f, h: P.h, c: P.c, to: P.to, pg: P.pg, pr: P.pr || '', tipo: P.tipo, det: P.det || '', id: codigo(), ok: 1 })); E.t.push(...L); guarda(); return L; };
  const cancela = id => { const t = E.t.find(t => t.id == id); t.dv = devuelve(t); t.ok = 0; guarda(); return t; };
  const cambiaPorLluvia = (id, f, h, c) => { const t = E.t.find(t => t.id == id); Object.assign(t, { f, h, c }); guarda(); };
  const espera = (f, h) => { const k = f + h, i = E.es.indexOf(k); i < 0 ? E.es.push(k) : E.es.splice(i, 1); guarda(); return i < 0; };
  const llamado = (f, h, c) => { const k = f + h + c, i = E.te.indexOf(k); i < 0 ? E.te.push(k) : E.te.splice(i, 1); guarda(); };
  const lluvia = f => { E.ll[f] = !E.ll[f]; if (!E.ll[f]) delete E.ll[f]; guarda(); return !!E.ll[f]; };
  return { get E() { return E; }, guarda, mio, paso, partido, estado, libres, partidos, profeLibre, semanas, limite, devuelve, reserva, cancela, cambiaPorLluvia, espera, llamado, lluvia };
})();
