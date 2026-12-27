// Screen: the game is drawn on a 2D canvas, then a WebGL2 pass adds the living backdrop, bloom, shockwaves and colour splitting.
const TAU = Math.PI * 2, clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, k) => a + (b - a) * k;
const view = document.getElementById('view'), src = document.createElement('canvas');
let gl = null, U = {}, tex;
const FX = { shake: 0, ca: 0, zoom: 0, flash: 0, imp: 0, fcol: [1, 1, 1], fever: 0, dim: 0, slow: 1, slowT: 0, stop: 0, waves: [], calm: false, energy: 0, pal: ACTS[0].pal, palNow: ACTS[0].pal.map(x => x.slice()), act: 0, lastFlash: -9 };
const VS = `#version 300 es
in vec2 p;out vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}`;
const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D T;uniform vec2 R,K;uniform float t,ca,fev,dim,zoom,fl,en,act;uniform vec3 A,B,C,F;uniform vec4 W[5];uniform float imp;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c)*p;}
float rays(vec2 p,float n,float sp){return smoothstep(-.06,.06,sin(atan(p.y,p.x)*n+t*sp));}
float scales(vec2 p){float m=0.;p*=5.;for(int i=0;i<2;i++){vec2 q=p+vec2(float(i)*.5,float(i)*.25);q.y=q.y*2.;vec2 f=vec2(fract(q.x)-.5,fract(q.y));float d=length(f*vec2(1.,.5)-vec2(0.,0.));m=max(m,smoothstep(.04,.0,abs(fract(d*5.-t*.25)-.5)-.2)*step(d,.5));}return m;}
vec3 back(vec2 u){float as=R.x/R.y;vec2 p=(u-vec2(.5,.2))*vec2(as,1.);
 vec3 c=mix(A,B,smoothstep(.0,.95,u.y));
 float r=rays(p,8.,.25+en*.2);c=mix(c,mix(A,C,.25),r*.42*(1.-smoothstep(.0,1.1,length(p))));
 if(act>1.5){vec2 q=(u*vec2(as,1.)+vec2(sin(t*.3)*.05,t*.04));c+=scales(q)*C.bgr*.10;}
 else if(act>.5){float s=abs(fract(u.x*as*4.+.5+sin(u.y*1.4)*.06)-.5);float k=smoothstep(.13,.11,s);float j=smoothstep(.012,.0,abs(fract(u.y*2.6+floor(u.x*as*4.+.5)*.37)-.5));c=mix(c,A*.75+.05,k*.4);c=mix(c,B,k*j*.8);}
 for(int i=0;i<9;i++){float f=float(i);vec2 q=vec2(h(vec2(f,1.)),fract(h(vec2(f,2.))-t*(.015+.02*h(vec2(f,3.)))));q.x+=sin(t*.5+f)*.03;float d=length((u-q)*vec2(as,1.));float s=.012+.03*h(vec2(f,4.));c+=C*smoothstep(s,.0,d)*.5+C*.12*smoothstep(s*4.,.0,d);}
 if(fev>.01){vec2 k=p;float a=atan(k.y,k.x)+t*.25,l=length(k);float n=TAU_/8.;a=abs(mod(a,n)-n*.5);k=vec2(cos(a),sin(a))*l;k=rot(k*3.,t*.35)+vec2(t*.5,0.);
  float w=sin(k.x*4.)+sin(k.y*4.+t*2.)+sin(length(k)*5.-t*5.);vec3 z=.5+.5*cos(w*1.1+vec3(0.,2.1,4.2)+t);z=mix(z,C,.25);z*=.45+.55*rays(p,12.,-1.6);c=mix(c,z*.85,fev);}
 return c;}
void main(){vec2 u=(v-.5)*(1.-zoom)+.5+K;float as=R.x/R.y,gw=0.;
 for(int i=0;i<5;i++){vec4 w=W[i];if(w.w<=0.)continue;vec2 d=(u-w.xy)*vec2(as,1.);float l=length(d)+1e-4;float x=smoothstep(.10,.0,abs(l-w.z*1.25))*w.w*max(0.,1.-w.z);u-=d/l*x*.05;gw+=x;}
 vec3 b=back(u)*(1.-dim*.55);vec2 e=(u-.5)*ca*.035+vec2(ca*.004,0.);
 vec4 m=texture(T,u),r=texture(T,u+e),l=texture(T,u-e);
 vec3 c=vec3(r.r+b.r*(1.-r.a),m.g+b.g*(1.-m.a),l.b+b.b*(1.-l.a));
 vec3 bm=textureLod(T,u,3.).rgb*.45+textureLod(T,u,4.5).rgb*.5+textureLod(T,u,6.).rgb*.45;c+=max(bm-.42,0.)*(.55+en*.5);
 c+=gw*mix(C,vec3(1.),.5)*.35;c=mix(c,F,fl);
 if(imp>.01){float L=dot(c,vec3(.3,.6,.1));vec2 k=(v-vec2(.6,.18))*vec2(as,1.);float sp=step(.72,h(vec2(floor(atan(k.y,k.x)*40.),floor(t*20.))))*smoothstep(.12,.5,length(k));float w=step(.36,L);w=mix(w,0.,sp);c=mix(c,mix(vec3(.07,.02,.09),vec3(1.,.97,.9),w),imp);}vec2 q=v-.5;c*=1.-dot(q,q)*.55;o=vec4(c,1.);}`.replace('TAU_', '6.2831853');
function initGL() {
  gl = view.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return;
  const mk = (ty, s) => { const x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
  try {
    const P = gl.createProgram(); gl.attachShader(P, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(P, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['R', 'K', 't', 'ca', 'fev', 'dim', 'zoom', 'fl', 'en', 'act', 'A', 'B', 'C', 'F', 'W', 'imp']) U[n] = gl.getUniformLocation(P, n);
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  } catch (e) { console.error(e); FX.glErr = String(e); gl = null; }
}
initGL();
view.addEventListener('webglcontextlost', e => e.preventDefault()); view.addEventListener('webglcontextrestored', initGL);
const ctx2 = gl ? null : view.getContext('2d');
function present(time) {
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) FX.palNow[i][j] = lerp(FX.palNow[i][j], FX.pal[i][j], .05);
  const k = FX.calm ? .15 : 1, s = FX.shake * .0011 * k, kx = Math.sin(time * 91) * s, ky = Math.cos(time * 77) * s;
  if (!gl) {
    const c = ctx2, [A, B] = FX.palNow, q = a => `rgb(${a.map(x => x * 255 | 0)})`; if (!c) return;
    const gr = c.createLinearGradient(0, 0, 0, view.height); gr.addColorStop(0, q(A)); gr.addColorStop(1, q(B)); c.fillStyle = gr; c.fillRect(0, 0, view.width, view.height); c.drawImage(src, kx * view.width, ky * view.height); return;
  }
  gl.viewport(0, 0, view.width, view.height);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
  gl.uniform2f(U.R, view.width, view.height); gl.uniform2f(U.K, kx, ky); gl.uniform1f(U.t, (FX.calm ? .4 : 1) * time % 1000); gl.uniform1f(U.ca, Math.min(.6, FX.ca) * k); gl.uniform1f(U.fev, FX.fever * (FX.calm ? .35 : .9)); gl.uniform1f(U.dim, FX.dim);
  gl.uniform1f(U.imp, FX.imp > 0 && !FX.calm ? .92 : 0); gl.uniform1f(U.zoom, FX.zoom * k); gl.uniform1f(U.fl, FX.flash * (FX.calm ? .25 : 1)); gl.uniform1f(U.en, FX.energy); gl.uniform1f(U.act, FX.act); gl.uniform3fv(U.A, FX.palNow[0]); gl.uniform3fv(U.B, FX.palNow[1]); gl.uniform3fv(U.C, FX.palNow[2]); gl.uniform3fv(U.F, FX.fcol);
  const w = new Float32Array(20); FX.waves.forEach((q, i) => { if (i < 5) w.set([q.x, q.y, q.a, q.s * k], i * 4); }); gl.uniform4fv(U.W, w); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
const shake = a => FX.shake = Math.min(26, Math.max(FX.shake, a));
const wave = (x, y, s = 1) => { FX.waves.push({ x: x / VW, y: y / VH, a: 0, s }); if (FX.waves.length > 5) FX.waves.shift(); };
// at most ~2 full-screen flashes a second, to stay on the safe side for photosensitive players
const flash = (a, c = [1, 1, 1]) => { if (clock - FX.lastFlash < .5) return; FX.lastFlash = clock; FX.flash = Math.min(a, .6); FX.fcol = c; };
// a manga-style two-tone frame on huge hits, rate limited like the flashes
const impact = () => { if (FX.calm || clock - FX.lastFlash < .5) return; FX.lastFlash = clock; FX.imp = .1; hitstop(.09); };
const hitstop = s => { if (!FX.calm) FX.stop = Math.max(FX.stop, s); };
const slowmo = (k, s) => { FX.slow = k; FX.slowT = s; };
function fxTick(dt) {
  const d = (n, r) => FX[n] *= Math.exp(-r * dt); d('shake', 7); d('ca', 6); d('zoom', 7); d('flash', 7); d('energy', 1.2); FX.imp = Math.max(0, FX.imp - dt);
  for (const w of FX.waves) w.a += dt * 1.5; FX.waves = FX.waves.filter(w => w.a < 1);
}
/* ---------- particles ---------- */
let parts = [], texts = [], souls = [], bolts = [];
const hexs = c => COLS[c] ? COLS[c] : { a: '#fff', l: '#fff', d: '#bbb' };
function burst(x, y, c, n = 9, s = 1) {
  if (FX.calm) n = n / 3 | 0; if (parts.length > 420) n = n / 3 | 0; const C = hexs(c);
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (90 + Math.random() * 330) * s; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 130 * s, r: Math.random() * TAU, w: Math.random() * 16 - 8, s: (4 + Math.random() * 9) * s, l: 1, d: .9 + Math.random() * 1.1, c: [C.a, C.l, C.a, C.d][i & 3], k: 0 }); }
}
function sparks(x, y, col, n = 10, s = 1) { if (parts.length > 420) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (160 + Math.random() * 520) * s; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 2 + Math.random() * 2.5, l: 1, d: 1.8 + Math.random() * 1.6, c: col, k: 1 }); } }
const ring = (x, y, col, r = 60, w = 8) => parts.push({ x, y, s: r, w, l: 1, d: 2.4, c: col, k: 2 });
function firework(x, y, c) { ring(x, y, hexs(c).l, 90, 6); for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, v = i % 2 ? 330 : 210; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 3.4, l: 1, d: .85, c: i % 3 ? hexs(c).l : '#fff', k: 1, g: 160 }); } }
const say = (s, x, y, size, col, o = {}) => texts.push({ s, x, y, z: size, c: col, l: 0, m: o.m || 1, vy: o.vy ?? -26, rot: o.rot || 0, big: o.big });
const soul = (x, y, tx, ty, c, f) => souls.push({ x, y, px: x, py: y, tx, ty, c, l: 0, d: 1.9 + Math.random() * .7, cx: x + (Math.random() - .5) * 260, cy: y - 60 - Math.random() * 160, f });
const zap = (x1, y1, x2, y2, col = '#fff8c0', w = 6) => bolts.push({ x1, y1, x2, y2, c: col, w, l: 1, s: Math.random() * 99 });
function partTick(dt) {
  for (const p of parts) { p.l -= dt * p.d; if (p.k < 2) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.k == 0) { p.vy += 1100 * dt; p.r += p.w * dt; } else { p.vx *= 1 - 2.6 * dt; p.vy = p.vy * (1 - 2.6 * dt) + (p.g || 0) * dt; } } }
  parts = parts.filter(p => p.l > 0);
  for (const t of texts) { t.l += dt / t.m; t.y += t.vy * dt; } texts = texts.filter(t => t.l < 1);
  for (const s of souls) { s.l += dt * s.d; const k = Math.min(1, s.l) ** 1.6, q = 1 - k; s.px = s.x2 ?? s.x; s.py = s.y2 ?? s.y; s.x2 = q * q * s.x + 2 * q * k * s.cx + k * k * s.tx; s.y2 = q * q * s.y + 2 * q * k * s.cy + k * k * s.ty; if (s.l >= 1) { sparks(s.tx, s.ty, hexs(s.c).l, 3, .5); s.f && s.f(); } }
  souls = souls.filter(s => s.l < 1); for (const b of bolts) b.l -= dt * 3.4; bolts = bolts.filter(b => b.l > 0);
}
function partDraw() {
  g.globalCompositeOperation = 'source-over';
  for (const p of parts) if (p.k == 0) { g.globalAlpha = Math.min(1, p.l * 2); g.fillStyle = p.c; const a = p.r, s = p.s; g.beginPath(); g.moveTo(p.x + Math.cos(a) * s, p.y + Math.sin(a) * s); g.lineTo(p.x + Math.cos(a + 2.2) * s * .8, p.y + Math.sin(a + 2.2) * s * .8); g.lineTo(p.x + Math.cos(a + 4) * s, p.y + Math.sin(a + 4) * s); g.fill(); }
  g.globalCompositeOperation = 'lighter';
  for (const p of parts) if (p.k == 1) { g.globalAlpha = p.l; g.strokeStyle = p.c; g.lineWidth = p.s; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); g.stroke(); } else if (p.k == 2) { const k = 1 - p.l; g.globalAlpha = p.l; g.strokeStyle = p.c; g.lineWidth = p.w * p.l + .5; g.beginPath(); g.arc(p.x, p.y, p.s * (1 - (1 - k) ** 3), 0, TAU); g.stroke(); }
  for (const s of souls) if (s.x2 != null) { const C = hexs(s.c); g.globalAlpha = .9; g.strokeStyle = C.a; g.lineWidth = 9; g.beginPath(); g.moveTo(s.x2 - (s.x2 - s.px) * 4, s.y2 - (s.y2 - s.py) * 4); g.lineTo(s.x2, s.y2); g.stroke(); g.fillStyle = C.l; g.beginPath(); g.arc(s.x2, s.y2, 5.5, 0, TAU); g.fill(); }
  for (const b of bolts) for (const [w, c] of [[b.w * 2.4, COLS[3].a], [b.w, b.c]]) { g.globalAlpha = b.l; g.strokeStyle = c; g.lineWidth = w * b.l + 1; g.beginPath(); g.moveTo(b.x1, b.y1); const n = 9, sd = b.s + (b.l * 8 | 0); for (let i = 1; i < n; i++) { const k = i / n, j = Math.sin(sd * 9.1 + i * 77.7) * 16, dx = b.x2 - b.x1, dy = b.y2 - b.y1, L = Math.hypot(dx, dy) || 1; g.lineTo(b.x1 + dx * k - dy / L * j, b.y1 + dy * k + dx / L * j); } g.lineTo(b.x2, b.y2); g.stroke(); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function word(s, x, y, z, col, al = 'center', out = z * .22) { g.font = `${z}px "Dela Gothic One","Arial Black",sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; if (out) { g.lineWidth = out; g.strokeStyle = INK; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); }
function textDraw() { for (const t of texts) { const p = t.l < .14 ? t.l / .14 : 1, s = t.l < .14 ? 1.9 - .9 * p : 1 + (t.big ? Math.sin(t.l * 30) * .015 : 0); g.save(); g.globalAlpha = clamp((1 - t.l) * 4, 0, 1) * p; g.translate(t.x, t.y); g.rotate(t.rot); g.scale(s, s); let z = t.z; g.font = `${z}px "Dela Gothic One","Arial Black",sans-serif`; const w = g.measureText(t.s).width; if (w > GW * .94) z *= GW * .94 / w; word(t.s, 0, 0, z, t.c); g.restore(); } g.globalAlpha = 1; }
/* ---------- sound: everything is synthesised ---------- */
const AU = { c: null, step: 0, next: 0, inten: 0, act: 0, fever: false, on: false };
function audioStart() {
  if (AU.c) { if (AU.c.state != 'running') AU.c.resume().catch(() => { }); return; }
  try {
    const c = AU.c = new (window.AudioContext || window.webkitAudioContext)(); const comp = c.createDynamicsCompressor(); comp.connect(c.destination);
    AU.sfx = c.createGain(); AU.mus = c.createGain(); AU.sfx.connect(comp); AU.mus.connect(comp);
    const d = c.createDelay(.5), f = c.createGain(); d.delayTime.value = .21; f.gain.value = .3; AU.mus.connect(d); d.connect(f); f.connect(d); const dg = c.createGain(); dg.gain.value = .22; f.connect(dg); dg.connect(comp);
    const b = AU.nb = c.createBuffer(1, c.sampleRate, c.sampleRate), q = b.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; AU.next = c.currentTime + .1; vol(); setInterval(seq, 40);
  } catch (e) { AU.c = null; }
}
function vol() { if (AU.c) { AU.sfx.gain.value = S.set.snd ? .55 : 0; AU.mus.gain.value = S.set.mus ? .3 : 0; } }
function tone(f, d, ty = 'triangle', v = .3, o = {}) { if (!AU.c) return; const c = AU.c, t = o.t || c.currentTime, a = c.createOscillator(), n = c.createGain(); a.type = ty; a.frequency.setValueAtTime(f, t); if (o.to) a.frequency.exponentialRampToValueAtTime(o.to, t + d); n.gain.setValueAtTime(0.0001, t); n.gain.linearRampToValueAtTime(v, t + (o.a || .005)); n.gain.exponentialRampToValueAtTime(.0008, t + d); a.connect(n); n.connect(o.m ? AU.mus : AU.sfx); a.start(t); a.stop(t + d + .02); }
function noise(d, f, v = .3, o = {}) { if (!AU.c) return; const c = AU.c, t = o.t || c.currentTime, a = c.createBufferSource(), q = c.createBiquadFilter(), n = c.createGain(); a.buffer = AU.nb; a.loop = true; q.type = o.ty || 'bandpass'; q.frequency.setValueAtTime(f, t); if (o.to) q.frequency.exponentialRampToValueAtTime(o.to, t + d); q.Q.value = o.q || .8; n.gain.setValueAtTime(v, t); n.gain.exponentialRampToValueAtTime(.0008, t + d); a.connect(q); q.connect(n); n.connect(o.m ? AU.mus : AU.sfx); a.start(t, Math.random() * .5); a.stop(t + d + .02); }
const taiko = (t, v = .8, f = 120) => { tone(f, .32, 'sine', v, { to: f * .38, t, m: 1 }); noise(.05, 900, v * .3, { t, m: 1 }); };
const SC = [0, 1, 5, 7, 8, 12, 13, 17, 19, 20], hz = n => 220 * 2 ** (n / 12);
const MEL = [[4, -1, 5, 3, -1, 2, 3, -1, 5, -1, 6, 5, 3, 2, 0, -1], [5, 6, 5, -1, 8, -1, 7, 5, 6, -1, 5, 3, 2, 3, 0, -1], [0, 2, 3, 2, 5, 3, 2, 0, 3, 5, 6, 5, 8, 6, 5, 3]];
function seq() {
  const c = AU.c; if (!c || c.state != 'running' || document.hidden) return; if (AU.next < c.currentTime - .3) AU.next = c.currentTime + .05;
  while (AU.next < c.currentTime + .16) {
    const s = AU.step, i = s % 16, bar = s / 16 | 0, t = AU.next, I = AU.inten, root = [-12, -10, -7][AU.act % 3], bpm = AU.fever ? 156 : 112 + I * 14; const m = MEL[(bar >> 1) % 3];
    if (i % 8 == 0 || (I > 0 && (i == 3 || i == 11)) || (I > 1 && i % 2 == 0)) taiko(t, i % 8 ? .4 : .8, i % 8 ? 150 : 95);
    if (I > 0 && i % 4 == 2) noise(.04, 7000, .16, { t, m: 1, ty: 'highpass' }); if (AU.fever) noise(.03, 9000, .12, { t, m: 1, ty: 'highpass' }); if (I > 0 && i == 12) noise(.12, 1800, .3, { t, m: 1 });
    if (I > 0 && i % 4 == 0) tone(hz(root - 12 + (bar % 4 == 3 ? 5 : 0)), .3, 'sawtooth', .16, { t, m: 1 });
    const n = m[i]; if (n >= 0 && (bar % 4 < 3 || I > 0) && (I > 0 || i % 2 == 0)) { tone(hz(root + 12 + SC[n]), .42, 'triangle', .3, { t, m: 1 }); tone(hz(root + 24 + SC[n]), .14, 'square', .05, { t, m: 1 }); }
    if (AU.fever && i % 2) tone(hz(root + 24 + SC[(s * 3) % 10]), .12, 'square', .07, { t, m: 1 });
    AU.next += 60 / bpm / 4; AU.step++;
  }
}
const SFX = {
  move: () => tone(420, .04, 'square', .05), rot: () => tone(620, .07, 'triangle', .14, { to: 880 }), lock: () => { tone(150, .1, 'sine', .4, { to: 70 }); noise(.04, 1500, .15); }, slam: () => { tone(120, .22, 'sine', .8, { to: 40 }); noise(.12, 700, .4); },
  fuse: n => [0, 4, 7, 12].forEach((k, i) => tone(hz(12 + k + Math.min(12, n / 2 | 0)), .3, 'triangle', .16, { t: AU.c && AU.c.currentTime + i * .045 })),
  pop: ch => { const b = SC[Math.min(9, ch)] + 12 * (ch > 9 ? 1 : 0); [0, 7, 12].forEach((k, i) => tone(hz(b + 12 + k), .35, 'triangle', .22, { t: AU.c && AU.c.currentTime + i * .03 })); noise(.35, 3800, .35, { to: 900 }); tone(140, .25, 'sine', .5, { to: 45 }); },
  hit: k => { tone(170, .35, 'sawtooth', .3 + k * .2, { to: 40 }); noise(.4, 1200, .5 + k * .3, { to: 180 }); }, hurt: () => { tone(210, .3, 'sawtooth', .35, { to: 60 }); noise(.2, 500, .5); }, parry: () => { [24, 31, 36].forEach(k => tone(hz(k), .6, 'triangle', .22)); noise(.3, 6000, .3); },
  sup: () => { tone(80, .9, 'sawtooth', .3, { to: 900, a: .3 }); noise(.9, 400, .4, { to: 6000 }); }, coin: () => { tone(1320, .08, 'square', .09); tone(1760, .2, 'square', .09, { t: AU.c && AU.c.currentTime + .07 }); }, ui: () => tone(700, .06, 'triangle', .16, { to: 980 }), warn: () => { tone(330, .12, 'square', .1); tone(311, .2, 'square', .1, { t: AU.c && AU.c.currentTime + .13 }); },
  win: () => [0, 5, 7, 12, 17, 19, 24].forEach((k, i) => tone(hz(k), .5, 'triangle', .25, { t: AU.c && AU.c.currentTime + i * .09 })), lose: () => [12, 8, 7, 1, 0].forEach((k, i) => tone(hz(k - 12), .7, 'triangle', .3, { t: AU.c && AU.c.currentTime + i * .17 })), zap: () => { noise(.3, 5000, .5, { to: 700 }); tone(1200, .25, 'sawtooth', .2, { to: 90 }); }, heal: () => [12, 19, 24].forEach((k, i) => tone(hz(k), .3, 'sine', .15, { t: AU.c && AU.c.currentTime + i * .06 }))
};
const buzz = p => { try { S.set.vib && navigator.vibrate && navigator.vibrate(p); } catch (e) { } };
