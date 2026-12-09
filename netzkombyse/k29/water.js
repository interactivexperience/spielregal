/* K29 · Wasser – ein WebGL-Kontext für alle Wasserflächen der Seite.
   Jede Fläche (.wq[data-wq]) hat eine eigene 2D-Leinwand; gerendert wird reihum im gemeinsamen WebGL-Kontext und das Ergebnis
   in die Leinwand kopiert. So gibt es nie mehr als einen Kontext und nichts schwimmt beim Scrollen hinterher.
   Wellen: Höhenfeld auf der CPU (Wellengleichung, ~120 Zellen breit), als Textur in den Shader; der Shader verschiebt das Bild
   entlang des Gefälles und setzt ein warmes Glanzlicht (Glut). Übergang zwischen zwei Bildern: Wasserstand steigt von unten.
   Ohne WebGL oder bei „Bewegung aus“ bleibt das <img> sichtbar (html.wq-off). */
(function () {
  'use strict';
  const root = document.documentElement;
  const motionOn = () => root.dataset.motion !== 'off';
  const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true, antialias: false });
  if (!gl) { root.classList.add('wq-off'); window.NKWater = null; return; }

  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision mediump float;
  varying vec2 v;
  uniform sampler2D uA,uB,uH;
  uniform vec4 cA,cB;          // Ausschnitt: xy = Skalierung, zw = Versatz (object-fit: cover)
  uniform vec2 uT;             // Texelgröße Höhenfeld
  uniform float uMix,uTime,uStr,uRefl,uAmb,uHasB;
  float hh(vec2 q){return texture2D(uH,q).r-.5;}
  float n2(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
  float vn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
    return mix(mix(n2(i),n2(i+vec2(1,0)),f.x),mix(n2(i+vec2(0,1)),n2(i+vec2(1,1)),f.x),f.y);}
  vec4 tex(sampler2D s,vec4 c,vec2 q){vec2 u=q*c.xy+c.zw;
    if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);return texture2D(s,u);}
  void main(){
    vec2 uv=vec2(v.x,1.-v.y);                     // oben links = 0,0
    vec2 g=vec2(hh(uv+vec2(uT.x,0.))-hh(uv-vec2(uT.x,0.)),hh(uv+vec2(0.,uT.y))-hh(uv-vec2(0.,uT.y)));
    // Grundbewegung (Spiegelung im Hafenbecken / leichtes Atmen)
    float a=uAmb*(sin(uv.y*38.-uTime*1.6+sin(uv.x*6.+uTime)*1.2)*.5+sin(uv.y*71.+uTime*2.3)*.25);
    g+=vec2(a*.012,a*.004);
    vec2 d=g*uStr;
    vec2 q=uv+d;
    if(uRefl>0.){q.x+=sin(uv.y*90.+uTime*3.)*.0025*uv.y;}
    vec4 col=tex(uA,cA,q);
    if(uHasB>.5){
      // Wasserstand steigt von unten: welliger Rand, kräftige Verzerrung genau am Rand
      float lev=uMix*1.35-.15;
      float f=(1.-uv.y)+sin(uv.x*11.+uTime*4.)*.035+(vn(uv*5.+uTime*.6)-.5)*.12;
      float edge=exp(-abs(f-lev)*18.);
      vec2 dq=vec2(0.,-.05)*edge+d*(1.+edge*3.);
      vec4 a0=tex(uA,cA,uv+dq);
      vec4 b0=tex(uB,cB,uv+dq*1.2);
      col=mix(a0,b0,smoothstep(lev+.03,lev-.03,f));
      col.rgb+=vec3(1.,.42,.12)*edge*.35*max(col.a,.25);
      col.a=max(col.a,edge*.35);
    }
    // Glanz: Licht von oben links, warm
    float sp=clamp((-g.x+g.y)*uStr*26.,0.,1.);
    col.rgb+=vec3(1.,.62,.32)*sp*.55*col.a;
    col.rgb-=vec3(.15,.2,.25)*clamp((g.x-g.y)*uStr*18.,0.,1.)*col.a;
    if(uRefl>0.){
      float fade=smoothstep(1.,.05,uv.y);      // nach unten auslaufen
      col*=fade*.85;
      col.rgb=mix(col.rgb,col.rgb*vec3(1.,.55,.3),.45);
    }
    gl_FragColor=col;
  }`;
  function sh(t, s) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  let prog;
  try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog)); }
  catch (err) { console.warn('K29 Wasser:', err); root.classList.add('wq-off'); window.NKWater = null; return; }
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const ap = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uA', 'uB', 'uH', 'cA', 'cB', 'uT', 'uMix', 'uTime', 'uStr', 'uRefl', 'uAmb', 'uHasB'].forEach(k => U[k] = gl.getUniformLocation(prog, k));
  gl.uniform1i(U.uA, 0); gl.uniform1i(U.uB, 1); gl.uniform1i(U.uH, 2);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.disable(gl.DEPTH_TEST); gl.enable(gl.SCISSOR_TEST);

  // ---------- Texturen ----------
  const texCache = new Map();
  function mkTex(src) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    return { t, w: 1, h: 1, ok: false, src };
  }
  function upload(o, el) {
    gl.bindTexture(gl.TEXTURE_2D, o.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el);
    o.w = el.naturalWidth || el.width; o.h = el.naturalHeight || el.height; o.ok = true;
  }
  function texFor(src) {
    if (texCache.has(src)) return texCache.get(src);
    const o = mkTex(src); texCache.set(src, o);
    o.ready = new Promise(res => { const im = new Image(); im.decoding = 'async'; im.onload = () => { upload(o, im); res(o); items.forEach(it => it.dirty = true); }; im.onerror = () => res(o); im.src = src; });
    return o;
  }
  function texFromCanvas(c) { const o = mkTex('canvas'); upload(o, c); o.ready = Promise.resolve(o); return o; }

  // ---------- Höhenfeld ----------
  function Sim(w, h) { this.w = w; this.h = h; this.a = new Float32Array(w * h); this.b = new Float32Array(w * h); this.px = new Uint8Array(w * h); this.e = 0;
    this.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.push(); }
  Sim.prototype.drop = function (x, y, r, s) { // x,y in 0..1
    const w = this.w, h = this.h, cx = x * w, cy = y * h;
    for (let j = Math.max(1, Math.floor(cy - r)); j < Math.min(h - 1, Math.ceil(cy + r)); j++)
      for (let i = Math.max(1, Math.floor(cx - r)); i < Math.min(w - 1, Math.ceil(cx + r)); i++) {
        const d = Math.hypot(i - cx, j - cy) / r; if (d < 1) this.a[j * w + i] += s * (Math.cos(d * Math.PI) * .5 + .5);
      }
    this.e = 1;
  };
  Sim.prototype.step = function (damp) {
    const w = this.w, h = this.h, a = this.a, b = this.b; let en = 0;
    for (let j = 1; j < h - 1; j++) { const r = j * w;
      for (let i = 1; i < w - 1; i++) { const k = r + i;
        const v = ((a[k - 1] + a[k + 1] + a[k - w] + a[k + w]) * .5 - b[k]) * damp; b[k] = v; en += v < 0 ? -v : v; } }
    this.a = b; this.b = a; this.e = en / (w * h);
  };
  Sim.prototype.push = function () {
    const a = this.a, p = this.px; for (let k = 0; k < a.length; k++) { let v = 128 + a[k] * 90; p[k] = v < 0 ? 0 : v > 255 ? 255 : v; }
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, this.w, this.h, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, p);
    gl.activeTexture(gl.TEXTURE0);
  };

  // ---------- Flächen ----------
  const items = [];
  const DPR = () => Math.min(window.devicePixelRatio || 1, 1.6);
  const MODES = { img: { str: .09, amb: 0, refl: 0, fit: [.5, .5] }, team: { str: .07, amb: 0, refl: 0, fit: [.5, 1] }, refl: { str: .16, amb: 1, refl: 1, fit: [.5, 0], flip: 1 }, text: { str: .12, amb: .35, refl: 0, fit: [.5, .5] } };

  function textCanvas(el) {
    const r = el.getBoundingClientRect(), d = DPR(), c = document.createElement('canvas');
    c.width = Math.max(2, Math.round(r.width * d)); c.height = Math.max(2, Math.round(r.height * d));
    const x = c.getContext('2d'), t = el.dataset.text;
    let fs = c.height * .92; x.font = `800 ${fs}px Bricolage, Sora, sans-serif`;
    const mw = x.measureText(t).width; if (mw > c.width * .98) { fs *= c.width * .98 / mw; x.font = `800 ${fs}px Bricolage, Sora, sans-serif`; }
    const gr = x.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, '#FF7A2E'); gr.addColorStop(1, '#C21F0B');
    x.fillStyle = gr; x.textBaseline = 'alphabetic'; x.letterSpacing = '-0.04em';
    x.fillText(t, 0, c.height * .8);
    return c;
  }

  function add(el) {
    const mode = el.dataset.wq, M = MODES[mode] || MODES.img, c = el.querySelector('canvas');
    const it = { el, c, ctx: c.getContext('2d'), M, mode, w: 0, h: 0, vis: false, dirty: true, mix: 0, mixTo: 0, A: null, B: null, last: null, pend: null };
    if (mode === 'text') { document.fonts && document.fonts.ready.then(() => { it.A = texFromCanvas(textCanvas(el)); it.dirty = true; }); }
    else it.A = texFor(el.dataset.src);
    items.push(it); size(it); io.observe(el);
    const pt = e => {
      if (!motionOn()) return;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) { it.last = null; return; }
      const L = it.last || { x, y }, dist = Math.hypot((x - L.x) * it.sim.w, (y - L.y) * it.sim.h), n = Math.min(8, Math.ceil(dist / 2) || 1);
      const s = Math.min(1.6, .35 + dist * .06) * (e.pointerType === 'touch' ? 1.4 : 1);
      for (let i = 1; i <= n; i++) it.sim.drop(L.x + (x - L.x) * i / n, L.y + (y - L.y) * i / n, 2.6, s / n * 1.4);
      it.last = { x, y }; kick();
    };
    // Fläche selbst oder ein übergeordneter Link nimmt den Zeiger an (Referenzen: ganze Karte)
    const host = el.closest('a') || el;
    host.addEventListener('pointermove', pt, { passive: true });
    host.addEventListener('pointerdown', e => { pt(e); const r = c.getBoundingClientRect(); if (motionOn()) { it.sim.drop((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, 5, -3); kick(); } }, { passive: true });
    host.addEventListener('pointerleave', () => it.last = null);
    return it;
  }
  function size(it) {
    const r = it.el.getBoundingClientRect(), d = DPR();
    const w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d));
    if (w === it.w && h === it.h) return;
    it.w = w; it.h = h; it.c.width = w; it.c.height = h;
    const sw = it.mode === 'refl' ? 90 : 120, sh2 = Math.max(8, Math.round(sw * h / w));
    if (!it.sim || it.sim.w !== sw || it.sim.h !== sh2) it.sim = new Sim(sw, sh2);
    if (it.mode === 'text' && it.A && document.fonts) it.A = texFromCanvas(textCanvas(it.el));
    it.dirty = true;
  }
  function cover(tx, w, h, fit, flip) { // liefert vec4 Skalierung/Versatz für object-fit: cover mit Anker
    const ia = tx.w / tx.h, ca = w / h; let sx = 1, sy = 1;
    if (ia > ca) sx = ca / ia; else sy = ia / ca;
    let ox = (1 - sx) * fit[0], oy = (1 - sy) * fit[1];
    if (flip) { sy = -sy; oy = 1 - oy; }  // Spiegelung: oben im Feld = unten im Bild
    return [sx, sy, ox, oy];
  }

  const io = new IntersectionObserver(es => es.forEach(en => { const it = items.find(i => i.el === en.target); if (it) { it.vis = en.isIntersecting; if (it.vis) { it.dirty = true; kick(); } } }), { rootMargin: '120px' });
  addEventListener('resize', () => { items.forEach(size); kick(); });

  // ---------- Schleife ----------
  let raf = 0, t0 = performance.now();
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }
  function loop(now) {
    raf = 0; let again = false; const time = (now - t0) / 1000, mo = motionOn();
    for (const it of items) {
      if (!it.vis || !it.A || !it.A.ok) continue;
      const amb = mo ? it.M.amb : 0;
      const live = mo && (it.sim.e > .0004 || amb > 0 || it.mixTo !== it.mix || it.B);
      if (!live && !it.dirty) continue;
      if (mo) { it.sim.step(it.mode === 'refl' ? .975 : .968); it.sim.step(it.mode === 'refl' ? .975 : .968); }
      if (it.B) { // Übergang
        it.mix = Math.min(1, it.mix + (mo ? .018 : 1));
        if (it.mix >= 1) { it.A = it.B; it.B = null; it.mix = 0; it.mixTo = 0; it.el.classList.remove('is-mix'); }
        else if (mo && Math.random() < .5) { it.sim.drop(Math.random(), 1 - (it.mix * 1.35 - .15), 3, .7); }
      }
      it.sim.push(); draw(it, time, amb);
      it.dirty = false; again = again || mo;
    }
    if (again) kick();
  }
  function draw(it, time, amb) {
    if (cv.width < it.w || cv.height < it.h) { cv.width = Math.max(cv.width, it.w); cv.height = Math.max(cv.height, it.h); }
    gl.viewport(0, 0, it.w, it.h); gl.scissor(0, 0, it.w, it.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, it.A.t);
    gl.uniform4fv(U.cA, cover(it.A, it.w, it.h, it.M.fit, it.M.flip));
    if (it.B && it.B.ok) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, it.B.t); gl.uniform4fv(U.cB, cover(it.B, it.w, it.h, it.M.fit, it.M.flip)); gl.uniform1f(U.uHasB, 1); }
    else gl.uniform1f(U.uHasB, 0);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, it.sim.t); gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(U.uT, 1 / it.sim.w, 1 / it.sim.h);
    gl.uniform1f(U.uMix, it.mix); gl.uniform1f(U.uTime, time); gl.uniform1f(U.uStr, it.M.str); gl.uniform1f(U.uRefl, it.M.refl); gl.uniform1f(U.uAmb, amb);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    it.ctx.clearRect(0, 0, it.w, it.h);
    it.ctx.drawImage(cv, 0, cv.height - it.h, it.w, it.h, 0, 0, it.w, it.h);
  }

  document.querySelectorAll('.wq[data-wq]').forEach(add);
  root.classList.add('wq-on');

  window.NKWater = {
    // Bild einer Fläche wechseln, mit steigendem Wasserstand
    swap(el, src) {
      const it = items.find(i => i.el === el); if (!it) return;
      const T = texFor(src);
      T.ready.then(() => {
        if (it.A === T) return;
        if (!motionOn()) { it.A = T; it.dirty = true; kick(); return; }
        if (it.B) it.A = it.B;
        it.B = T; it.mix = 0; it.mixTo = 1; it.el.classList.add('is-mix');
        for (let i = 0; i < 6; i++) it.sim.drop(Math.random(), .95, 4, 1.2);
        kick();
      });
    },
    preload(src) { texFor(src); },
    splash(el, x, y, s) { const it = items.find(i => i.el === el); if (it && motionOn()) { it.sim.drop(x, y, 4, s || 2); kick(); } },
    refresh() { items.forEach(i => { i.dirty = true; size(i); }); kick(); },
  };
})();
