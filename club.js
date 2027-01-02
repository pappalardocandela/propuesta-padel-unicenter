// Datos de ejemplo y reglas del club. Todo lo que cambia de un club a otro está acá.
const CLUB = {
  minutos: 90, cancelar: 24, guardar: 10,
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
  let E = { t: [], nom: '', tel: '', es: [], ll: {}, an: [], mo: {}, av: {} };
  // Lo guardado en el equipo se revisa antes de usarlo: si algo está roto o adulterado se descarta, y nada que parezca código pasa a la pantalla
  const limpia = (v, n = 0) => typeof v == 'string' ? v.replace(/[<>"`]/g, '').slice(0, 160) : typeof v == 'number' ? (isFinite(v) ? v : 0) : typeof v == 'boolean' ? v : !v || n > 6 ? null : Array.isArray(v) ? v.slice(0, 3000).map(x => limpia(x, n + 1)) : typeof v == 'object' ? Object.fromEntries(Object.entries(v).slice(0, 3000).map(([a, b]) => [limpia(a), limpia(b, n + 1)])) : null;
  const esObj = v => !!v && typeof v == 'object' && !Array.isArray(v), DIA = /^\d{4}-\d\d-\d\d$/, lugar = t => esObj(t) && DIA.test(t.f) && CLUB.horas.includes(t.h) && [1, 2, 3, 4].includes(t.c), txt = s => typeof s == 'string' ? s : '';
  const turnoOk = L => (Array.isArray(L) ? L : []).filter(lugar).map(t => ({ ...t, id: String(t.id || ''), to: +t.to || 0, pg: +t.pg || 0, ...Object.fromEntries(['nom', 'tel', 'det', 'pr', 'tipo'].filter(k => k in t).map(k => [k, txt(t[k])])) }));
  const revisa = G => { if (!esObj(G)) return {}; G = limpia(G); const R = { t: turnoOk(G.t), nom: txt(G.nom), tel: txt(G.tel), es: (Array.isArray(G.es) ? G.es : []).filter(x => typeof x == 'string' && DIA.test(x.slice(0, 10)) && CLUB.horas.includes(x.slice(10))), ll: Object.fromEntries(Object.entries(esObj(G.ll) ? G.ll : {}).filter(([k]) => DIA.test(k))) };
    if (Array.isArray(G.te)) R.te = G.te.filter(x => typeof x == 'string' && DIA.test(x.slice(0, 10)) && CLUB.horas.includes(x.slice(10, 15)) && /^[1-4]$/.test(x.slice(15)));
    R.an = turnoOk(G.an); R.mo = Object.fromEntries(Object.entries(esObj(G.mo) ? G.mo : {}).filter(([k, m]) => /^\d{4}-\d\d-\d\d\|\d\d:\d\d\|[1-4]$/.test(k) && esObj(m) && (!m.f || lugar(m))));
    R.av = Object.fromEntries(Object.entries(esObj(G.av) ? G.av : {}).filter(([k, l]) => DIA.test(k) && Array.isArray(l)).map(([k, l]) => [k, l.filter(esObj).map(a => ({ ...a, nom: txt(a.nom), tel: txt(a.tel), h: txt(a.h), a: lugar(a.a) ? a.a : null }))]));
    return R; };
  try { E = { ...E, ...revisa(JSON.parse(localStorage.getItem(KEY) || '{}')) }; } catch (e) { }
  if (E.te) { E.an.push(...E.te.map((k, i) => ({ id: 'v' + i, f: k.slice(0, 10), h: k.slice(10, 15), c: +k.slice(15), nom: 'Cerrada', tel: '', to: 0, pg: 0 }))); delete E.te; } // versión anterior
  const guarda = () => { try { localStorage.setItem(KEY, JSON.stringify(E)); } catch (e) { } };
  const relee = () => { try { const s = localStorage.getItem(KEY); if (s) E = { ...E, ...revisa(JSON.parse(s)) }; } catch (e) { } }; // lo que se guardó desde otra pestaña
  const mio = (f, h, c) => E.t.find(t => t.ok && t.f == f && t.h == h && t.c == c);
  const paso = (f, h) => momento(f, h) < new Date();
  const base = (f, h, c) => azar(f + h + 'c' + c) < (h >= '18:00' ? .58 : .3);
  // Los turnos de ejemplo salen siempre iguales. Lo que el club les cambia (cobrar, mover) se guarda aparte, en E.mo, con la clave del lugar original.
  const NOM = ['Martín', 'Lucas', 'Sofía', 'Julián', 'Carla', 'Diego', 'Valeria', 'Nicolás', 'Paula', 'Federico', 'Agustina', 'Gonzalo', 'Romina', 'Ignacio', 'Florencia', 'Hernán'], APE = ['Sosa', 'Ferrari', 'Acosta', 'Medina', 'Rossi', 'Benítez', 'Molina', 'Castro', 'Ibarra', 'Peralta', 'Vega', 'Luna', 'Ojeda', 'Rivas'];
  const abierto = (f, h, c) => { const a = azar(f + h + 'p' + c); return a < .5 ? { faltan: a < .2 ? 2 : 1, cat: CLUB.categorias[azar(f + h + 'k' + c) * CLUB.categorias.length | 0] } : null; };
  const clave = (f, h, c) => { for (const k in E.mo) { const m = E.mo[k]; if (m.f == f && m.h == h && m.c == c) return k; } const k = f + '|' + h + '|' + c; return base(f, h, c) && !(E.mo[k] && E.mo[k].f) ? k : null; };
  const anotado = (f, h, c) => E.an.find(t => t.f == f && t.h == h && t.c == c);
  const partido = (f, h, c) => { const k = clave(f, h, c); return k && !anotado(f, h, c) ? abierto(...k.split('|')) : null; }; // partido armado por otros, al que le falta gente
  const estado = (f, h, c) => mio(f, h, c) ? 'mia' : E.ll[f] ? 'cerrada' : anotado(f, h, c) ? 'telefono' : clave(f, h, c) ? 'ocupada' : 'libre';
  // el turno que hay en un lugar, como lo ve el club: quién, teléfono, total, pagado
  const turno = (f, h, c) => {
    const m = mio(f, h, c), a = anotado(f, h, c), yo = { nom: E.nom || 'Sin nombre', tel: E.tel || '' };
    if (m && m.tipo != 'p') return { id: 'm:' + m.id, f, h, c, ...yo, to: m.to, pg: m.pg, det: m.pr ? 'Clase con ' + m.pr : '', pr: m.pr, cod: m.id, re: m.re };
    if (a) return { id: 'a:' + a.id, f, h, c, nom: a.nom || 'Cerrada', tel: '', to: a.to, pg: a.pg, det: '', re: a.re, ce: 1 };
    const k = clave(f, h, c); if (!k) return m ? { id: 'm:' + m.id, f, h, c, ...yo, to: m.to, pg: m.pg, det: 'Partido', cod: m.id, re: m.re } : null;
    const [f0, h0, c0] = k.split('|'), o = E.mo[k] || {}, p = abierto(f0, h0, c0), to = CLUB.precio(h0), z = azar(k + 'z'), pas = paso(f0, h0), fa = p ? p.faltan - (m ? 1 : 0) : 0, ya = p ? to * (4 - p.faltan) / 4 : pas ? (z < .9 ? to : to / 2) : z < .3 ? to : to / 2;
    const pg = o.pg != null ? o.pg : ya; return { id: 'e:' + k, f, h, c, nom: NOM[azar(k + 'n') * NOM.length | 0] + ' ' + APE[azar(k + 'a') * APE.length | 0], tel: '11 5555 ' + String(1000 + (azar(k + 't') * 8999 | 0)), to: to + (m ? m.to - to / 4 : 0), pg: m ? Math.min(pg, to * 3 / 4) + m.pg : pg, det: p ? 'Partido' + (fa > 0 ? (fa == 1 ? ', falta 1' : ', faltan ' + fa) : ' completo') + (m ? '. Se sumó ' + yo.nom : '') : '', re: o.re };
  };
  const turnos = f => CLUB.horas.flatMap(h => [1, 2, 3, 4].map(c => turno(f, h, c)).filter(t => t && !t.ce)), cerradas = f => E.an.filter(t => t.f == f);
  const busca = id => { const [q, r] = [id[0], id.slice(2)]; let l; if (q == 'm') l = E.t.find(t => t.id == r); else if (q == 'a') l = E.an.find(t => t.id == r); else { const o = E.mo[r], [f, h, c] = r.split('|'); l = o && o.f ? o : { f, h, c: +c }; } return l && turno(l.f, l.h, l.c); };
  const dato = id => id[0] == 'm' ? E.t.find(t => t.id == id.slice(2)) : id[0] == 'a' ? E.an.find(t => t.id == id.slice(2)) : (E.mo[id.slice(2)] = E.mo[id.slice(2)] || {});
  const cobra = id => { const t = busca(id); if (!t || t.pg >= t.to) return 0; const d = dato(id), v = t.to - t.pg; d.an = d.pg ?? null; d.pg = id[0] == 'e' ? CLUB.precio(id.slice(2).split('|')[1]) : d.to; guarda(); return v; };
  const descobra = id => { const d = dato(id); if (!('an' in d)) return; if (d.an == null) delete d.pg; else d.pg = d.an; delete d.an; guarda(); };
  // ¿puede ir este turno a ese lugar? Se vuelve a mirar en el momento de guardar: nunca se pisa otro turno
  const entra = (t, f, h, c) => !paso(f, h) && estado(f, h, c) == 'libre' && (!t.pr || profeLibre(CLUB.profes.find(p => p.n == t.pr), f, h));
  const mueve = (id, f, h, c, llu) => { const t = busca(id); if (!t || !entra(t, f, h, c)) return false; const m = mio(t.f, t.h, t.c); if (id[0] == 'e' && m) Object.assign(m, { f, h, c }, llu ? { mv: t.f } : {}); Object.assign(dato(id), { f, h, c, re: 0 }, llu ? { mv: t.f } : {}); guarda(); return true; };
  const anota = P => { if (paso(P.f, P.h) || estado(P.f, P.h, P.c) != 'libre') return null; const t = { ...P, id: codigo() }; E.an.push(t); guarda(); return 'a:' + t.id; };
  const borra = id => { E.an = E.an.filter(t => 'a:' + t.id != id); guarda(); };
  // Lluvia: cada turno que falta jugar va al primer día con lugar a la misma hora, y si se puede en la misma cancha
  const destino = t => { for (const igual of [1, 0]) for (let i = 1; i < 15; i++) { const f = masDias(t.f, i); for (const h of igual ? [t.h] : CLUB.horas) for (const c of [t.c, 1, 2, 3, 4]) if (entra(t, f, h, c)) return { f, h, c }; } return null; };
  const cierra = f => { const L = turnos(f).filter(t => !paso(f, t.h)).map(t => { const a = destino(t); if (a) mueve(t.id, a.f, a.h, a.c, 1); return { nom: t.nom, tel: t.tel, h: t.h, c: t.c, a, ok: 0 }; }); E.ll[f] = 1; E.av[f] = [...(E.av[f] || []), ...L]; guarda(); return L; };
  const abre = f => { delete E.ll[f]; guarda(); };
  const libres = (f, h) => [1, 2, 3, 4].filter(c => estado(f, h, c) == 'libre');
  const partidos = (f, h) => [1, 2, 3, 4].filter(c => estado(f, h, c) == 'ocupada' && partido(f, h, c));
  const profeLibre = (p, f, h) => p.h.includes(h) && !E.t.some(t => t.ok && t.f == f && t.h == h && t.pr == p.n);
  const semanas = (f, h, c) => [0, 7, 14, 21].map(n => masDias(f, n)).map(d => ({ f: d, ok: estado(d, h, c) == 'libre' }));
  const codigo = () => { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 5; i++)s += a[Math.random() * a.length | 0]; return s; };
  const reserva = P => { const L = P.fechas.map(f => ({ f, h: P.h, c: P.c, to: P.to, pg: P.pg, pr: P.pr || '', tipo: P.tipo, det: P.det || '', van: P.van || 1, id: codigo(), ok: 1 })); E.t.push(...L); guarda(); return L; };
  // Cancelar: hasta 24 horas antes se devuelve todo. Después, la seña (la mitad del turno) queda para el club
  const limite = (f, h) => new Date(momento(f, h) - CLUB.cancelar * 36e5);
  const devuelve = t => new Date() <= limite(t.f, t.h) ? t.pg : Math.max(0, t.pg - t.to / 2);
  const cancela = id => { const t = E.t.find(t => t.id == id); if (!t || !t.ok || paso(t.f, t.h)) return null; t.dv = devuelve(t); t.ok = 0; guarda(); return t; };
  const espera = (f, h) => { const k = f + h, i = E.es.indexOf(k); i < 0 ? E.es.push(k) : E.es.splice(i, 1); guarda(); return i < 0; };
  return { get E() { return E; }, guarda, relee, mio, paso, partido, estado, libres, partidos, profeLibre, semanas, reserva, espera, limite, devuelve, cancela, turno, turnos, cerradas, busca, dato, cobra, descobra, entra, mueve, anota, borra, cierra, abre };
})();
