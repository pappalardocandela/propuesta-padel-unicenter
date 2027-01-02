// El giro alrededor de las canchas. Todas las fotos quedan cargadas en la placa antes de empezar, así que mientras se mueve
// no se abre ni se baja nada: la imagen de cualquier ángulo se calcula entre las dos fotos vecinas.
const Giro = window.Giro = (() => {
  let c = document.getElementById('gl'); const PASO = 6, CERO = 2; let g = null; const S = {}, F = { get c() { return c; }, sirve: false, S, PASO, CERO };
  try { g = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); } catch (e) { }
  // gris grafito de la cancha ocupada, de día y de noche. Si es de noche y con qué brillo se prepararon las fotos van aparte (noc, lbo): el color se puede cambiar sin romper nada
  const GRIS = { d: [.40, .43, .47], n: [.29, .315, .35] };
  const inv = m => { const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, D = 1 / (a * A + b * B + c * C); return [A * D, (c * h - b * i) * D, (b * f - c * e) * D, B * D, (a * i - c * g) * D, (c * d - a * f) * D, C * D, (b * g - a * h) * D, (a * e - b * d) * D]; };
  const abre = async (n, ch) => { const r = await fetch(n); if (!r.ok) throw n; const b = await r.blob(); const o = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }; if (ch) { o.resizeWidth = ch[0]; o.resizeHeight = ch[1]; o.resizeQuality = 'high'; } try { return await createImageBitmap(b, o); } catch (e) { return createImageBitmap(b); } };
  // Respaldo para equipos sin aceleración 3D: las mismas fotos y los mismos colores, dibujados en plano. Se pasa de una foto a la otra con un fundido corto.
  const simple = () => {
    if (g) { const n = c.cloneNode(); c.replaceWith(n); c = n; } const x = c.getContext('2d'); if (!x) return F; F.simple = F.sirve = true; F.inv = inv; F.arr = [1, 0, 0]; F.gm = Array(4).fill([1, 0, 0, 1]).flat(); F.gf = Array(4).fill([1, 0, 0, 1]); F.od = [0, 0, 0, 0]; F.libre = () => true; F.letras = () => 0;
    const pr = (m, a, b) => { const w = m[6] * a + m[7] * b + m[8]; return [(m[0] * a + m[1] * b + m[2]) / w, (m[3] * a + m[4] * b + m[5]) / w]; };
    F.tam = (w, h) => { if (c.width != w || c.height != h) { c.width = w; c.height = h; } };
    F.puede = (k, q) => { const z = F[k]; if (!z) return false; const t = (q - CERO) / PASO, i = Math.floor(t + 1e-6); return !!(z.T[i] && (t - i < .002 || z.T[i + 1])); };
    F.carga = (f, m, cu) => S[f + m] || (S[f + m] = (async () => {
      const k = f + m, D = CLA[f][m], z = { T: [], listo: false }; F[k] = z; if (f == 'v') z.Z = await abre(`g/${k}_b.webp`);
      const L = [...Array(D.n).keys()].sort((a, b) => Math.abs(a - 9.2) - Math.abs(b - 9.2));
      for (const i of L) { const b = await abre(`g/${k}_${String(i).padStart(2, '0')}.webp`, f == 'v' ? [864, 864] : [1760, 990]); let im = b;
        if (f == 'v') { im = document.createElement('canvas'); im.width = b.width; im.height = b.height; const y = im.getContext('2d'); y.drawImage(b, 0, 0); b.close(); y.globalCompositeOperation = 'destination-in'; const d = y.createLinearGradient(0, 0, 0, im.height); d.addColorStop(0, '#0000'); d.addColorStop(.15, '#000'); d.addColorStop(.93, '#000'); d.addColorStop(1, '#0000'); y.fillStyle = d; y.fillRect(0, 0, im.width, im.height); }
        z.T[i] = im; cu && cu(1); }
      z.listo = true; return z; })().catch(e => { delete S[f + m]; throw e; }));
    F.pinta = (k, q, H, R, e, al, est) => {
      const z = F[k], f = k[0], m = k[1], C = CLA[f], D = C[m]; let i = Math.floor((q - CERO) / PASO + 1e-6), t = (q - CERO) / PASO - i; if (t < .002) t = 0; if (i >= D.n - 1) { i = D.n - 1; t = 0; }
      const X = R.x * e, Y = R.y * e, W = R.w * e, A = R.h * e, p = (a, b) => { const r = pr(H, a, b); return [X + r[0] * W, Y + r[1] * A]; };
      const una = (n, a) => { x.globalAlpha = al * a; if (z.Z) { const bf = D.bf || 1, w = z.Z.width / 6, h = z.Z.height / bf, sx = n % 6 * w, sy = Math.floor(n / 6) * h; x.drawImage(z.Z, sx + 1, sy + 1, w - 2, 2, X, 0, W, Math.max(1, Y + 2)); x.drawImage(z.Z, sx + 1, sy + 1, w - 2, h - 2, X, Y, W, A); } x.drawImage(z.T[n], X, Y + C.nu[0] * A, W, (C.nu[1] - C.nu[0]) * A); };
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; if (al >= 1) { x.globalAlpha = 1; x.fillStyle = '#050b16'; x.fillRect(0, 0, c.width, c.height); } una(i, 1); if (t) { const a = Math.min(1, Math.max(0, (t - .44) / .12)); if (a) una(i + 1, a * a * (3 - 2 * a)); } x.globalAlpha = al;
      const caja = (n, u, v, d) => { const o = C_[n]; x.beginPath(); [[-u, -v], [d, -v], [d, v], [-u, v]].forEach(([a, b], j) => { const r = p(o[0] + a, o[1] + b); j ? x.lineTo(...r) : x.moveTo(...r); }); x.closePath(); }, C_ = [1, 2, 3, 4].map(n => CLA.plano[n]);
      est.forEach((s, n) => {
        if (s[0] > .002) { caja(n, 10.12, 5.12, -10.12 + 20.24 * s[0]); x.globalCompositeOperation = 'color'; x.fillStyle = '#4a515b'; x.fill(); x.globalCompositeOperation = 'multiply'; x.fillStyle = m == 'n' ? '#858585' : '#adadad'; x.fill(); x.globalCompositeOperation = 'source-over'; }
        if (s[1] > .002) { caja(n, 10.12, 5.12, 10.12); x.globalAlpha = al * .72 * s[1]; x.fillStyle = '#464e58'; x.fill(); }
        if (s[2] > .002) { caja(n, 10, 5, 10); x.globalAlpha = al * s[2]; x.strokeStyle = '#fff'; x.lineWidth = 3 * e; x.stroke(); }
        const l = window.Pintado && Pintado.L[n], ve = s[3] * F.arr[2]; if (l && ve > .02) { const up = [F.arr[0], F.arr[1]], de = [-up[1], up[0]], lar = Math.abs(up[0]) > .5, o = C_[n];
          const pon = (T, a, b, alto, est) => { if (!T) return; const f = F.gf[n], dl = [0, 1].map(j => de[j] * f[0] + up[j] * f[1]), ul = [0, 1].map(j => de[j] * f[2] + up[j] * f[3]), cx = o[0] + de[0] * a + up[0] * b, cy = o[1] + de[1] * a + up[1] * b, O = p(cx, cy), U = p(cx + dl[0] * .5, cy + dl[1] * .5), V = p(cx - ul[0] * .5, cy - ul[1] * .5); x.setTransform((U[0] - O[0]) / 25, (U[1] - O[1]) / 25, (V[0] - O[0]) / 25 * est, (V[1] - O[1]) / 25 * est, O[0], O[1]); x.font = `500 ${alto * 70}px Jost,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = s[0] > .5 ? '#dbe0e6' : '#fff'; x.globalAlpha = al * ve * .92; x.fillText(T, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0); };
          const hn = n ? 2.35 : 3.1; lar ? pon(l.n, F.od[n], -4.2, hn, 1.5) : pon(l.n, -3.4 + F.od[n], 0, hn, 1.35); }
        x.globalAlpha = al; });
      x.globalAlpha = 1; };
    return F; };
  if (!g) return simple();
  const VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  // prepara cada foto: color, y en el cuarto canal el brillo de la cancha pintada de ocupada
  const F1 = `#version 300 es
precision highp float;uniform sampler2D A,B;uniform vec2 tam,nu;uniform vec4 r;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/tam;float y=nu.x+u.y*(nu.y-nu.x);vec2 q=(vec2(u.x,y)-r.xy)/r.zw;float a=(q.x<0.||q.y<0.||q.x>1.||q.y>1.)?0.:texture(B,q).r;o=vec4(texture(A,u).rgb,a);}`;
  const F2 = `#version 300 es
precision highp float;uniform sampler2D A,B,M,Z;uniform mat3 Q,SA,AB,W;uniform vec2 nu,at,bz,esc;uniform float t,al,lim,ti,alto,ver,na,hz;uniform vec4 pos[4],est[4];uniform vec3 bor;uniform float noc,lbo;uniform sampler2D Lt;uniform vec4 arr;uniform vec4 od;uniform vec4 gm[4];out vec4 o;
vec2 v(vec3 q){return q.xy/q.z;}
vec4 foto(sampler2D T,vec2 p){return texture(T,vec2(p.x,(p.y-nu.x)/(nu.y-nu.x)),-.55);}
vec2 mov(vec2 p){p=clamp(p,vec2(.004),vec2(.996));vec2 q=(vec2(mod(ti,at.x),floor(ti/at.x)*2.)+p)/vec2(at.x,at.y*2.);return vec2(texture(M,q).r,texture(M,q+vec2(0.,1./(at.y*2.))).r)*255./127.*lim-128./127.*lim;}
vec3 lejos(float k,vec2 p){p=clamp(p,vec2(.004),vec2(.996));return texture(Z,(vec2(mod(k,bz.x),floor(k/bz.x))+p)/bz).rgb;}
float d(vec2 p){vec2 q=min(p,1.-p);return clamp(min(q.x,q.y)*50.+.02,.0002,1.);}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float lu(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec4 lejo(sampler2D T,vec2 p){return textureLod(T,vec2(p.x,(p.y-nu.x)/(nu.y-nu.x)),4.);}
vec3 gris(float L){return L<lbo*1.25?bor*L/lbo:mix(bor*1.25,vec3(.90,.91,.92),(L-lbo*1.25)/(1.-lbo*1.25));}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(12.99,78.23)),dot(i+vec2(1,0),vec2(12.99,78.23)),dot(i+vec2(0,1),vec2(12.99,78.23)),dot(i+vec2(1),vec2(12.99,78.23))))*43758.55);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float azar(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){vec2 u=v(Q*vec3(gl_FragCoord.x,alto-gl_FragCoord.y,1.));u.y=u.y>1.?max(2.-u.y,.8):u.y;float yy=u.y;u.y=max(u.y,0.);
vec2 a=v(SA*vec3(u,1.)),pa=a,pb=a;vec4 k;
if(t>0.){vec2 m=mov(a);pa=a-t*m;pb=v(AB*vec3(a+(1.-t)*m,1.));float x=(1.-t)*d(pa),y=t*d(pb);k=mix(foto(A,pa),foto(B,pb),y/(x+y));}else k=foto(A,a);
vec3 col=k.rgb;vec2 m=v(W*vec3(u,1.));
if(ver>.5){float f=yy*1800.,w=ss(0.,150.,f-254.)*(1.-ss(0.,66.,f-1126.));w=ss(.75,1.,w);vec3 z=mix(lejos(na,pa),lejos(min(na+1.,hz),pb),t);
 // el piso de adelante: grano y manchas de asfalto en metros, quietos en el suelo mientras gira la camara
 float pi=(1.-w)*ss(.62,.72,yy),fo=max(fwidth(m.x),fwidth(m.y));if(pi>.01&&fo<.5){float gg=ss(.09,.03,fo),gm=(ru(m*16.)-.5)*gg+(ru(m*7.+3.)-.5)*.8+(ru(m*1.7)-.5)*.55+(ru(m*.45+9.)-.5)*.4;float li=dot(z,vec3(.3,.59,.11)),sa=max(z.g-max(z.r,z.b),0.);z*=1.+pi*gm*mix(.095,.055,li)*(1.-ss(.02,.07,sa));}
 col=mix(z,k.rgb,w);}
vec2 mx=dFdx(m),my=dFdy(m);vec2 e=max(fwidth(m),vec2(.002));
// de noche la cancha 1 salia celeste verdosa: se lleva al azul de las otras tres, sin tocar lineas ni gente
bool no1=noc>.5;if(no1){vec2 h=clamp((vec2(10.3,5.3)-abs(m-pos[0].xy))/e+.5,0.,1.);col*=mix(vec3(1.),vec3(.5,.75,.95),h.x*h.y*ss(.2,.5,(col.b-col.r)/max(col.b,.05)));}
for(int i=0;i<4;i++){vec2 q=m-pos[i].xy,b=abs(q);vec4 s=est[i];
 if((s.x>.002||s.y>.002||s.z>.002||s.w>.002)&&max(e.x,e.y)<.9&&b.x<13.&&b.y<8.){vec2 z=vec2(10.12,5.12)-b;vec2 h=clamp(z/e+.5,0.,1.);float en=h.x*h.y;
  if(s.x>.002){float pa2=clamp((-10.12+20.24*s.x-q.x)/e.x+.5,0.,1.);float L=k.a;vec3 r=gris(L);float cl=lu(k.rgb);col=mix(col,r,en*pa2*ss(.008,.05,L)*(1.-ss(.30,.42,cl-L)*(1.-ss(.05,.13,k.b-k.r))));}
  // el número y el estado van pintados en el césped: por debajo de rejas y jugadores, y con la luz que hay en ese lugar
  if(arr.z>.002&&s.w>.002&&en>.002){vec2 up=arr.xy,de=vec2(-up.y,up.x);float fi=float(i);bool lar=abs(up.x)>.5;vec2 w2=vec2(dot(q,de),dot(q,up)),es=lar?vec2(.1/4.,-.05*.5):vec2(.05*.5,-.1*.25),
   ce=lar?vec2((fi+.5)/4.,.25):vec2((mod(fi,2.)+.5)*.5,.5+(floor(fi*.5)+.5)*.25);
   // el número se acomoda sobre su centro para quedar de frente a la cámara (gm: del piso a la letra); la línea del medio se borra abajo de él
   vec4 mm=gm[i];vec2 c0=lar?vec2(0.,-3.45):vec2(-3.4,0.),cp=c0+vec2(od[i],lar?-.75:0.),rq=w2-cp,w3=c0+vec2(dot(rq,mm.xy),dot(rq,mm.zw)),gx=vec2(dot(mx,de),dot(mx,up)),gy=vec2(dot(my,de),dot(my,up));
   bool den=lar?abs(w3.x)<5.&&w3.y<0.&&w2.y<0.:abs(w3.y)<5.&&w3.x<0.&&w2.x<0.;
   vec4 g=den?textureGrad(Lt,ce+w3*es,vec2(dot(gx,mm.xy),dot(gx,mm.zw))*es,vec2(dot(gy,mm.xy),dot(gy,mm.zw))*es):vec4(0.);
   float la=clamp(1./max(mm.w,.5),.9,1.35);vec2 hm=lar?vec2(.45,2.5*la):vec2(1.8,.45),hq=smoothstep(hm+.2,hm-.2,abs(w2-cp));float hu=abs(od[i])<1.?hq.x*hq.y:0.;
   float ha=max(g.g,hu)*en*arr.z*s.w,le=g.r*en*arr.z*s.w;
   if(ha>.003){vec4 lq=t>0.?mix(lejo(A,pa),lejo(B,pb),t):lejo(A,pa);vec3 lj=lq.rgb;if(i==0&&no1)lj*=vec3(.5,.75,.95);float lb=max(lu(lj),.05),ra=lu(k.rgb)/lb;if(s.x>.5)ra=k.a/lbo;
    float so=ss(.42,.74,ra),li=ss(1.06,1.3,ra);vec3 fo=s.x>.5?gris(lq.a)*.97:lj*vec3(.62,.82,.96);
    float nl=smoothstep(.24,.08,abs(lar?w2.x:w2.y))*hu;col=mix(col,fo,ha*max(li,.42+.5*nl)*so);
    vec3 ti=s.x>.5?vec3(.86,.88,.90):vec3(1.);ti*=clamp(.80+.32*(min(ra,1.25)-.9)+.16*lb,.72,1.);
    col=mix(col,ti,le*so*(s.x>.5?.84:.93));}}
  if(s.y>.002)col=mix(col,vec3(.275,.306,.345),en*.72*s.y);
  if(s.z>.002){vec2 y=(vec2(10.,5.)-b)/e;float D=min(y.x,y.y);D=(y.x<0.||y.y<0.)?-length(min(y,0.)):D;D=abs(D)/esc.x;col=mix(col,vec3(1.),s.z*(1.-ss(.9,1.6,D)));}
 }}
if(ver>.5&&noc>.5){float ho=ss(.235,.13,yy);vec3 ci=mix(vec3(.125,.082,.070),vec3(.020,.036,.070),ss(.19,-.02,yy));col=mix(col,ci+(col-vec3(.17))*.35,ho*.9);}
col+=(azar(gl_FragCoord.xy)-.5)*(ver>.5&&yy<.22?.012:.005);o=vec4(col,al);}`;
  const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) console.warn(g.getShaderInfoLog(x)); return x; };
  const prog = f => { const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, f)); g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null; const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = g.getUniformLocation(p, n); } return { p, u }; };
  const P1 = prog(F1), P2 = prog(F2); if (!P1 || !P2) return simple(); F.sirve = true;
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); const fb = g.createFramebuffer();
  const tex = (u, mip) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + u); g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return t; };
  const sube = (u, im) => { const t = tex(u); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); return t; };
  const por = m => new Float32Array([m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]);
  const mul = (a, b) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const f = (i / 3 | 0) * 3, c = i % 3; return a[f] * b[c] + a[f + 1] * b[c + 3] + a[f + 2] * b[c + 6]; }), ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const calma = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
  // baja y prepara la vuelta entera de un formato (h, v) y una luz (d, n). Empieza por donde termina la bajada
  F.carga = (f, m, cu, ini = 9.4) => S[f + m] || (S[f + m] = (async () => {
    const k = f + m, C = CLA[f], D = C[m], z = { T: [], f, m, listo: false, hay: 0 }, L = [...Array(D.n).keys()].sort((a, b) => Math.abs(a - ini) - Math.abs(b - ini)), chico = f == 'v' && (navigator.deviceMemory || 8) <= 3; F[k] = z;
    const dir = F.flojo ? 'g/l/' : 'g/', mapas = async d => { const [mo, le] = await Promise.all([abre(`${d}${k}_f.webp`), f == 'v' ? abre(`${d}${k}_b.webp`) : null]), M = z.M, Z = z.Z; z.M = sube(4, mo); mo.close(); if (le) { z.Z = sube(4, le); le.close(); } M && g.deleteTexture(M); Z && g.deleteTexture(Z); };
    z.buenas = new Set(); await mapas(dir);
    const una = async (i, dir) => { const q = String(i).padStart(2, '0'), [A, B] = await Promise.all([abre(`${dir}${k}_${q}.webp`, chico && dir == 'g/' ? [864, 864] : null), abre(`${dir}${k}_${q}o.webp`)]); await turno; turno = calma(); await turno; if (!F.sirve) return;
      const a = sube(4, A), b = sube(5, B), w = A.width, h = A.height, t = tex(6, 1), n = 1 + Math.floor(Math.log2(Math.max(w, h))); g.texStorage2D(g.TEXTURE_2D, Math.min(n, 5), g.RGBA8, w, h); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAX_LEVEL, Math.min(n, 5) - 1); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.viewport(0, 0, w, h); g.disable(g.BLEND);
      g.useProgram(P1.p); g.uniform1i(P1.u.A, 4); g.uniform1i(P1.u.B, 5); g.uniform2f(P1.u.tam, w, h); g.uniform2f(P1.u.nu, ...C.nu); g.uniform4f(P1.u.r, ...C.r); g.drawArrays(g.TRIANGLES, 0, 3); g.bindFramebuffer(g.FRAMEBUFFER, null); g.activeTexture(g.TEXTURE6); g.bindTexture(g.TEXTURE_2D, t); g.generateMipmap(g.TEXTURE_2D); g.deleteTexture(a); g.deleteTexture(b); A.close(); B.close(); const an = z.T[i]; z.T[i] = t; if (an) g.deleteTexture(an); else z.hay++; if (dir == 'g/') z.buenas.add(i); cu && cu(z.hay / D.n); };
    let j = 0; await Promise.all([0, 1, 2].map(async () => { while (j < L.length) await una(L[j++], dir); })); z.listo = true; let mb = dir == 'g/';
    // cambia las livianas por las buenas, de a una y empezando por donde está la cámara. espera: no trabajar mientras la cámara vuela
    z.mejora = async (cen, cuantas, espera) => { for (const i of [...L].sort((a, b) => Math.abs(a - cen) - Math.abs(b - cen)).slice(0, cuantas || 99)) if (!z.buenas.has(i) && F[k] == z) { await espera(); await una(i, 'g/'); cu && cu(1); } if (!mb && F[k] == z) { mb = true; await espera(); await mapas('g/'); cu && cu(1); } };
    return z;
  })().catch(e => { delete S[f + m]; throw e; })); let turno = Promise.resolve();
  F.suelta = k => { const z = F[k]; if (!z || !z.listo) return; z.T.forEach(t => g.deleteTexture(t)); g.deleteTexture(z.M); z.Z && g.deleteTexture(z.Z); delete F[k]; delete S[k]; };
  F.tam = (w, h) => { if (c.width != w || c.height != h) { c.width = w; c.height = h; } };
  // hay foto para este punto?
  F.puede = (k, x) => { const z = F[k]; if (!z) return false; const i = Math.floor((x - CERO) / PASO + 1e-6), f = (x - CERO) / PASO - i; return !!(z.T[i] && (f < .002 || z.T[i + 1])); };
  // k: 'hd', 'vn'... x: punto de la vuelta. H: del piso (metros) a la foto en ese punto. R: dónde va la foto, en puntos de pantalla. est: por cancha [ocupada, cerrada, elegida, 0]
  F.pinta = (k, x, H, R, e, al, est) => {
    const z = F[k], [f, m] = k, C = CLA[f], D = C[m]; let i = Math.floor((x - CERO) / PASO + 1e-6), t = (x - CERO) / PASO - i; if (t < .002) t = 0; if (i >= D.n - 1) { i = D.n - 1; t = 0; }
    const u = P2.u, iH = inv(H), iA = inv(D.H[i]), j = Math.min(i + 1, D.n - 1); g.viewport(0, 0, c.width, c.height); g.useProgram(P2.p); if (al < 1) { g.enable(g.BLEND); g.blendFuncSeparate(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA, g.ONE, g.ONE); } else g.disable(g.BLEND);
    [z.T[i], z.T[j], z.M, z.Z || z.M].forEach((t, q) => { g.activeTexture(g.TEXTURE0 + q); g.bindTexture(g.TEXTURE_2D, t); }); g.uniform1i(u.A, 0); g.uniform1i(u.B, 1); g.uniform1i(u.M, 2); g.uniform1i(u.Z, 3); g.uniform1i(u.Lt, 7); g.uniform4f(u.arr, F.arr[0], F.arr[1], lt ? F.arr[2] : 0, 0); g.uniform4fv(u.gm, F.gm); g.uniform4f(u.od, ...F.od);
    g.uniformMatrix3fv(u.Q, false, por([1 / (e * R.w), 0, -R.x / R.w, 0, 1 / (e * R.h), -R.y / R.h, 0, 0, 1])); g.uniformMatrix3fv(u.SA, false, por(t ? mul(D.H[i], iH) : mul(D.H[i], iH))); g.uniformMatrix3fv(u.AB, false, por(mul(D.H[j], iA))); g.uniformMatrix3fv(u.W, false, por(iH));
    g.uniform2f(u.nu, ...C.nu); g.uniform2f(u.at, D.col, D.fil); g.uniform2f(u.bz, 6, D.bf || 1); g.uniform2f(u.esc, e, 0); g.uniform1f(u.t, t); g.uniform1f(u.al, al); g.uniform1f(u.lim, D.lim); g.uniform1f(u.ti, i); g.uniform1f(u.alto, c.height); g.uniform1f(u.ver, f == 'v' ? 1 : 0); g.uniform1f(u.na, i); g.uniform1f(u.hz, D.n - 1);
    g.uniform4fv(u.pos, [1, 2, 3, 4].flatMap(q => [CLA.plano[q][0], CLA.plano[q][1], 0, 0])); g.uniform4fv(u.est, est.flat()); g.uniform3fv(u.bor, m == 'n' ? GRIS.n : GRIS.d); g.uniform1f(u.noc, m == 'n' ? 1 : 0); g.uniform1f(u.lbo, m == 'n' ? .2158 : .1692); g.drawArrays(g.TRIANGLES, 0, 3); sy && g.deleteSync(sy); sy = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); ts = performance.now(); g.flush();
  };
  // ¿terminó la placa con el dibujo anterior? Si no, se espera: así nunca se acumulan y no hay tirones en equipos lentos
  let sy = null, ts = 0; F.libre = () => { if (!sy) return true; const r = g.clientWaitSync(sy, 0, 0); if (r == g.TIMEOUT_EXPIRED && performance.now() - ts < 300) return false; g.deleteSync(sy); sy = null; return true; };
  // las letras que se pintan en el césped llegan dibujadas en una lámina: rojo, la letra; verde, lo que hay que tapar alrededor
  let lt = null; const af = g.getExtension('EXT_texture_filter_anisotropic'); F.arr = [1, 0, 0]; F.gm = Array(4).fill([1, 0, 0, 1]).flat(); F.gf = Array(4).fill([1, 0, 0, 1]); F.od = [0, 0, 0, 0];
  F.letras = im => { if (!lt) { lt = tex(7, 1); af && g.texParameterf(g.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, g.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); } g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, lt); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); g.generateMipmap(g.TEXTURE_2D); };
  F.inv = inv; c.addEventListener('webglcontextlost', e => { e.preventDefault(); F.sirve = false; F.perdio && F.perdio(); });
  return F;
})();
