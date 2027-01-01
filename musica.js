// "Minimal Techno 01", de Alejandro Magaña (A. M.), de Mixkit (licencia gratis, permite sitios web).
// Arranca solo si la persona la prende. Se arma con el recorrido: en el título suena como desde afuera del club;
// al cruzar las letras se abre y golpea entera; al llegar a las canchas baja un poco para dejar elegir tranquila.
{
const A = 2.31, B = 77.31; // el tema se repite igual cada 75 segundos: la vuelta no se nota
const bs = [...document.querySelectorAll('.mus')], lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), fa = (u, a, b) => lim((u - a) / (b - a));
let ac, ma, fi, gr, su, on = 0, cargando = 0, rl = 0;
const marca = t => bs.forEach(b => { b.setAttribute('aria-pressed', !!on); b.querySelector('span').textContent = t || (on ? 'Sacar música' : 'Poner música'); });
function sigue() { // cada tanto acomoda el sonido a la parte del recorrido
  if (!on || !su) return; const u = window.__v ? __v.u : 190, t = ac.currentTime, q = .12, ab = fa(u, 6, 58), de = fa(u, 176, 190);
  fi.frequency.setTargetAtTime(260 * (18000 / 260) ** (ab ** 1.5), t, q); gr.gain.setTargetAtTime(3 * (1 - ab), t, q); ma.gain.setTargetAtTime(document.hidden ? 0 : .34 + .70 * ab - .50 * de, t, q);
}
async function prende() {
  if (cargando) return; on = 1; if (!ac) {
    cargando = 1; marca('Cargando'); ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    ma = ac.createGain(); ma.gain.value = 0; ma.connect(ac.destination); gr = ac.createBiquadFilter(); gr.type = 'lowshelf'; gr.frequency.value = 110; gr.connect(ma); fi = ac.createBiquadFilter(); fi.type = 'lowpass'; fi.frequency.value = 260; fi.Q.value = .8; fi.connect(gr);
    try { const r = await fetch('m/minimal-techno-01.mp3'); if (!r.ok) throw 0; const d = await r.arrayBuffer(), b = await new Promise((s, n) => ac.decodeAudioData(d, s, n)); su = ac.createBufferSource(); su.buffer = b; su.loop = true; if (B) { su.loopStart = A; su.loopEnd = B; } su.connect(fi); su.start(ac.currentTime + .05, 0); }
    catch (e) { on = 0; ac = null; cargando = 0; return marca('No se pudo cargar'); } cargando = 0;
  } else ac.resume();
  marca(); clearInterval(rl); rl = setInterval(sigue, 90); sigue();
}
function apaga() { on = 0; marca(); clearInterval(rl); if (ma) { ma.gain.cancelScheduledValues(0); ma.gain.setTargetAtTime(0, ac.currentTime, .15); setTimeout(() => on || ac.suspend(), 900); } }
bs.forEach(b => { b.onclick = () => on ? apaga() : prende(); }); document.addEventListener('visibilitychange', sigue); window.__m = () => ({ on, est: ac && ac.state, listo: !!su, f: fi && fi.frequency.value, v: ma && ma.gain.value });
}
