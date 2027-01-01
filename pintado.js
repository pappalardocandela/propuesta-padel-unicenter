// El nombre de la marca del piso, pintado en el césped con nuestra letra. Va siempre en la mitad de adelante de cada cancha.
// Cuando el club pase el logo oficial de Adidas, se dibuja en este mismo lugar en vez del texto.
const Pintado = window.Pintado = (() => {
  const T = 2048, A = 51.2, c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d'); let ya = '', ult = []; // A: píxeles por metro
  // escribe centrado en (cx, cy). ancho: cuánto ocupa como mucho, en metros. est: cuánto se estira a lo largo para compensar que se mira de costado
  function pon(t, cx, cy, ancho, est) {
    x.font = '500 200px Jost,sans-serif'; const w = x.measureText(t).width, k = ancho * A / w; x.save(); x.translate(cx, cy); x.scale(k, k * est); x.textAlign = 'left'; x.lineJoin = 'round'; x.globalCompositeOperation = 'lighter';
    for (const [g, a] of [[40, .35], [26, .5], [14, 1]]) { x.lineWidth = g; x.strokeStyle = `rgb(0 255 0/${a})`; x.strokeText(t, -w / 2, 70); }
    x.fillStyle = '#ff0'; x.fillText(t, -w / 2, 70); x.restore();
  }
  // borra la línea del medio atrás del nombre, para que no lo cruce
  const hueco = (cx, cy, w, h) => { x.globalCompositeOperation = 'lighter'; x.filter = 'blur(4px)'; x.fillStyle = '#0f0'; x.fillRect(cx - w * A / 2, cy - h * A / 2, w * A, h * A); x.filter = 'none'; };
  return { c, get L() { return ult; }, haz(L) { // L: [{ n }] para las canchas 1 a 4
    const k = JSON.stringify(L); if (k == ya) return false; ya = k; ult = L.map(l => ({ ...l })); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, T, T);
    L.forEach((l, i) => { // dos láminas por cancha: mirada a lo largo, entre la red y la línea de saque; mirada de costado, en el cuadro de saque más cercano
      const a = (i + .5) * 512, b = 512 + 3.47 * A; hueco(a, b, .7, 4); pon(l.n, a, b, 7.6, 1.5);
      pon(l.n, (i % 2 + .5) * 1024 - 3.47 * A, 1024 + ((i >> 1) + .5) * 512 + 2.5 * A, 6, 1.35); });
    return true; }, borra() { ya = ''; } };
})();
