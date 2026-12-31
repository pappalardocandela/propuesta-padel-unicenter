// La filmación de la entrada, manejada con el dedo. Son dos videos iguales, uno de ida y otro de vuelta: siempre se está
// reproduciendo un video de verdad (que es lo que un celular hace mejor) y lo que cambia con el dedo es la velocidad.
const Rollo = window.Rollo = (() => {
  const ida = document.getElementById('vi'), vta = document.getElementById('vr'), DUR = CLA.cua / 60, SAF = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg/.test(navigator.userAgent), tope = (x, a, b) => Math.min(b, Math.max(a, x));
  let act = ida, cam = 0, tasa = 0, tt = 0, tm = 0, tp = 0, bloq = false; const li = new Map([[ida, 0], [vta, 0]]), url = new Map(); let sua = 0, ta = 0, med = null, con = null, tv = 0, hz = 8, vr = 0;
  const F = { DUR, meta: 0, cambios: [], hay: v => !!li.get(v == 'vta' ? vta : ida) };
  F.pos = () => act == ida ? ida.currentTime : DUR - vta.currentTime;
  const pon = (v, t) => { v.currentTime = tope(v == ida ? t + .004 : DUR - t - .004, .001, DUR - .008); };
  F.carga = (q, blob) => new Promise((s, n) => { const v = q == 'vta' ? vta : ida; li.set(v, 0); url.get(v) && URL.revokeObjectURL(url.get(v)); if (!blob) { url.delete(v); v.removeAttribute('src'); v.load(); return s(); } const u = URL.createObjectURL(blob); url.set(v, u); v.src = u; v.load(); const ok = () => { li.set(v, 1); s(); }; v.addEventListener('loadeddata', ok, { once: true }); v.addEventListener('error', () => { li.set(v, 0); n(v.error); }, { once: true }); setTimeout(() => v.readyState > 0 && ok(), 2500); });
  // la filmación se puede empezar a ver mientras se termina de bajar. Devuelve null si este navegador no sabe
  F.flujo = tipo => new Promise(s => {
    const M = window.MediaSource; if (SAF || !M || !M.isTypeSupported(tipo)) return s(null);
    const ms = new M(), v = ida, u = URL.createObjectURL(ms), q = []; let sb = null, fin = 0, roto = 0; const mal = () => { roto = 1; };
    const sigue = () => { if (!sb || sb.updating || roto) return; try { if (q.length) sb.appendBuffer(q.shift()); else if (fin && ms.readyState == 'open') ms.endOfStream(); } catch (e) { mal(); } };
    li.set(v, 0); url.get(v) && URL.revokeObjectURL(url.get(v)); url.set(v, u); v.addEventListener('error', mal, { once: true }); v.addEventListener('loadeddata', () => { if (url.get(v) == u) li.set(v, 1); }, { once: true });
    ms.addEventListener('sourceopen', () => { try { sb = ms.addSourceBuffer(tipo); sb.addEventListener('updateend', sigue); sb.addEventListener('error', mal); } catch (e) { mal(); } s({ mete: c => { q.push(c); sigue(); }, fin: () => { fin = 1; sigue(); }, roto: () => roto, listo: () => !!li.get(v) }); }, { once: true });
    F.medio = 1; v.src = u; v.load();
  });
  F.hasta = () => { const b = ida.buffered; return b.length ? b.end(b.length - 1) : 0; };
  // deja la filmación quieta en un punto, con el video que va a hacer falta
  F.apresta = t => { const v = t > DUR / 2 && li.get(vta) ? vta : ida, a = act; for (const x of [ida, vta]) x.pause(); cam = 0; tasa = 0; act = v; F.meta = t; pon(v, t); v.classList.add('va'); if (a != v) setTimeout(() => act == v && a.classList.remove('va'), 120); };
  const frena = ya => { if (tasa) { tasa = 0; try { act.playbackRate = 0; } catch (e) { act.pause(); } } clearTimeout(tp); if (ya) act.pause(); else if (!act.paused) { const v = act; tp = setTimeout(() => tasa || v.pause(), 450); } };
  // qué momento de la filmación se está viendo de verdad en la pantalla (no el que dice el reproductor, que va hasta dos cuadros adelantado)
  F.visto = t => {
    const s = act == ida ? 1 : -1, dt = tope(t - tv, 0, 50); if (dt > 2) hz += (tope(dt, 4, 17) - hz) * .1; tv = t; const r = act.paused || !med || !med.vivo ? 0 : tasa; // recién cuando apareció el primer cuadro nuevo se cuenta que está andando
    const des = !act.paused && tasa && !(med && med.v == act && med.vivo); // ya corre pero todavía no avisó ningún cuadro
    const x = des ? F.pos() - s * .02 : med && med.v == act ? med.c + (r ? s * (tope(t + hz - med.te, 0, 60) / 1000 * r - .5 / 60) : 0) : F.pos() - s * .5 / 60;
    const an = con, va = des || r; if (con == null || Math.abs(x - con) > (va ? .35 : .12)) con = x; else { con += s * (des ? tasa : r) * dt / 1000; con += (x - con) * .22; if (va) con = s > 0 ? Math.max(con, an) : Math.min(con, an); } return con;
  };
  F.real = () => med && med.vivo ? Math.min(vr, tasa * 1.15) : tasa; // la velocidad con la que de verdad van pasando los cuadros
  F.frena = () => frena(1); let ur = 0, tu = 0; F.tasa = () => { const r = tasa || (performance.now() - tu < 700 ? ur : 0); return act == ida ? r : -r; }; // la última velocidad, aunque recién haya llegado al final
  const corre = (r, t) => {
    if (act.paused) { clearTimeout(tp); if (med) med.vivo = 0; tasa = r; tt = tm = t; act.playbackRate = r; act.play().catch(e => { if (e && e.name == 'NotAllowedError') bloq = true; }); }
    else if (!tasa || (Math.abs(r - tasa) / tasa > (SAF ? .22 : .07) && t - tt > (SAF ? 130 : 45))) { clearTimeout(tp); if (tasa < .5) tm = t; tasa = r; tt = t; act.playbackRate = r; }
  };
  // cambia de sentido: el otro video se para en el mismo cuadro y recién cuando ya se ve toma el lugar
  function cambia(v, p) {
    const a = act, t0 = performance.now(), n = ++cam; frena(1); let ok = false; const fin = () => { if (ok || n != cam) return; ok = true; v.classList.add('va'); act = v; tasa = 0; cam = 0; F.cambios.push(Math.round(performance.now() - t0)); requestAnimationFrame(() => requestAnimationFrame(() => act == v && a.classList.remove('va'))); };
    v.pause(); v.addEventListener('seeked', () => requestAnimationFrame(() => requestAnimationFrame(fin)), { once: true }); setTimeout(fin, 600); pon(v, p);
  }
  // un paso por cuadro de pantalla. solo: velocidad fija (botón); 0: sigue al dedo. toca: el dedo está apoyado
  F.paso = (t, solo, toca) => {
    const p = F.pos(), e = F.meta - p, q = Math.abs(e); if (cam) return p; if (q < .014) { frena(); return p; }
    const v = e > 0 ? ida : vta; if (bloq || !li.get(v)) { if (act != ida && li.get(ida) && !li.get(vta)) { cambia(ida, p); return p; } tasa && frena(1); if (!act.seeking) pon(act, p + tope(e, -.13, .13)); return p; }
    if (v != act) { if (q > .03 || solo) cambia(v, p); else frena(); return p; }
    // la velocidad cambia de a poco, sin tirones, y nunca se pasa del punto. Ya cerca de las canchas no frena: sigue de largo hasta el 3D
    const cru = F.meta >= DUR - .001 && e > 0, obj = solo || (cru ? tope(tasa || 1, 1, 1.5) : tope(q * (toca ? 6 : 3.4), .16, 2)), dt = tope((t - ta) / 1000, 0, .05); ta = t;
    sua = act.paused || !tasa ? (solo || Math.min(obj, F.impulso || .7)) : sua + (obj - sua) * (1 - Math.exp(-dt / (cru ? .3 : .11)));
    const lim = F.medio && act == ida ? Math.max(0, (F.hasta() - p - .12) * 4) : 9; if (lim < .16) { frena(); return p; } // si todavía se está bajando, no pasa de lo que ya llegó
    corre(Math.min(lim, solo || cru ? sua : Math.min(sua, Math.max(.16, q * 8))), t); ur = tasa; tu = performance.now(); F.impulso = 0; return p;
  };
  // el dedo empuja; nunca queda más adelante que "aire" segundos, así al soltar no sigue de largo
  F.mueve = (d, aire) => { const p = F.pos(); F.meta = tope(tope(F.meta + d, p - aire, p + aire), 0, DUR); if (d > 0 && F.meta > DUR - 1.1) F.meta = DUR; };
  F.suelta = d => { F.mueve(d, 1.5); if (F.meta > DUR - 1.1) F.meta = DUR; else if (F.meta < .55) F.meta = 0; };
  // para el medidor: cada cuánto aparece un cuadro nuevo mientras se mueve
  const N = { n: 0, huecos: 0, peor: 0 }; for (const v of [ida, vta]) if (v.requestVideoFrameCallback) { let u = 0; const f = (t, m) => { if (m && v == act) { const c = v == ida ? m.mediaTime : DUR - 1 / 60 - m.mediaTime; const te = m.expectedDisplayTime || t, q = med && med.v == v ? (te - med.te) / 1000 : 0; if (q > .003 && q < .2) vr += (tope(Math.abs(c - med.c) / q, 0, 2.5) - vr) * .3; else vr = tasa; med = { v, te, c, vivo: med && med.v == v ? med.vivo || Math.abs(c - med.c) > .004 : 0 }; } const g = t - u; if (u && v == act && !cam && tasa > .5 && t - tm > 160) { N.n++; if (g > 45) N.huecos++; N.peor = Math.max(N.peor, Math.round(g)); } u = t; v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); }
  F.destraba = () => { if (!bloq) return; bloq = false; for (const v of [ida, vta]) if (li.get(v) && v.paused) v.play().then(() => v.pause(), () => { bloq = true; }); };
  F.calidad = () => { const q = v => { try { const x = v.getVideoPlaybackQuality(); return [x.totalVideoFrames, x.droppedVideoFrames]; } catch (e) { return [0, 0]; } }, a = q(ida), b = q(vta); return { cuadros: a[0] + b[0], perdidos: a[1] + b[1], vueltas: F.cambios.length, cambioPeor: Math.max(0, ...F.cambios), trabado: bloq, enMarcha: N.n, huecos: N.huecos, huecoPeor: N.peor }; };
  return F;
})();
