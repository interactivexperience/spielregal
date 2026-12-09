/* K29 · Glut Spiel – Spielereien. Nur transform/opacity, rAF und IntersectionObserver. Kein Scroll-Hijack: Scrollen bleibt nativ. */
(function () {
  'use strict';
  const root = document.documentElement, $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const motionOn = () => root.dataset.motion !== 'off';
  const fine = matchMedia('(pointer:fine)').matches;

  /* ---------- Bewegung an/aus ---------- */
  const mt = $('[data-mt]');
  const syncMt = () => { mt.setAttribute('aria-pressed', motionOn()); mt.querySelector('span').textContent = motionOn() ? 'Bewegung an' : 'Bewegung aus'; };
  syncMt();
  mt.addEventListener('click', () => { root.dataset.motion = motionOn() ? 'off' : 'on'; try { localStorage.setItem('nk:motion', root.dataset.motion); } catch (e) {} syncMt(); window.NKWater && NKWater.refresh(); });

  /* ---------- Ladezähler (einmal pro Sitzung, < 1,2 s, jede Taste/Klick überspringt) ---------- */
  if (root.classList.contains('is-ld')) {
    const c = $('.ld-c'), t0 = performance.now(), D = 950; let done = false;
    const end = () => { if (done) return; done = true; c.textContent = '100'; root.classList.add('ld-out'); try { sessionStorage.setItem('nk29:ld', '1'); } catch (e) {} setTimeout(() => root.classList.remove('is-ld', 'ld-out'), 900); };
    const tick = now => { if (done) return; const p = Math.min(1, (now - t0) / D), v = Math.round((1 - Math.pow(1 - p, 3)) * 100); c.textContent = String(v).padStart(3, '0'); p < 1 ? requestAnimationFrame(tick) : setTimeout(end, 120); };
    requestAnimationFrame(tick);
    addEventListener('keydown', end, { once: true }); addEventListener('pointerdown', end, { once: true });
  }

  /* ---------- Uhr Hamburg ---------- */
  const fT = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const fZ = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', timeZoneName: 'short' });
  const clk = $('.clk-t'), clkZ = $('.clk-z'), clkF = $('.clk-f');
  const tz = (fZ.formatToParts(new Date()).find(p => p.type === 'timeZoneName') || {}).value || '';
  clkZ.textContent = 'Hamburg ' + tz;
  const tickClk = () => { const s = fT.format(new Date()); clk.textContent = s; clkF.textContent = s.slice(0, 5); };
  tickClk(); setInterval(tickClk, 1000);

  /* ---------- Cursor mit Etikett ---------- */
  const cur = $('.cur'), curL = $('.cur-l');
  if (fine) {
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, on = false, raf = 0;
    const loop = () => { cx += (x - cx) * .22; cy += (y - cy) * .22; cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; raf = (Math.abs(x - cx) + Math.abs(y - cy) > .3) ? requestAnimationFrame(loop) : 0; };
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; if (!on) { on = true; cur.classList.add('on'); cx = x; cy = y; }
      if (!motionOn()) { cx = x; cy = y; cur.style.transform = `translate3d(${x}px,${y}px,0)`; } else if (!raf) raf = requestAnimationFrame(loop);
      const t = e.target.closest && e.target.closest('[data-cur]'), a = e.target.closest && e.target.closest('a,button,summary');
      if (t) { curL.textContent = t.dataset.cur; cur.classList.add('lab'); cur.classList.remove('hov'); }
      else { cur.classList.remove('lab'); cur.classList.toggle('hov', !!a); } }, { passive: true });
    document.addEventListener('pointerleave', () => { on = false; cur.classList.remove('on'); });
    root.classList.add('has-cur');
  }

  /* ---------- Wellen-Buchstaben: Zeichen heben sich um den Zeiger wie eine Welle ---------- */
  $$('.wv').forEach(h => {
    const cs = $$('.wc', h); let px = -1e4, amp = 0, raf = 0, pos = [];
    const meas = () => { pos = cs.map(c => { const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; }); };
    const run = () => {
      raf = 0; const target = px > -1e3 ? 1 : 0; amp += (target - amp) * .12;
      const H = h.getBoundingClientRect().height, R = Math.max(60, H * .9);
      cs.forEach((c, i) => { const p = pos[i]; if (!p) return; const d = (p.x - px) / R, f = Math.exp(-d * d) * amp;
        c.style.transform = f > .002 ? `translate3d(0,${(-f * H * .1).toFixed(2)}px,0) scaleY(${(1 + f * .08).toFixed(3)})` : ''; });
      if (Math.abs(target - amp) > .004) raf = requestAnimationFrame(run);
    };
    h.addEventListener('pointerenter', meas);
    h.addEventListener('pointermove', e => { if (!motionOn() || e.pointerType !== 'mouse') return; px = e.clientX; if (!pos.length) meas(); if (!raf) raf = requestAnimationFrame(run); });
    h.addEventListener('pointerleave', () => { px = -1e4; pos.length && !raf && (raf = requestAnimationFrame(run)); });
    addEventListener('scroll', () => { pos = []; }, { passive: true });
    cs.forEach((c, i) => c.style.setProperty('--i', i));
  });

  /* ---------- Einblenden ---------- */
  const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const t = e.target; t.classList.add('in'); rv.unobserve(t); if (t.classList.contains('wv')) setTimeout(() => t.classList.add('done'), 900 + $$('.wc', t).length * 18); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.wv, .side, .lg-i, .dz-i, .rf-i, .wm-t > *, .wm-y li, .pl li, .aw li, .fq details, .kx-l li, .st-f, .tm-l li, .big-s, .kd-t, .kd-b, .fo-t > *').forEach(el => { el.classList.add('rv'); rv.observe(el); });

  /* Großer Satz: Wörter werden beim Scrollen hell (nur Lesefortschritt, kein Pin) */
  $$('[data-words]').forEach(p => {
    const t = p.innerHTML.split(/\s+/); p.innerHTML = t.map(w => `<span class="w">${w}</span>`).join(' ');
    const ws = $$('.w', p);
    const up = () => { const r = p.getBoundingClientRect(), vh = innerHeight; const prog = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
      const n = motionOn() ? Math.round(prog * ws.length) : ws.length; ws.forEach((w, i) => w.classList.toggle('on', i < n)); };
    addEventListener('scroll', up, { passive: true }); up();
  });

  /* ---------- Marken-Laufband: Tempo und Neigung folgen der Scroll-Geschwindigkeit ---------- */
  const mq = $('[data-mq]');
  if (mq) {
    const rows = $$('.mq-r', mq).map(r => ({ r, dir: +r.dataset.dir, x: 0, w: 0 }));
    let lastY = scrollY, vel = 0, vis = false, raf = 0;
    const meas = () => rows.forEach(o => o.w = o.r.scrollWidth / 2);
    const loop = () => {
      raf = 0; if (!vis || !motionOn()) return;
      const dy = scrollY - lastY; lastY = scrollY; vel += (dy - vel) * .1;
      rows.forEach(o => { o.x += o.dir * (.5 + Math.min(14, Math.abs(vel) * .35)); if (o.x < -o.w) o.x += o.w; if (o.x > 0) o.x -= o.w;
        o.r.style.transform = `translate3d(${o.x.toFixed(1)}px,0,0) skewX(${Math.max(-6, Math.min(6, -vel * .25 * o.dir)).toFixed(2)}deg)`; });
      raf = requestAnimationFrame(loop);
    };
    rows.forEach(o => { if (o.dir > 0) o.x = -1; });
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !raf) { meas(); lastY = scrollY; raf = requestAnimationFrame(loop); } }).observe(mq);
    addEventListener('resize', meas);
  }

  /* ---------- Disziplinen: Akkordeon, Schrift läuft mit Wasser voll ---------- */
  $$('.dz-b').forEach(b => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') === 'true';
    $$('.dz-b').forEach(o => { o.setAttribute('aria-expanded', 'false'); $('#' + o.getAttribute('aria-controls')).hidden = true; });
    if (!open) { b.setAttribute('aria-expanded', 'true'); $('#' + b.getAttribute('aria-controls')).hidden = false; }
  }));

  /* ---------- Stimmen ---------- */
  const tabs = $$('.st-n [role=tab]');
  tabs.forEach((t, i) => t.addEventListener('click', () => {
    tabs.forEach((o, j) => { o.setAttribute('aria-selected', i === j); $('#' + o.getAttribute('aria-controls')).hidden = i !== j; });
    const f = $('#' + t.getAttribute('aria-controls')); f.classList.remove('in'); void f.offsetWidth; f.classList.add('in');
  }));

  /* ---------- Team: Name wählen, Foto wechselt mit steigendem Wasser; Möwen-Modus ---------- */
  const tmM = $('.tm-m'), tmImg = $('img', tmM), tmBtns = $$('.tm-b'), mw = $('.tm-mw');
  let cur0 = tmBtns[0], gull = false;
  const srcOf = b => (gull && b.dataset.alt) ? b.dataset.alt : b.dataset.img;
  const show = (b, force) => {
    if (b === cur0 && !force) return; cur0 = b;
    tmBtns.forEach(o => o.setAttribute('aria-pressed', o === b));
    $('.tm-n').textContent = b.dataset.n; $('.tm-r').textContent = b.dataset.r; $('.tm-d').textContent = b.dataset.d;
    mw.hidden = !b.dataset.alt;
    const s = srcOf(b); tmImg.src = s;
    if (window.NKWater) NKWater.swap(tmM, s);
  };
  tmBtns.forEach(b => {
    b.addEventListener('click', () => show(b));
    if (fine) b.addEventListener('pointerenter', () => { if (motionOn()) show(b); });
    b.addEventListener('focus', () => window.NKWater && NKWater.preload(b.dataset.img));
  });
  mw.addEventListener('click', () => { gull = !gull; mw.setAttribute('aria-pressed', gull); mw.textContent = gull ? 'Mensch-Modus' : 'Möwen-Modus'; show(cur0, true); });
  // Bilder vorladen, sobald das Team in Sicht kommt
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting && window.NKWater) { tmBtns.forEach(b => NKWater.preload(b.dataset.img)); o.disconnect(); } }, { rootMargin: '400px' }).observe(tmM);

  /* ---------- 80 %: Wasserstand schwappt mit dem Zeiger ---------- */
  const fo = $('[data-fill]');
  if (fo) {
    let tilt = 0, tv = 0, lx = null, raf = 0;
    const loop = () => { raf = 0; tv += (-tilt) * .06; tv *= .92; tilt += tv; fo.style.setProperty('--sl', tilt.toFixed(2)); if (Math.abs(tilt) + Math.abs(tv) > .01) raf = requestAnimationFrame(loop); };
    fo.parentElement.addEventListener('pointermove', e => { if (!motionOn()) return; if (lx !== null) tv += Math.max(-1.5, Math.min(1.5, (e.clientX - lx) * .05)); lx = e.clientX; if (!raf) raf = requestAnimationFrame(loop); }, { passive: true });
    fo.parentElement.addEventListener('pointerleave', () => lx = null);
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { fo.classList.add('in'); setTimeout(() => fo.classList.add('settled'), 2600); o.disconnect(); } }, { threshold: .3 }).observe(fo);
  }

  /* ---------- Fortschritt ---------- */
  addEventListener('scroll', () => { const h = document.documentElement.scrollHeight - innerHeight; root.style.setProperty('--sp', h > 0 ? (scrollY / h).toFixed(4) : 0); root.classList.toggle('scrolled', scrollY > 40); }, { passive: true });
})();
