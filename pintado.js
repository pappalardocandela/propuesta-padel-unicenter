// El número de cada cancha, como una marca fina en el césped, con la familia de letra del logo del club.
// El estado lo dice el color. Solo se escribe una palabra chica cuando hace falta: tu nombre, o cuántos faltan en un partido.
const Pintado = window.Pintado = (() => {
  const T = 2048, A = 51.2, c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d'); let ya = '', ult = []; // A: píxeles por metro
  // escribe centrado en (cx, cy). alto: de la mayúscula, en metros. est: cuánto se estira a lo largo para compensar que se mira de costado
  function pon(t, cx, cy, alto, est, peso, aire) {
    x.font = `${peso} 200px Montserrat,Jost,sans-serif`; try { x.letterSpacing = aire * 200 + 'px'; } catch (e) { }
    const k = Math.min(alto * A / 143, 7.6 * A / x.measureText(t).width), X = -(x.measureText(t).width - aire * 200) / 2, Y = 71; x.save(); x.translate(cx, cy); x.scale(k, k * est); x.textAlign = 'left'; x.lineJoin = 'round'; x.globalCompositeOperation = 'lighter';
    const uno = t == '1', tr = g => { x.lineWidth = g; if (!uno) return x.strokeText(t, X, Y); x.beginPath(); x.moveTo(-30, -40); x.lineTo(8, -63); x.lineTo(8, 71); x.stroke(); };
    for (const [g, a] of [[60, .35], [40, .5], [22, 1]]) { x.strokeStyle = `rgb(0 255 0/${a})`; tr(g + (uno ? 18 : 0)); }
    if (uno) { x.lineJoin = 'miter'; x.strokeStyle = '#ff0'; tr(18); } else { x.fillStyle = '#ff0'; x.fillText(t, X, Y); } x.restore();
  }
  // borra la línea del medio alrededor del número, para que no lo cruce
  const hueco = (cx, cy, w, h) => { x.globalCompositeOperation = 'lighter'; x.filter = 'blur(5px)'; x.fillStyle = '#0f0'; x.fillRect(cx - w * A / 2, cy - h * A / 2, w * A, h * A); x.filter = 'none'; };
  return { c, get L() { return ult; }, haz(L) { // L: [{ n, t }] para las canchas 1 a 4
    const k = JSON.stringify(L); if (k == ya) return false; ya = k; ult = L.map(l => ({ ...l })); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, T, T);
    L.forEach((l, i) => { for (const lar of [1, 0]) {
      const cx = lar ? (i + .5) * 512 : (i % 2 + .5) * 1024, cy = lar ? 512 : 1024 + ((i >> 1) + .5) * 512, d = lar ? 3.45 * A : 0, e = lar ? 1.5 : 1.35, dx = lar ? 0 : -3.4 * A;
      lar ? hueco(cx, cy + d, .9, 5.3) : hueco(cx + dx, cy, 3.6, .9); pon(l.n, cx + dx, cy + d, i ? 2.35 : 3.1, e, 400, 0); // la 1 está más lejos: un poco más grande para que se lea igual
      if (l.t) { lar ? hueco(cx, cy - d, .9, 3.4) : hueco(cx - dx, cy, 7.4, .9); pon(l.t, cx - dx, cy - d, 1.15, e, 500, .03); } } });
    return true; }, borra() { ya = ''; } };
})();
