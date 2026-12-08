/* Konzept 23 · Pille Startseite (Basis K14 · Pille) – ruhige Möwe mit Blick, aufklappbare Leistungskarten, magnetische Knöpfe, große Projekt-Vorschau am Zeiger (alles transform/opacity) */
(() => {
  const { $, $$, motionOn } = window.NK || {};
  if (!$) return;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- Möwe: ruhig wie ein Sitzvogel. Nur der Vogel bewegt sich (Hintergrund und Boden stehen still):
     Blick folgt dem Zeiger, im Leerlauf selten blinzeln, umschauen, picken, Gefieder schütteln, kleiner Hüpfer ---------- */
  const gull = $('[data-gull]');
  if (gull) {
    const head = $('.gh', gull), body = $('.gb', gull), lid = $('.lid', gull);
    let last = performance.now(), cur = { r: 0, x: 0, y: 0 }, tgt = { r: 0, x: 0, y: 0 }, raf = 0, busy = false, lastAct = -1;
    const eye = () => { const r = gull.getBoundingClientRect(); return { x: r.left + r.width * .52, y: r.top + r.height * .17 }; };
    const loop = () => { cur.r += (tgt.r - cur.r) * .08; cur.x += (tgt.x - cur.x) * .08; cur.y += (tgt.y - cur.y) * .08;
      head.style.transform = `rotate(${cur.r.toFixed(2)}deg)`;
      raf = (Math.abs(tgt.r - cur.r) + Math.abs(tgt.x - cur.x) + Math.abs(tgt.y - cur.y) > .02) ? requestAnimationFrame(loop) : 0; };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    addEventListener('pointermove', e => { if (!motionOn()) return; last = performance.now();
      const c = eye(), dx = clamp((e.clientX - c.x) / Math.max(260, gull.offsetWidth * .9), -1, 1), dy = clamp((c.y - e.clientY) / Math.max(260, gull.offsetHeight * .5), -1, 1);
      tgt.r = dy * 9 - dx * 4; tgt.x = 0; tgt.y = 0; kick(); }, { passive: true });
    const blink = () => lid && lid.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)', offset: .4 }, { transform: 'scaleY(0)' }], { duration: 260, easing: 'ease-in-out' });
    const both = (kf, o) => { body.animate(kf.body || kf, o); return head.animate(kf.head || kf, o); };

    /* Flügel flattern (Klick auf die Möwe oder im Leerlauf), Blinzeln und Schweif bleiben fein */
    const wing = $('.gw', gull);
    const flap = () => wing && wing.animate([{ rotate: '0deg' }, { rotate: '-14deg', offset: .12 }, { rotate: '3deg', offset: .24 }, { rotate: '-12deg', offset: .38 }, { rotate: '2deg', offset: .52 }, { rotate: '-8deg', offset: .68 }, { rotate: '0deg' }], { duration: 1100, easing: 'ease-in-out' });
    const hop = () => { gull.animate([{ translate: '0 0' }, { translate: '0 -16px', offset: .35 }, { translate: '0 0', offset: .7 }, { translate: '0 -3px', offset: .85 }, { translate: '0 0' }], { duration: 900, easing: 'cubic-bezier(.45,0,.2,1)' }); return flap(); };
    gull.style.pointerEvents = 'auto'; gull.style.cursor = 'pointer'; gull.addEventListener('click', () => { if (motionOn() && !busy) { busy = true; hop().finished.then(() => { busy = false; }, () => { busy = false; }); } });
    const ease = 'cubic-bezier(.45,0,.2,1)';
    const acts = [
      () => { blink(); return head.animate([{ rotate: '0deg' }, { rotate: '0deg' }], { duration: 300 }); },
      () => head.animate([{ rotate: '0deg', translate: '0 0' }, { rotate: '-6deg', translate: '-4px 2px', offset: .3 }, { rotate: '7deg', translate: '5px -3px', offset: .68 }, { rotate: '0deg', translate: '0 0' }], { duration: 3600, easing: ease }),
      () => head.animate([{ rotate: '0deg', translate: '0 0' }, { rotate: '-13deg', translate: '-6px 10px', offset: .18 }, { rotate: '1deg', translate: '0 0', offset: .34 }, { rotate: '-13deg', translate: '-6px 10px', offset: .52 }, { rotate: '0deg', translate: '0 0' }], { duration: 1700, easing: ease }),
      () => { body.animate([{ rotate: '0deg' }, { rotate: '1.4deg' }, { rotate: '-1.4deg' }, { rotate: '1.1deg' }, { rotate: '-1.1deg' }, { rotate: '0deg' }], { duration: 650, iterations: 2 }); return head.animate([{ rotate: '0deg' }, { rotate: '4deg' }, { rotate: '-4deg' }, { rotate: '3deg' }, { rotate: '-3deg' }, { rotate: '0deg' }], { duration: 650, iterations: 2 }); },
      () => hop(),
    ];
    setInterval(() => {
      if (busy || !motionOn() || document.hidden || performance.now() - last < 3000) return;
      const r = gull.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      let i; do { i = Math.random() < .4 ? 0 : 1 + Math.floor(Math.random() * (acts.length - 1)); } while (i === lastAct && acts.length > 1); lastAct = i;
      busy = true; tgt.r = 0; tgt.x = 0; tgt.y = 0; kick();
      const a = acts[i](); (a.finished || Promise.resolve()).then(() => { busy = false; }, () => { busy = false; });
    }, 3600);
    /* gelegentliches Blinzeln, auch wenn der Zeiger sich bewegt */
    setInterval(() => { if (motionOn() && !document.hidden && Math.random() < .5) blink(); }, 5200);
  }


  /* Leistungen: Karten klappen per Klick auf */
  $$('.caps>li').forEach(li => { const b = $('.ch', li), p = $('.cb', li);
    b.addEventListener('click', () => { const was = li.classList.contains('open');
      $$('.caps>li').forEach(o => { o.classList.remove('open'); $('.ch', o).setAttribute('aria-expanded', 'false'); $('.cb', o).hidden = true; });
      if (!was) { li.classList.add('open'); b.setAttribute('aria-expanded', 'true'); p.hidden = false; } }); });

  /* Hamburger Uhr im Footer */
  const clk = $('[data-clock]');
  if (clk) { const t = () => { clk.textContent = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' }).format(new Date()); }; t(); setInterval(t, 20000); }

  /* Stimmen: ein Zitat im Fokus, Auswahl darunter */
  const vox = $('.vox');
  if (vox) { const qs = $$('.vq', vox), bs = $$('.vsel button', vox);
    bs.forEach((b, i) => b.addEventListener('click', () => { qs.forEach((q, j) => q.classList.toggle('on', j === i)); bs.forEach((x, j) => x.setAttribute('aria-selected', String(j === i))); })); }

  if (!fine) return;

  /* Magnetische Knöpfe */
  $$('[data-mag]').forEach(b => {
    b.addEventListener('pointermove', e => { if (!motionOn()) return; const r = b.getBoundingClientRect();
      b.style.transform = `translate3d(${((e.clientX - r.left) / r.width - .5) * 14}px,${((e.clientY - r.top) / r.height - .5) * 10}px,0)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });


    /* Projekt-Vorschau: groß, folgt dem Zeiger weich und ragt über die Zeile; Format je Projekt */
  const pv = $('.pv'), work = $('[data-work]'), pc = $('.pc');
  if (pv && work) {
    const img = $('img', pv); let x = 0, y = 0, cx = 0, cy = 0, raf = 0, shown = false;
    const loop = () => { cx += (x - cx) * .16; cy += (y - cy) * .16;
      const sk = Math.max(-8, Math.min(8, (x - cx) * .08));
      pv.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0) scale(${shown ? 1 : .86}) rotate(${(shown ? sk : -3).toFixed(2)}deg)`;
      raf = (Math.abs(x - cx) + Math.abs(y - cy) > .4 || shown !== pv.classList.contains('on')) ? requestAnimationFrame(loop) : 0; };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const place = e => { const w = pv.offsetWidth, h = pv.offsetHeight;
      x = Math.min(innerWidth - w - 16, Math.max(16, e.clientX + 60));      // rechts vom Zeiger, ragt über die Zeile hinaus
      y = Math.min(innerHeight - h - 16, Math.max(16, e.clientY - h * .55)); };
    $$('a', work).forEach(a => {
      a.addEventListener('pointerenter', e => { if (!motionOn() || !a.dataset.src) return; img.src = a.dataset.src; shown = true; pv.classList.add('on'); if (pc) { pc.classList.add('on'); pc.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`; } place(e); if (!pv.dataset.init) { cx = x; cy = y; pv.dataset.init = 1; } kick(); });
      a.addEventListener('pointermove', e => { if (!shown) return; place(e); if (pc) pc.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`; kick(); });
      a.addEventListener('pointerleave', () => { shown = false; pv.classList.remove('on'); if (pc) pc.classList.remove('on'); kick(); });
    });
    addEventListener('scroll', () => { if (shown) { shown = false; pv.classList.remove('on'); if (pc) pc.classList.remove('on'); kick(); } }, { passive: true });
  }
})();

/* ---------- Team-Karten: Ziehen mit der Maus, Antippen zeigt die Beschreibung ---------- */
(() => {
  const row = document.querySelector('[data-trow]'); if (!row) return;
  let down = false, sx = 0, sl = 0, moved = false;
  row.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = row.scrollLeft; row.classList.add('drag'); });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; row.scrollLeft = sl - dx; });
  addEventListener('pointerup', () => { if (!down) return; down = false; row.classList.remove('drag'); });
  const rm = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flip = (c, on) => { if (c.classList.contains('bk') === on || c._fl) return; c.setAttribute('aria-expanded', String(on));
    if (rm() || !c.animate) { c.classList.toggle('bk', on); return; } c._fl = 1; { const rr = row.getBoundingClientRect(), cr = c.getBoundingClientRect(); row.style.perspectiveOrigin = `${cr.left + cr.width / 2 - rr.left + row.scrollLeft}px ${cr.top + cr.height / 2 - rr.top}px`; }
    const a = c.animate([{ rotate: 'y 0deg' }, { rotate: 'y 90deg' }], { duration: 240, easing: 'cubic-bezier(.55,0,1,.45)' });
    a.onfinish = () => { c.classList.toggle('bk', on); const b = c.animate([{ rotate: 'y -90deg' }, { rotate: 'y 0deg' }], { duration: 300, easing: 'cubic-bezier(0,.55,.45,1)' }); b.onfinish = () => { c._fl = 0; }; }; };
  row.addEventListener('click', e => { const c = e.target.closest('.tc'); if (!c || moved) return; const on = !c.classList.contains('bk'); row.querySelectorAll('.tc.bk').forEach(x => { if (x !== c) flip(x, false); }); flip(c, on); });
  row.addEventListener('keydown', e => { const c = e.target.closest && e.target.closest('.tc'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); flip(c, !c.classList.contains('bk')); } });
  row.addEventListener('keydown', e => { if (e.target !== row) return; if (e.key === 'ArrowRight') row.scrollBy({ left: 300, behavior: 'smooth' }); if (e.key === 'ArrowLeft') row.scrollBy({ left: -300, behavior: 'smooth' }); });
})();

/* ---------- Kontakt: E-Mail-Adresse kopieren ---------- */
(() => {
  const btn = document.querySelector('[data-copy]'); if (!btn) return;
  const lab = btn.querySelector('[data-copy-l]'), st = document.querySelector('[data-copy-s]'); let t;
  btn.addEventListener('click', async () => {
    const v = btn.dataset.copy; let ok = false;
    try { await navigator.clipboard.writeText(v); ok = true; } catch (e) { try { const ta = document.createElement('textarea'); ta.value = v; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e2) { /* nichts */ } }
    lab.textContent = ok ? 'Kopiert ✓' : 'Bitte markieren'; if (st) st.textContent = ok ? 'E-Mail-Adresse kopiert' : 'Kopieren nicht möglich';
    clearTimeout(t); t = setTimeout(() => { lab.textContent = 'E-Mail kopieren'; }, 2200);
  });
})();

/* Team: Kopf immer gleich groß und auf gleicher Höhe (aus gemessener Kopfoberkante und Kopfbreite) */
(() => {
  const ws = [...document.querySelectorAll('.tc-w[data-top]')]; if (!ws.length) return;
  const fit = () => ws.forEach(w => { const img = w.querySelector('img'), cw = w.clientWidth, ch = w.clientHeight; if (!cw || !ch) return;
    const top = +w.dataset.top, hw = +w.dataset.hw, sc = Math.min(1.3, Math.max(1, 330 / hw));
    const ih = Math.max(cw / .8, ch), tgt = .1 * ch;
    let ty = tgt - top * ih * sc; ty = Math.min(0, Math.max(ch - ih * sc, ty));
    img.style.transform = `translateY(${ty.toFixed(1)}px) scale(${sc.toFixed(3)})`; });
  fit(); addEventListener('resize', fit); if (document.fonts) document.fonts.ready.then(fit); addEventListener('load', fit);
})();

/* Leistungen nach Vorlage: drei Bahnen, eine offen und breit, die anderen schmal mit senkrechtem Wort */
(() => {
  const r = document.querySelector('[data-lb]'); if (!r) return;
  const ps = [...r.querySelectorAll('.lv-p')];
  const open = i => ps.forEach((q, j) => { q.classList.toggle('on', i === j); q.querySelector('.lv-h').setAttribute('aria-expanded', String(i === j)); });
  ps.forEach((p, i) => p.querySelector('.lv-h').addEventListener('click', () => open(i)));
  /* Hover öffnet die Bahn (Maus, Desktop), mit kurzer Verzögerung gegen Flackern beim Überfahren */
  const hov = matchMedia('(hover:hover) and (pointer:fine) and (min-width:861px)'); let tm;
  ps.forEach((p, i) => { p.addEventListener('pointerenter', () => { if (!hov.matches) return; clearTimeout(tm); tm = setTimeout(() => open(i), 140); }); p.addEventListener('pointerleave', () => clearTimeout(tm)); });
})();

/* ---------- K23: Hell/Dunkel-Umschalter (gespeichert unter nk:theme) ---------- */
(() => {
  const root = document.documentElement, meta = document.querySelector('meta[name=theme-color]');
  const set = (t, save) => { root.dataset.theme = t; if (meta) meta.content = t === 'light' ? '#F4EDE1' : '#000000';
    const l = t === 'light' ? 'Zum dunklen Modus wechseln' : 'Zum hellen Modus wechseln';
    document.querySelectorAll('[data-theme-toggle]').forEach(b => { b.setAttribute('aria-label', l); b.title = l; });
    if (save) try { localStorage.setItem('nk28:theme', t); } catch (e) {} };
  set(root.dataset.theme === 'light' ? 'light' : 'dark', false);
  document.querySelectorAll('[data-theme-toggle]').forEach(b => b.addEventListener('click', () => set(root.dataset.theme === 'light' ? 'dark' : 'light', true)));
})();

/* ---------- K23: Menü-Reiter ---------- */
(() => {
  const tabs = [...document.querySelectorAll('.mn-t [role=tab]')]; if (!tabs.length) return;
  document.querySelectorAll('.mn-p').forEach(p => [...p.children].forEach((li, i) => li.style.setProperty('--n', i)));
  const sel = (t, focus) => tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
    document.getElementById(x.getAttribute('aria-controls')).hidden = !on; if (on && focus) x.focus(); });
  tabs.forEach((t, i) => { t.addEventListener('click', () => sel(t));
    t.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && matchMedia('(min-width:861px)').matches) sel(t); });
    t.addEventListener('keydown', e => { const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!k) return; e.preventDefault(); sel(tabs[(i + k + tabs.length) % tabs.length], true); }); });
  sel(tabs[0]);
  document.querySelectorAll('.mn a').forEach(a => a.addEventListener('click', () => { if (document.documentElement.classList.contains('menu-open')) document.querySelector('[data-menu-close]')?.click(); }));
})();

/* ---------- K23: Projekt anfragen (Dialog mit Nachricht-Formular, öffnet das Mailprogramm) ---------- */
(() => {
  const dl = document.getElementById('anfrage'); if (!dl || !dl.showModal) return;
  const start = dl.querySelector('[data-view=start]'), form = dl.querySelector('[data-view=form]'), err = dl.querySelector('[data-ferr]');
  const view = v => { start.hidden = v !== 'start'; form.hidden = v !== 'form'; (v === 'form' ? form.querySelector('select') : start.querySelector('a,button'))?.focus(); };
  document.querySelectorAll('[data-ask]').forEach(b => b.addEventListener('click', e => { if (b.tagName === 'A') e.preventDefault();
    if (document.documentElement.classList.contains('menu-open')) document.querySelector('[data-menu-close]')?.click();
    dl.showModal(); const k = b.dataset.ask;
    if (k === 'form' || k === 'foerder') { view('form'); if (k === 'foerder') form.thema.value = 'Fördermittel-Beratung'; } else view('start'); }));
  dl.querySelector('[data-dl-close]').addEventListener('click', () => dl.close());
  dl.addEventListener('click', e => { if (e.target === dl) dl.close(); });
  dl.querySelector('[data-goform]').addEventListener('click', () => view('form'));
  dl.querySelector('[data-goback]').addEventListener('click', () => view('start'));
  form.addEventListener('submit', e => { e.preventDefault(); let bad = null;
    ['thema', 'name', 'firma', 'email', 'tel'].forEach(n => { const f = form[n], ok = f.value.trim() && (n !== 'email' || /.+@.+\..+/.test(f.value)); f.setAttribute('aria-invalid', String(!ok)); if (!ok && !bad) bad = f; });
    const cap = form.cap; const cok = cap.value.trim() === '6'; cap.setAttribute('aria-invalid', String(!cok)); if (!cok && !bad) bad = cap;
    if (bad) { err.textContent = cok ? 'Bitte alle Pflichtfelder ausfüllen.' : 'Bitte die Rechenaufgabe lösen.'; bad.focus(); return; }
    err.textContent = '';
    const v = n => form[n].value.trim();
    const body = `Thema: ${v('thema')}\nName: ${v('name')}\nFirma: ${v('firma')}\nE-Mail: ${v('email')}\nTelefon: ${v('tel')}\n\n${v('msg')}`;
    err.textContent = 'Ihr Mailprogramm öffnet sich mit der fertigen Nachricht. Falls nicht, schreiben Sie bitte direkt an ahoi@netzkombyse.de.';
    location.href = `mailto:ahoi@netzkombyse.de?subject=${encodeURIComponent('Projektanfrage: ' + v('thema'))}&body=${encodeURIComponent(body)}`;
  });
})();

/* ---------- K23: Team-Zähler und Pfeile ---------- */
(() => {
  const row = document.querySelector('[data-trow]'), cur = document.querySelector('[data-tcur]'); if (!row || !cur) return;
  const cards = [...row.querySelectorAll('.tc')];
  const idx = () => { const x = row.scrollLeft + parseFloat(getComputedStyle(row).paddingLeft); let b = 0, d = 1e9; cards.forEach((c, i) => { const dd = Math.abs(c.offsetLeft - x); if (dd < d) { d = dd; b = i; } }); return b; };
  const upd = () => { const k = idx(); cur.textContent = String(k + 1).padStart(2, '0'); cards.forEach((c, i) => c.classList.toggle('cur', i === k)); };
  row.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
  const go = k => { const i = Math.max(0, Math.min(cards.length - 1, idx() + k)); row.scrollTo({ left: cards[i].offsetLeft - parseFloat(getComputedStyle(row).paddingLeft), behavior: document.documentElement.dataset.motion === 'off' ? 'auto' : 'smooth' }); };
  document.querySelector('[data-tprev]')?.addEventListener('click', () => go(-1));
  document.querySelector('[data-tnext]')?.addEventListener('click', () => go(1));
  upd();
})();

/* ============ K24 · aus K22 „Glut Klartext“ übernommen ============ */
/* Marken-Laufband: läuft langsam von allein (ca. 28 px/s), pausiert bei Hover, Ziehen oder ausgeschalteter Bewegung; wischen/ziehen geht immer */
(() => {
  const rows = [...document.querySelectorAll('.gm')].map(r => ({ r, d: +r.querySelector('.gm-t').dataset.mq, user: 0, prog: false })); if (!rows.length) return;
  const on = () => document.documentElement.dataset.motion !== 'off' && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  let T = 0, last = 0, hov = false;
  const half = m => m.r.scrollWidth / 2, base = m => half(m) * .25 + T * m.d;
  const set = (m, v) => { const h = half(m); if (!h) return; m.prog = true; m.r.scrollLeft = ((v % h) + h) % h; };
  const pos = () => rows.forEach(m => set(m, base(m) + m.user));
  rows.forEach(m => {
    m.r.addEventListener('scroll', () => { if (m.prog) { m.prog = false; return; } const h = half(m);
      if (m.r.scrollLeft < 40) { m.prog = true; m.r.scrollLeft += h; } else if (m.r.scrollLeft > h) { m.prog = true; m.r.scrollLeft -= h; }
      m.user = m.r.scrollLeft - base(m); }, { passive: true });
    let dx = null, sl = 0;
    m.r.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; dx = e.clientX; sl = m.r.scrollLeft; m.r.setPointerCapture(e.pointerId); m.r.classList.add('drag'); });
    m.r.addEventListener('pointermove', e => { if (dx !== null) m.r.scrollLeft = sl - (e.clientX - dx); });
    const end = () => { dx = null; m.r.classList.remove('drag'); }; m.r.addEventListener('pointerup', end); m.r.addEventListener('pointercancel', end);
  });
  const box = document.querySelector('.gms');
  box.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hov = true; }); box.addEventListener('pointerleave', () => { hov = false; });
  addEventListener('resize', pos); addEventListener('load', pos); pos();
  const tick = t => { const dt = last ? Math.min(t - last, 100) : 0; last = t;
    if (on() && !hov && !rows.some(m => m.r.classList.contains('drag')) && !document.hidden) { T += dt * .028; pos(); }
    requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
})();

/* Referenzen „Ziehen mit Schwung“: ziehen (Maus/Finger), Mausrad seitlich oder Shift, Tab-Fokus; Trägheit, Neigung, Bild-Parallaxe, Fortschrittsbalken */
(() => {
  const vp = document.querySelector('[data-zs]'); if (!vp) return;
  const tr = vp.querySelector('.zs-tr'), bar = vp.parentElement.querySelector('.zs-bar'), cds = [...tr.children], ims = cds.map(c => c.querySelector('.zs-im>img'));
  const RM = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  let t = 0, cur = 0, max = 0, d = false, x = 0, moved = 0;
  const mx = () => { max = Math.max(0, tr.scrollWidth - vp.clientWidth + parseFloat(getComputedStyle(vp).paddingLeft) * 2); t = cl(t, 0, max); }; mx(); addEventListener('resize', mx); addEventListener('load', mx);
  vp.addEventListener('pointerdown', e => { d = true; moved = 0; x = e.clientX; vp.classList.add('dn'); });
  addEventListener('pointermove', e => { if (!d) return; const dx = e.clientX - x; x = e.clientX; moved += Math.abs(dx); t = cl(t - dx * 1.4, 0, max); });
  const up = () => { d = false; vp.classList.remove('dn'); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  vp.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  vp.addEventListener('dragstart', e => e.preventDefault());
  if (bar) { let bd = false; const at = e => { const r = bar.getBoundingClientRect(); t = cl((e.clientX - r.left) / r.width, 0, 1) * max; };
    bar.addEventListener('pointerdown', e => { bd = true; bar.setPointerCapture(e.pointerId); at(e); }); bar.addEventListener('pointermove', e => { if (bd) at(e); }); bar.addEventListener('pointerup', () => { bd = false; }); }
  vp.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) { e.preventDefault(); t = cl(t + (e.deltaX || e.deltaY), 0, max); } }, { passive: false });
  cds.forEach(c => c.querySelector('a').addEventListener('focus', () => { vp.scrollLeft = 0; t = cl(c.offsetLeft - parseFloat(getComputedStyle(vp).paddingLeft), 0, max); }));
  const cu = document.createElement('div'); cu.className = 'zs-cur'; cu.textContent = 'Ziehen'; cu.setAttribute('aria-hidden', 'true'); document.body.appendChild(cu);
  vp.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') cu.classList.add('on'); }); vp.addEventListener('pointerleave', () => cu.classList.remove('on'));
  addEventListener('pointermove', e => { cu.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, { passive: true });
  if (matchMedia('(hover:none)').matches) { const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('hot', e.intersectionRatio > .9)), { threshold: [0, .9] }); cds.forEach(c => io.observe(c)); }
  let vis = true; new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(vp);
  (function f() { requestAnimationFrame(f); if (!vis) return; const rm = RM(); cur = rm ? t : cur + (t - cur) * .09; const v = t - cur; tr.style.transform = `translate3d(${-cur}px,0,0)`;
    const sk = rm ? 0 : cl(v * .03, -7, 7), mid = innerWidth / 2;
    cds.forEach((c, i) => { c.style.transform = sk ? `skewX(${-sk}deg)` : ''; if (!ims[i]) return; const r = c.getBoundingClientRect(); ims[i].style.transform = rm ? '' : `translate3d(${((r.left + r.width / 2 - mid) / innerWidth) * -10}%,0,0)`; });
    if (bar) bar.style.setProperty('--p', (10 + 90 * (max ? cur / max : 0)) + '%'); })();
})();

/* Mi-Kommentare 7.12.: Logo klappt beim Scrollen auf das Bildzeichen ein; „Nach oben“ erscheint, sobald der Hero aus dem Bild ist */
(() => {
  const hd = document.querySelector('.hd'), b = document.querySelector('.totop'), h = document.querySelector('.hero');
  const upd = () => { if (hd) hd.classList.toggle('cpt', scrollY > 40); if (b) b.classList.toggle('on', scrollY > (h ? h.offsetHeight * .8 : 600)); };
  addEventListener('scroll', upd, { passive: true }); upd();
  if (b) b.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: document.documentElement.dataset.motion === 'off' ? 'auto' : 'smooth' }); const f = document.querySelector('.hd a'); if (f) f.focus({ preventScroll: true }); });
})();

/* Menü wie die Referenzseite: Überschrift der Unterliste folgt dem gewählten Hauptpunkt, Unterliste gleitet beim Wechsel ein, Hauptpunkte gestaffelt */
(() => {
  const tabs = [...document.querySelectorAll('.mn-t [role=tab]')], h = document.querySelector('.mn-h'); if (!tabs.length || !h) return;
  tabs.forEach((t, i) => t.style.setProperty('--i', i));
  const upd = () => { const t = tabs.find(x => x.getAttribute('aria-selected') === 'true'); if (!t) return; h.textContent = t.textContent.trim();
    const p = document.getElementById(t.getAttribute('aria-controls')); if (p && p.dataset.last !== '1') { document.querySelectorAll('.mn-p').forEach(x => { x.dataset.last = ''; x.classList.remove('sw'); }); p.dataset.last = '1'; void p.offsetWidth; p.classList.add('sw'); p.addEventListener('animationend', () => p.classList.remove('sw'), { once: true }); } };
  new MutationObserver(upd).observe(document.querySelector('.mn-t'), { attributes: true, subtree: true, attributeFilter: ['aria-selected'] }); upd();
})();

/* Mi-Kommentar „Seitenanimation wie Referenz“: Masken-Headlines, Wort-für-Wort-Headline, Perspektiv-Kippen (alles nur bei Bewegung an) */
(() => {
  const root = document.documentElement, on = () => root.dataset.motion !== 'off' && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  /* 1) Bereichs-Headlines: Inhalt in eine Zeile packen, die aus der Maske hochfährt */
  const hs = [...document.querySelectorAll('main .sec h2')].filter(h => !h.closest('.ein2') && !h.closest('.dl'));
  hs.forEach(h => { const s = document.createElement('span'); s.className = 'mk-l'; while (h.firstChild) s.appendChild(h.firstChild); h.appendChild(s); h.classList.add('mk'); h.removeAttribute('data-reveal'); });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px', threshold: .2 });
  hs.forEach(h => io.observe(h));
  /* 2) Einordnung: Headline wird beim Scrollen Wort für Wort hell (0,18 → 1) */
  /* Mi 7.12. abends: Wort-für-Wort-Sichtbarkeit für alle Headlines der Seite (außer Hero) */
  const bigs = [...document.querySelectorAll('main .sec h2')].filter(h => !h.closest('.hero')); const WS = [];
  const walk = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) f.appendChild(document.createTextNode(t)); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; f.appendChild(s); } }); c.replaceWith(f); } else if (c.nodeType === 1 && c.tagName !== 'svg') walk(c); }); };
  bigs.forEach(h => { walk(h); h.classList.add('wsc'); WS.push([h, [...h.querySelectorAll('.w')]]); });
  const big = null; let ws = [];
  if (big) { const walk = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) f.appendChild(document.createTextNode(t)); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; f.appendChild(s); } }); c.replaceWith(f); } else if (c.nodeType === 1) walk(c); }); }; walk(big); ws = [...big.querySelectorAll('.w')]; }
  /* 3) Kartengruppen kippen aus der Perspektive flach, während sie ins Bild kommen */
  const lv = document.querySelector('.lv-c'); const tilts = [lv && lv.parentElement].filter(Boolean);
  tilts.forEach(t => t.setAttribute('data-tilt', ''));
  let tk = false;
  const upd = () => { tk = false; const m = on(), H = innerHeight;
    /* Mi 8.12.: statt Wort für Wort wie bei Apple: die ganze Headline gleitet beim Scrollen weich herein (an den Scroll gekoppelt) */
    WS.forEach(([h, hw]) => { const r = h.getBoundingClientRect(), p = m ? cl((H * .96 - r.top) / (H * .34), 0, 1) : 1, e = 1 - Math.pow(1 - p, 3);
      if (m) { h.style.setProperty('opacity', e.toFixed(3), 'important'); h.style.setProperty('transform', e < .999 ? `translate3d(0,${(56 * (1 - e)).toFixed(1)}px,0) scale(${(.97 + .03 * e).toFixed(4)})` : 'none', 'important'); } else { h.style.removeProperty('opacity'); h.style.removeProperty('transform'); }
      hw.forEach(w => { w.style.opacity = e >= .999 || !m ? '1' : '0.99'; }); });
    if (big) { const r = big.getBoundingClientRect(), p = m ? cl((H * .9 - r.top) / (H * .55), 0, 1) : 1, n = ws.length; ws.forEach((w, i) => { w.style.opacity = m ? cl(p * (n + 2) - i, .18, 1).toFixed(2) : ''; }); }
    tilts.forEach(t => { if (!m) { t.style.transform = ''; return; } const r = t.getBoundingClientRect(), p = cl((H - r.top) / (H * .7), 0, 1), q = 1 - p;
      t.style.transform = q > .001 ? `perspective(1600px) translate3d(0,${(70 * q).toFixed(1)}px,0) rotateX(${(16 * q).toFixed(2)}deg)` : ''; }); };
  const req = () => { if (!tk) { tk = true; requestAnimationFrame(upd); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); addEventListener('nk:motion', req); upd();
  new MutationObserver(req).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  hs.forEach(h => h.classList.add('in'));
})();

/* Mi-Kommentar: Aufbau-Animation für alle Elemente außer dem Hero – Gruppen erscheinen Element für Element */
(() => {
  const root = document.documentElement, on = () => root.dataset.motion !== 'off' && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!on()) return;
  const G = [['#einordnung .ein2-c', ':scope>li'], ['#kunden .gms', ':scope>.gm'], ['#kunden .gbr', ':scope>li'], ['#kunden .gbx', ':scope>.gbr-l'], ['#leistungen .lv-r', ':scope>.lv-p'],
    ['#neu-live .wst-l', ':scope>li'], ['#neu-live .wst-r', ':scope>li'], ['#referenzen .zs-tr', ':scope>.zs-cd'], ['#stimmen .vox', ':scope>*'], ['#team .tc-row', ':scope>.tc'],
    ['#team .tm-n', ':scope>button'], ['#partner .pt', ':scope>li'], ['#partner .aw-l', ':scope>li'], ['#faq .acc', ':scope>details'], ['#faq .fq2', ':scope>div'],
    ['#foerderung .fo-w', '.kb-f'], ['#kontakt .kx2-c', ':scope>li'], ['footer.ft', ':scope>*']];
  const groups = [];
  G.forEach(([c, s]) => document.querySelectorAll(c).forEach(box => {
    const items = [...box.querySelectorAll(s)].filter(e => !e.hasAttribute('data-reveal') || box.querySelector('[data-reveal]') === e || true);
    if (!items.length) return;
    [box, box.closest('[data-reveal]')].forEach(r => { if (r && r !== box.closest('section') && !r.matches('h2,p.lead,.lead')) { r.removeAttribute('data-reveal'); r.classList.remove('in'); } });
    items.forEach((e, i) => { e.removeAttribute('data-reveal'); e.classList.add('rv'); e.style.setProperty('--rd', Math.min(i, 8) * 90 + 'ms'); });
    groups.push([box, items]);
  }));
  const show = items => items.forEach((e, i) => { e.classList.add('in'); setTimeout(() => { e.classList.remove('rv', 'in'); e.style.removeProperty('--rd'); }, 1300 + Math.min(i, 8) * 90); });
  const io = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return; const g = groups.find(x => x[0] === en.target); if (g) show(g[1]); io.unobserve(en.target); }), { rootMargin: '0px 0px -12% 0px', threshold: 0 });
  groups.forEach(([b]) => io.observe(b));
  const off = () => { if (!on()) groups.forEach(([, it]) => it.forEach(e => e.classList.remove('rv', 'in'))); };
  addEventListener('nk:motion', off); new MutationObserver(off).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
})();

/* Mi-Wunsch wermuth: Bühne in Etappen. Automatisch alle 4 s weiter, Pause bei Hover/Fokus, Pille antippen = Etappe.
   Bei ausgeschalteter Bewegung kein Autoplay, Wechsel per Klick bleibt. */
(() => {
  const W = document.querySelector('[data-wst]'); if (!W) return;
  const root = document.documentElement, on = () => root.dataset.motion !== 'off' && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const P = [...W.querySelectorAll('.wst-p')].sort((a, b) => a.dataset.st - b.dataset.st), S = [...W.querySelectorAll('.wst-s')], G = [...W.querySelectorAll('.wst-prog i')];
  const dot = W.querySelector('.wst-dot'), br = W.querySelector('.wst-br'), dev = W.querySelector('.wst-dev');
  const D = 6500; let cur = 0, t = null, vis = false, hold = false;
  W.style.setProperty('--wd', D + 'ms');
  const fly = i => { if (!on() || !dot.animate) return; const b = P[i].querySelector('button').getBoundingClientRect(), d = dev.getBoundingClientRect(), r = br.getBoundingClientRect();
    if (b.width === 0) return; const left = b.left + b.width / 2 < r.left + r.width / 2;
    const x0 = (left ? b.right : b.left) - d.left, y0 = b.top + b.height / 2 - d.top, x1 = (left ? r.left + 26 : r.right - 26) - d.left, y1 = r.top + r.height * .45 - d.top;
    if (innerWidth <= 1180) return;
    dot.animate([{ transform: `translate(${x0}px,${y0}px) scale(.4)`, opacity: 0 }, { transform: `translate(${x0}px,${y0}px) scale(1)`, opacity: 1, offset: .15 }, { transform: `translate(${(x0 + x1) / 2}px,${(y0 + y1) / 2 - 30}px) scale(1)`, opacity: 1, offset: .55 }, { transform: `translate(${x1}px,${y1}px) scale(.3)`, opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.5,0,.3,1)' }); };
  const go = (i, user) => { i = (i + S.length) % S.length; const prev = cur; cur = i;
    S.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('out', k === prev && k !== i); s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
    P.forEach((p, k) => { p.classList.toggle('on', k === i); p.querySelector('button').setAttribute('aria-pressed', k === i); });
    G.forEach((g, k) => { g.classList.toggle('done', k < i); g.classList.remove('on'); }); void W.offsetWidth; if (on() && vis) G[i].classList.add('on'); else G[i].classList.add('done');
    const ul = P[i].parentElement; if (innerWidth <= 1180 && user !== 'init') ul.scrollTo({ left: P[i].offsetLeft - 20, behavior: on() ? 'smooth' : 'auto' });
    fly(i); plan(); };
  let stop = false; const plan = () => { clearTimeout(t); if (on() && vis && !hold && !stop) t = setTimeout(() => go(cur + 1), D); };
  /* Mi 8.12.: runde Steuerknöpfe wie in der Referenz (zurück, Pause/Weiter, vor) */
  W.addEventListener('click', e => { const b = e.target.closest('.wst-ctl button,.wst-pp'); if (!b) return; const c = b.dataset.c;
    if (c === 'prev') go(cur - 1, true); else if (c === 'next') go(cur + 1, true);
    else { stop = !stop; W.querySelectorAll('[data-c=play]').forEach(x => { x.setAttribute('aria-pressed', stop); x.setAttribute('aria-label', stop ? 'Abspielen' : 'Pause'); }); W.classList.toggle('stopped', stop); if (stop) { clearTimeout(t); G[cur].classList.remove('on'); G[cur].classList.add('done'); } else go(cur, true); } });
  P.forEach((p, k) => p.querySelector('button').addEventListener('click', () => go(k, true)));
  const pause = v => { hold = v; W.classList.toggle('paused', v); if (v) clearTimeout(t); else plan(); };
  dev.addEventListener('mouseenter', () => pause(true)); dev.addEventListener('mouseleave', () => pause(false));
  W.addEventListener('focusin', () => pause(true)); W.addEventListener('focusout', e => { if (!W.contains(e.relatedTarget)) pause(false); });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) go(cur, 'init'); else clearTimeout(t); }, { threshold: .35 }).observe(W);
  addEventListener('nk:motion', () => go(cur, 'init'));
  go(0, 'init');
})();
/* Mi 8.12.: Datenfluss sichtbar machen – Linien von jeder Schnittstelle zum Browser, Punkte fließen links hinein und rechts hinaus */
(() => {
  const W = document.querySelector('[data-wst]'); if (!W) return; const br = W.querySelector('.wst-br'); if (!br) return;
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'wst-flow'); svg.setAttribute('aria-hidden', 'true'); W.prepend(svg);
  const P = [...W.querySelectorAll('.wst-p')];
  const rm = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const build = () => { svg.innerHTML = ''; if (innerWidth <= 1180) return;
    const w = W.getBoundingClientRect(), b = br.getBoundingClientRect(), phe = W.querySelector('.wst-phw'), ph = phe && phe.offsetParent ? phe.getBoundingClientRect() : null; svg.setAttribute('viewBox', `0 0 ${w.width} ${w.height}`);
    P.forEach(p => { const r = p.querySelector('button').getBoundingClientRect(); if (!r.width) return; const left = !!p.closest('.wst-l'), k = +p.dataset.st % 3;
      const x0 = (left ? r.right : r.left) - w.left, y0 = r.top + r.height / 2 - w.top;
      const tg = !left && ph && ph.right > b.right ? ph : b; const x1 = (left ? b.left + 2 : tg.right - 2) - w.left, y1 = tg.top - w.top + tg.height * (.3 + k * .2);
      const dx = (x1 - x0) * .55, d = `M${x0.toFixed(1)} ${y0.toFixed(1)}C${(x0 + dx).toFixed(1)} ${y0.toFixed(1)} ${(x1 - dx).toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      const g = document.createElementNS(NS, 'g'); g.dataset.st = p.dataset.st; g.setAttribute('class', 'wf' + (p.classList.contains('on') ? ' on' : ''));
      const path = document.createElementNS(NS, 'path'); path.setAttribute('d', d); path.id = 'wf' + p.dataset.st; g.append(path);
      [x0, x1].forEach((x, i) => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', i ? y1 : y0); c.setAttribute('r', 2.2); c.setAttribute('class', 'wf-end'); g.append(c); });
      if (!rm()) for (let n = 0; n < 1; n++) { const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', 2); c.setAttribute('class', 'wf-dot');
        const a = document.createElementNS(NS, 'animateMotion'); a.setAttribute('dur', '5.5s'); a.setAttribute('repeatCount', 'indefinite'); a.setAttribute('begin', (-n * .8).toFixed(1) + 's');
        if (!left) { a.setAttribute('keyPoints', '1;0'); a.setAttribute('keyTimes', '0;1'); a.setAttribute('calcMode', 'linear'); }
        const m = document.createElementNS(NS, 'mpath'); m.setAttribute('href', '#wf' + p.dataset.st); a.append(m); c.append(a); g.append(c); }
      svg.append(g); }); };
  const mark = () => svg.querySelectorAll('.wf').forEach(g => g.classList.toggle('on', !!W.querySelector(`.wst-p.on[data-st="${g.dataset.st}"]`)));
  new MutationObserver(mark).observe(W, { attributes: true, subtree: true, attributeFilter: ['class'] });
  let t; const re = () => { clearTimeout(t); t = setTimeout(build, 120); };
  addEventListener('resize', re); addEventListener('nk:motion', re); (document.fonts ? document.fonts.ready : Promise.resolve()).then(re); setTimeout(build, 1800);
  new IntersectionObserver(es => { if (es[0].isIntersecting) re(); }).observe(W); let st; addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(build, 180); }, { passive: true });
})();
/* Mi 7.12.: Menü öffnet/schließt wie Wasser – Wellenverzerrung, die ausklingt */
(() => {
  const root = document.documentElement, d = document.getElementById('mwrip-d'), t = document.getElementById('mwrip-t');
  const els = [document.querySelector('.mw')].filter(Boolean);
  if (!d || !els.length) return;
  const rm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || root.dataset.motion === 'off';
  let was = root.classList.contains('menu-open'), raf = 0;
  const run = (open) => {
    cancelAnimationFrame(raf);
    if (rm()) return;
    const T = open ? 1300 : 1100, peak = open ? 42 : 34, t0 = performance.now();
    els.forEach(e => e.classList.add('rip'));
    const step = (now) => {
      const p = Math.min(1, (now - t0) / T);
      // öffnen: stark verzerrt, klingt aus; schließen: schwillt an und ab
      const amp = open ? peak * Math.pow(1 - p, 2.2) : peak * Math.sin(Math.PI * p);
      d.setAttribute('scale', amp.toFixed(1));
      t.setAttribute('baseFrequency', `${(0.0025 + 0.001 * Math.sin(p * 5)).toFixed(4)} ${(0.008 + 0.003 * p).toFixed(4)}`);
      if (p < 1) raf = requestAnimationFrame(step);
      else { d.setAttribute('scale', '0'); els.forEach(e => e.classList.remove('rip')); }
    };
    raf = requestAnimationFrame(step);
  };
  new MutationObserver(() => {
    const now = root.classList.contains('menu-open');
    if (now !== was) { was = now; run(now); }
  }).observe(root, { attributes: true, attributeFilter: ['class'] });
})();
/* Mi 7.12.: Ausgangslagen – die Zeile in Bildmitte (oder unter der Maus) wird zur orangen Pille */
(() => {
  /* Mi 7.12. abends: „zu unruhig“ – aktive Zeile abgeschaltet */
  return;
  const L = [...document.querySelectorAll('#einordnung .ein2-c>li')]; if (!L.length) return;
  let hov = null, tk = false;
  const set = el => L.forEach(l => l.classList.toggle('on', l === el));
  const upd = () => { tk = false; if (hov) return set(hov); const m = innerHeight * .55; let best = null, d = 1e9;
    L.forEach(l => { const r = l.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const c = Math.abs(r.top + r.height / 2 - m); if (c < d) { d = c; best = l; } });
    const box = L[0].parentElement.getBoundingClientRect(); set(box.top < innerHeight * .75 && box.bottom > innerHeight * .25 ? best : null); };
  const req = () => { if (!tk) { tk = true; requestAnimationFrame(upd); } };
  L.forEach(l => { l.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hov = l; req(); } }); l.addEventListener('pointerleave', () => { hov = null; req(); }); });
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); upd();
})();
/* Mi 7.12.: Branchen – Wort rollt beim Hover in Orange nach, Welle läuft, Klick ploppt mit Funken */
(() => {
  const A = document.querySelectorAll('#kunden .gbr a'); if (!A.length) return;
  const root = document.documentElement, on = () => root.dataset.motion !== 'off' && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  A.forEach(a => {
    /* Mi 8.12.: Titel nicht animiert, kein versteckter Text – kein Roll-Text, keine Funken mehr */
    a.addEventListener('pointerdown', e => {
      return;
      a.classList.remove('pop'); void a.offsetWidth; a.classList.add('pop');
      for (let i = 0; i < 8; i++) {
        const d = document.createElement('i'); d.className = 'gbr-p'; d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px';
        if (i % 3 === 1) d.style.background = 'var(--ink)';
        document.body.appendChild(d);
        const ang = (Math.PI * 2 * i) / 8 + Math.random() * .4, r = 28 + Math.random() * 22;
        d.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * r}px,${Math.sin(ang) * r}px) scale(.2)`, opacity: 0 }], { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => d.remove();
      }
    });
  });
})();
/* wermuth: Smartphone zeigt passend zur Etappe Startseite oder Produktseite */
(() => {
  const sc = document.getElementById('wst-sc'), ph = document.querySelector('.wst-phw .ph'); if (!sc || !ph) return;
  const sync = () => { const m = sc.querySelector('.wst-s.on')?.dataset.m || 'startseite'; ph.querySelectorAll('img').forEach(i => i.classList.toggle('on', i.classList.contains('m-' + m))); };
  new MutationObserver(sync).observe(sc, { subtree: true, attributes: true, attributeFilter: ['class'] }); sync();
})();
/* Mi 7.12.: Footer-Möwe je nach Hamburger Uhrzeit – schläft, trinkt Kaffee, isst Fischbrötchen oder arbeitet */
(() => {
  const f = document.querySelector('.ft-mw'); if (!f) return;
  const pick = () => { const p = new Intl.DateTimeFormat('de-DE', { hour: 'numeric', minute: 'numeric', hourCycle: 'h23', timeZone: 'Europe/Berlin' }).formatToParts(new Date());
    const h = +p.find(x => x.type === 'hour').value + +p.find(x => x.type === 'minute').value / 60;
    return h < 6 || h >= 22 ? 'schlaf' : h < 10 ? 'kaffee' : h >= 12 && h < 14 ? 'mittag' : 'arbeit'; };
  const set = () => { const k = pick(); f.dataset.mw = k; f.querySelectorAll('img').forEach(i => { const on = i.dataset.k === k; i.hidden = !on; }); };
  set(); setInterval(set, 60000);
})();

/* Mi 8.12.: Hero-Headline so groß wie möglich je Viewport: breiteste Zeile = Spaltenbreite, auf großen Bildschirmen zusätzlich so, dass Tag, Headline und Text in den ersten Bildschirm passen */
(() => { const h = document.querySelector('.hero h1'), hero = h && h.closest('.hero'); if (!h) return;
  const rs = () => [...h.querySelectorAll('.r')];
  const fit = () => { h.style.removeProperty('font-size'); const fs = parseFloat(getComputedStyle(h).fontSize);
    const lw = Math.max(...rs().map(r => { const rg = document.createRange(); rg.selectNodeContents(r); return rg.getBoundingClientRect().width; }));
    const cw = h.clientWidth; if (!lw || !cw) return; let n = fs * cw / lw * .985;
    if (innerWidth > 860) { const meta = hero.querySelector('.meta'), b = hero.querySelector('.hero-b');
      const hh = h.getBoundingClientRect().height * n / fs, rest = (meta ? meta.offsetHeight : 0) + (b ? b.offsetHeight : 0) + 90;
      const avail = innerHeight - 76 - 150; if (hh + rest > avail) n = Math.max(fs * .8, n * (avail - rest) / hh); }
    n = Math.max(22, Math.min(n, 150)); h.style.setProperty('font-size', n.toFixed(1) + 'px', 'important'); };
  fit(); (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(fit);
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 100); }); })();
/* Mi 7.12.: Pille und Welle werden wie von Hand gezeichnet, sobald das Wort sichtbar ist (Linien in Blau) */
(() => {
  const root = document.documentElement, NS = 'http://www.w3.org/2000/svg';
  const on = () => root.dataset.motion !== 'off' && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const rnd = s => { let x = Math.sin(s) * 1e4; return x - Math.floor(x); };
  const f = n => n.toFixed(1);
  /* glatter Pfad durch Punkte (Catmull-Rom → Bézier) */
  const smooth = (P, closed) => { let d = `M${f(P[0][0])} ${f(P[0][1])}`;
    for (let i = 0; i < P.length - 1; i++) { const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
      d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`; }
    return d; };
  /* Pille wie mit dem Stift umkreist: etwas mehr als eine Runde, Radius driftet, Ende läuft über den Anfang hinaus */
  const pillPath = (w, h, s) => { const r = h / 2, cx = w / 2, cy = h / 2, hw = w / 2 - r, P = [], N = 48, T = 1;
    for (let k = 0; k <= N; k++) { const t = k / N * T, a = -Math.PI * .62 + t * Math.PI * 2;
      const drift = Math.sin(t * Math.PI * 2 * 3 + s) * .9 + Math.sin(t * Math.PI * 2 * 2 + s * 2) * 1.1;
      const ca = Math.cos(a), sa = Math.sin(a), q = Math.min(.6, 1.5 * h / w + .2);
      const x = cx + (w / 2 + 3 + drift) * Math.sign(ca) * Math.pow(Math.abs(ca), q), y = cy + (h / 2 + 1.5 + drift * .5) * sa;
      P.push([x, y]); }
    return smooth(P); };
  /* gleichmäßige Welle: reine Sinusform, ganze Zahl von Bögen über die Wortbreite */
  const wavePath = (w, h) => { const a = Math.max(2, h * .3), n = Math.max(2, Math.round(w / Math.max(18, h * 2.6))), P = [], N = n * 8;
    for (let k = 0; k <= N; k++) { const x = 1 + (w - 2) * k / N; P.push([x, h / 2 + Math.sin(k / N * n * Math.PI) * a]); }
    return smooth(P); };
  const marks = [];
  const add = (el, kind, host) => {
    const svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
    svg.setAttribute('class', 'hd-s hd-' + kind); svg.setAttribute('aria-hidden', 'true'); svg.appendChild(path);
    (host || el).appendChild(svg); el.classList.add(kind === 'p' ? 'hd-pill' : 'hd-wv');
    marks.push({ el, kind, svg, path, seed: marks.length * 7.3 + 1, state: 0, t: 0 });
  };
  document.querySelectorAll('h1 .pill, h2 .pill, .nl-c .pill').forEach(p => add(p, 'p'));
  /* Pillen-Kringel in Schriftfarbe, nur Wellen blau (Mi: „Pille nicht blau“) */
  document.querySelectorAll('.wv').forEach(w => add(w, 'w'));
  document.querySelectorAll('.hl-u').forEach(w => add(w, 'w'));
  if (!marks.length) return;
  const build = m => {
    const r = { width: m.el.offsetWidth, height: m.el.offsetHeight }, fs = parseFloat(getComputedStyle(m.el).fontSize) || 16;
    const w = Math.max(10, r.width), sw = Math.max(2, Math.min(4, fs * .05));
    let h, d;
    if (m.kind === 'p') { h = r.height; d = pillPath(w, h, m.seed); m.svg.style.cssText = `left:0;top:0;width:${w}px;height:${h}px`; }
    else { h = Math.max(8, fs * .26); d = wavePath(w, h); m.svg.style.cssText = `left:0;top:${f(r.height / 2 + fs * .74 - h / 2)}px;width:${w}px;height:${h}px`; }
    m.svg.setAttribute('viewBox', `0 0 ${f(w)} ${f(h)}`); m.path.setAttribute('d', d); m.path.style.strokeWidth = sw;
    const L = m.path.getTotalLength(); m.L = L; m.path.style.strokeDasharray = `${f(L + 2)} ${f(L + 2)}`;
    m.path.style.transition = 'none'; m.path.style.strokeDashoffset = m.state === 2 || !on() ? 0 : f(L + 2);
  };
  const draw = m => { m.state = 2; const dur = m.kind === 'p' ? Math.min(1.5, .8 + m.L / 1400) : Math.min(2.2, 1.1 + m.L / 900);
    m.path.getBoundingClientRect(); m.path.style.transition = `stroke-dashoffset ${dur.toFixed(2)}s cubic-bezier(.45,.05,.4,1)`; m.path.style.strokeDashoffset = 0; };
  const hostOf = m => m.el.closest('h1,h2,p,li') || m.el;
  const visible = m => {
    const r = m.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight * .9) return false;
    if (m.el.closest('.hero')) return performance.now() > 300;
    const ws = [...m.el.querySelectorAll('.w')];
    if (ws.length) { const tops = ws.map(w => w.getBoundingClientRect().top), host = hostOf(m), tol = parseFloat(getComputedStyle(host).fontSize) * .4;
      const line = [...host.querySelectorAll('.w')].filter(w => tops.some(t => Math.abs(w.getBoundingClientRect().top - t) < tol));
      return line.every(w => w.style.opacity !== '' && parseFloat(w.style.opacity) >= .99); }
    const anc = m.el.closest('h2.mk,[data-reveal],.rv'); if (anc && !anc.classList.contains('in')) return false;
    return true; };
  const delayOf = m => { if (m.el.querySelector('.w')) return 320;
    const sib = marks.filter(x => hostOf(x) === hostOf(m)); const i = sib.indexOf(m);
    return (m.el.closest('.hero') ? 700 : 750) + i * 650; };
  let tk = false;
  const tick = () => { tk = false; if (!on()) { marks.forEach(m => { if (m.state !== 2) { m.state = 2; m.path.style.transition = 'none'; m.path.style.strokeDashoffset = 0; } }); return; }
    marks.forEach(m => { if (m.state || !visible(m)) return; m.state = 1; setTimeout(() => draw(m), delayOf(m)); }); };
  const req = () => { if (!tk) { tk = true; requestAnimationFrame(tick); } };
  const all = () => { marks.forEach(build); req(); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(all); all(); setTimeout(all, 1600);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(all, 150); });
  addEventListener('scroll', req, { passive: true }); addEventListener('nk:motion', req);
  new MutationObserver(req).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class'] });
  setInterval(req, 400);
})();

/* Mi 7.12. abends: Partner – Wellenwand läuft beim Hereinscrollen einmal von links nach rechts */
(() => { const u = document.querySelector('#partner .pt2'); if (!u) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { u.classList.add('wvin'); io.disconnect(); } }), { threshold: .35 });
  io.observe(u); })();

/* Mi 8.12.: Teamkarten – Wasser-Lichtnetz (Kaustik) als eigene Ebene über dem Verlauf */
(() => { document.querySelectorAll('.tc-w.w6').forEach(w => { if (w.querySelector('.tc-cau')) return; const c = document.createElement('span'); c.className = 'tc-cau'; c.setAttribute('aria-hidden', 'true'); w.prepend(c); }); })();
/* Kaustik und Wasser-Filter: SMIL-Animation bei reduzierter/ausgeschalteter Bewegung anhalten */
(() => { const f = document.getElementById('tccau'); const svg = f && f.ownerSVGElement; if (!svg || !svg.pauseAnimations) return; const mq = matchMedia('(prefers-reduced-motion:reduce)');
  const upd = () => { (mq.matches || document.documentElement.dataset.motion === 'off') ? svg.pauseAnimations() : svg.unpauseAnimations(); };
  mq.addEventListener?.('change', upd); new MutationObserver(upd).observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] }); upd(); })();

/* Mi 8.12.: Variante gezeichnete Möwe (alte bleibt) – Umschalter unten links, gemerkt in localStorage */
(() => { const r = document.documentElement, b = document.querySelector('[data-mwsw]'); if (!b) return;
  const K = 'nk:moewe', set = v => { r.dataset.moewe = v; b.textContent = 'Möwe: ' + (v === 'gez' ? 'gezeichnet' : 'gerendert'); b.setAttribute('aria-pressed', v === 'gez'); try { localStorage.setItem(K, v); } catch (e) {} };
  let v = 'gez'; try { v = localStorage.getItem(K) || 'gez'; } catch (e) {}
  if (/[?&]moewe=(gez|alt)/.test(location.search)) v = RegExp.$1 === 'alt' ? 'alt' : 'gez';
  set(v); b.addEventListener('click', () => set(r.dataset.moewe === 'gez' ? 'alt' : 'gez')); })();

/* Mi 8.12.: Reveal wie bei Apple für alle Elemente (nicht nur Headlines): beim Scrollen gekoppelt einblenden und hochgleiten */
(() => {
  const root = document.documentElement, on = () => root.dataset.motion !== 'off' && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cl = (v, a, b) => Math.min(b, Math.max(a, v));
  const sel = 'main section:not(.hero) [data-reveal]:not(h2), main section:not(.hero) .rv:not(h2), footer [data-reveal], footer .rv';
  let els = [];
  /* Mi 8.12.: en bloc wie bei Apple – alle Elemente eines Blocks (Sektion bzw. Footer) teilen einen Fortschritt, kein Versatz */
  let grp = new Map();
  const collect = () => { els = [...document.querySelectorAll(sel)].filter(e => !e.closest('.hero') && !e.closest('[data-wst]') && !e.parentElement.closest('[data-reveal],.rv')).map(e => [e, e.closest('section, footer')]); };
  collect(); root.classList.add('apl');
  let tk = false;
  const upd = () => { tk = false; const m = on(), H = innerHeight;
    grp = new Map(); els.forEach(([e, g]) => { const t = e.getBoundingClientRect().top - (parseFloat(e.style.transform.split(',')[1]) || 0); grp.set(g, Math.min(grp.has(g) ? grp.get(g) : 1e9, t)); });
    els.forEach(([e, g]) => { if (!m) { e.style.removeProperty('opacity'); e.style.removeProperty('transform'); e.style.removeProperty('filter'); return; }
      const p = cl((H * .98 - grp.get(g)) / (H * .3), 0, 1), k = 1 - Math.pow(1 - p, 3);
      e.style.setProperty('opacity', k.toFixed(3), 'important');
      e.style.setProperty('transform', k < .999 ? `translate3d(0,${(48 * (1 - k)).toFixed(1)}px,0)` : 'none', 'important');
      /* K28: auftauchen – unscharf wie unter Wasser, scharf an der Oberfläche */
      if (k < .999) e.style.setProperty('filter', `blur(${(7 * (1 - k)).toFixed(2)}px)`, 'important'); else e.style.removeProperty('filter'); }); };
  const req = () => { if (!tk) { tk = true; requestAnimationFrame(upd); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); addEventListener('nk:motion', req);
  new MutationObserver(req).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  upd(); setTimeout(() => { collect(); upd(); }, 600);
})();
/* Team-Variante: ?team=karten zeigt das alte Karussell */
(() => { if (/[?&]team=karten/.test(location.search)) { const t = document.getElementById('team'); t && t.classList.remove('tm-fl'); } })();
/* Mi 8.12.: Steuerrad im Scroll-Indikator dreht beim Scrollen mit */
(() => { const w = document.querySelector('.sci-w'); if (!w) return; let tk = false;
  const upd = () => { tk = false; w.style.setProperty('--hm', (scrollY * .45).toFixed(1) + 'deg'); };
  addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(upd); } }, { passive: true }); upd(); })();

/* ============ K28 · Wasser ============ */
(() => {
  const root = document.documentElement, rm = () => root.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  /* gemeinsame SVG-Definitionen: Klebe-Filter für flüssige Punkte, Lamellen-Masken */
  const defs = document.createElementNS(NS, 'svg'); defs.setAttribute('aria-hidden', 'true'); defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  defs.innerHTML = '<defs><filter id="k28goo"><feGaussianBlur in="SourceGraphic" stdDeviation="3.2" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8"/></filter></defs>';
  document.body.appendChild(defs); const D = defs.firstChild;

  /* ---------- Hero: Wasser-Verlauf mit Körnung, Zeiger macht ruhige Ringe ---------- */
  (() => {
    const hero = document.querySelector('.hero'); if (!hero) return;
    const cv = document.createElement('canvas'); cv.className = 'wt-c'; cv.setAttribute('aria-hidden', 'true'); hero.prepend(cv);
    const gl = cv.getContext('webgl', { premultipliedAlpha: false, antialias: false }); if (!gl) { cv.classList.add('fb'); return; }
    const vs = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    const fs = `precision mediump float;uniform vec2 R;uniform float T,L;uniform vec4 P[8];
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/R;float ar=R.x/R.y;vec2 p=vec2(uv.x*ar,uv.y);
 vec2 dp=vec2(0.);float hi=0.;
 for(int i=0;i<8;i++){vec4 d=P[i];float age=T-d.z;if(age>0.&&age<5.){vec2 c=vec2(d.x*ar,d.y);vec2 v=p-c;float r=length(v);
  float front=age*.16;float env=exp(-age*.9)*exp(-abs(r-front)*9.)*d.w;float w=sin(r*70.-age*9.)*env;
  dp+=v/(r+.001)*w*.010;hi+=w;}}
 vec2 q=p+dp;float t=T*.035;
 float a=fb(q*1.2+vec2(t,-t*.6));float b=fb(q*1.8+a*1.6+vec2(-t*.7,t));
 float dep=1.-uv.y+(a-.5)*.35;
 vec3 lt=L>.5?vec3(.97,.99,1.):vec3(.60,.84,1.);
 vec3 md=L>.5?vec3(.72,.87,.96):vec3(.12,.45,.78);
 vec3 dk=L>.5?vec3(.906,.945,.961):vec3(.012,.09,.118);
 vec3 col=mix(md,dk,smoothstep(.35,1.05,dep));
 float blob=smoothstep(.75,.0,length((q-vec2(.78*ar,.95+.06*sin(t*3.)))*vec2(.55,1.))+(b-.5)*.6);
 col=mix(col,lt,blob*.9);
 col+=(L>.5?.06:.10)*smoothstep(.55,.9,b)*(1.-smoothstep(.2,.9,dep));
 col+=hi*(L>.5?-.05:.22);
 col+=(h(gl_FragCoord.xy*.73+fract(T*.0))-.5)*.045;
 gl_FragColor=vec4(col,1.);}`;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.classList.add('fb'); return; }
    gl.useProgram(pr); const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, 'R'), uT = gl.getUniformLocation(pr, 'T'), uL = gl.getUniformLocation(pr, 'L'), uP = gl.getUniformLocation(pr, 'P');
    const drops = new Float32Array(32).fill(-99); let di = 0; const t0 = performance.now() - 20000;
    const now = () => (performance.now() - t0) / 1000;
    const drop = (x, y, amp) => { drops.set([x, y, now(), amp], (di++ % 8) * 4); };
    const size = () => { const s = Math.min(devicePixelRatio || 1, 1.5) * .5, r = cv.getBoundingClientRect(); cv.width = Math.max(2, r.width * s | 0); cv.height = Math.max(2, r.height * s | 0); gl.viewport(0, 0, cv.width, cv.height); };
    let vis = true, raf = 0;
    const draw = () => { raf = 0; gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, rm() ? 20 : now()); gl.uniform1f(uL, root.dataset.theme === 'light' ? 1 : 0); gl.uniform4fv(uP, drops);
      gl.drawArrays(gl.TRIANGLES, 0, 3); if (vis && !rm() && !document.hidden) raf = requestAnimationFrame(draw); };
    const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
    size(); addEventListener('resize', () => { size(); kick(); });
    new IntersectionObserver(es => { vis = es[0].isIntersecting; kick(); }).observe(cv);
    document.addEventListener('visibilitychange', kick); addEventListener('nk:motion', kick);
    new MutationObserver(kick).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] });
    /* Zeiger: höchstens alle 160 ms ein kleiner Tropfen, Klick ein etwas größerer; Ringe klingen in 3–4 s aus */
    let lx = -1, ly = -1, lt = 0;
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; };
    hero.addEventListener('pointermove', e => { if (rm()) return; const t = performance.now(); if (t - lt < 160) return; const [x, y] = pos(e);
      if (Math.hypot(x - lx, y - ly) < .03) return; lx = x; ly = y; lt = t; drop(x, y, .55); });
    hero.addEventListener('pointerdown', e => { if (rm()) return; const [x, y] = pos(e); drop(x, y, 1); });
    /* ab und zu ein einzelner Tropfen, damit die Fläche auch ohne Maus lebt */
    setInterval(() => { if (vis && !rm() && !document.hidden) drop(.15 + Math.random() * .7, .35 + Math.random() * .5, .35); }, 5200);
    draw();
  })();

  /* ---------- Tropfen-Ringe beim Klicken auf Knöpfe und Links ---------- */
  document.addEventListener('pointerdown', e => { if (rm() || !e.target.closest('a,button,summary,[role=tab]')) return;
    for (let i = 0; i < 2; i++) { const s = document.createElement('i'); s.className = 'wt-rp'; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; document.body.appendChild(s); setTimeout(() => s.remove(), 1200); } });

  /* ---------- Lamellen (Tiny Ocean): Referenzbilder liegen in Wellen-Lamellen, Hover/Fokus öffnet sie von links nach rechts ---------- */
  (() => {
    const imgs = [...document.querySelectorAll('.zs-im img')]; if (!imgs.length) return;
    const N = 9, cw = 1 / N, items = [];
    imgs.forEach((img, k) => { const cp = document.createElementNS(NS, 'clipPath'); cp.id = 'k28lm' + k; cp.setAttribute('clipPathUnits', 'objectBoundingBox');
      const rs = []; for (let i = 0; i < N; i++) { const r = document.createElementNS(NS, 'rect'); cp.appendChild(r); rs.push(r); }
      D.appendChild(cp); img.style.setProperty('--lm', `url(#${cp.id})`);
      const card = img.closest('.zs-cd') || img; items.push({ img, rs, p: 0, to: 0, card, ar: 1 }); });
    const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    const set = it => { const ar = it.ar; it.rs.forEach((r, i) => { const f = i / (N - 1), pi = ease(Math.min(1, Math.max(0, it.p * 1.7 - f * .7)));
        const w0 = cw * (.5 + .42 * f), h0 = .80 + .20 * Math.sin(Math.PI * (i + .5) / N);
        const w = w0 + (cw * 1.04 - w0) * pi, hh = h0 + (1 - h0) * pi, cx = (i + .5) * cw;
        const rx = (w / 2) * (1 - pi) + .0 * pi, ry = Math.min(hh / 2, rx * ar);
        r.setAttribute('x', (cx - w / 2).toFixed(4)); r.setAttribute('width', w.toFixed(4)); r.setAttribute('y', ((1 - hh) / 2).toFixed(4)); r.setAttribute('height', hh.toFixed(4));
        r.setAttribute('rx', rx.toFixed(4)); r.setAttribute('ry', ry.toFixed(4)); }); };
    const measure = () => items.forEach(it => { const b = it.img.getBoundingClientRect(); it.ar = b.height ? b.width / b.height : .8; set(it); });
    let raf = 0; const tick = () => { raf = 0; let more = false;
      items.forEach(it => { if (it.p === it.to) return; const d = it.to - it.p, st = rm() ? 1 : .035; it.p = Math.abs(d) <= st ? it.to : it.p + Math.sign(d) * st; set(it); if (it.p !== it.to) more = true; });
      if (more) raf = requestAnimationFrame(tick); };
    const go = (it, v) => { it.to = v; if (!raf) raf = requestAnimationFrame(tick); };
    const hov = matchMedia('(hover:hover)');
    items.forEach(it => { const a = it.card.querySelector('a') || it.card;
      it.card.addEventListener('pointerenter', () => hov.matches && go(it, 1)); it.card.addEventListener('pointerleave', () => hov.matches && go(it, 0));
      a.addEventListener('focusin', () => go(it, 1)); a.addEventListener('focusout', () => go(it, 0)); });
    /* Touch: ganz sichtbare Karte öffnet sich */
    const io = new IntersectionObserver(es => es.forEach(e => { if (hov.matches) return; const it = items.find(x => x.card === e.target); it && go(it, e.intersectionRatio > .85 ? 1 : 0); }), { threshold: [0, .85, 1] });
    items.forEach(it => io.observe(it.card));
    measure(); addEventListener('resize', measure); addEventListener('load', measure);
  })();

  /* ---------- Nach oben: Fisch mit Blasenkreis zeigt den Lesefortschritt ---------- */
  (() => {
    const tt = document.querySelector('.totop'); if (!tt) return; const M = 30, R = 17.5;
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'wt-ring'); s.setAttribute('viewBox', '-24 -24 48 48'); s.setAttribute('aria-hidden', 'true');
    let html = ''; for (let i = 0; i < M; i++) html += '<circle r="0"/>';
    s.innerHTML = html + '<path class="f" d="M5.2 0C3.4-2.4-1.6-2.9-3.8-1L-6.8-3.1-6 0-6.8 3.1-3.8 1C-1.6 2.9 3.4 2.4 5.2 0Z"/>';
    tt.appendChild(s); const cs = [...s.querySelectorAll('circle')], fish = s.querySelector('.f');
    let tk = false; const upd = () => { tk = false; const H = document.documentElement.scrollHeight - innerHeight, pr = H > 0 ? Math.min(1, scrollY / H) : 0, hd = pr * M;
      cs.forEach((c, i) => { const a = -Math.PI / 2 + i / M * Math.PI * 2, on = i <= hd && hd > .5, f = hd ? i / hd : 0;
        c.setAttribute('cx', (Math.cos(a) * R).toFixed(2)); c.setAttribute('cy', (Math.sin(a) * R).toFixed(2));
        c.setAttribute('r', on ? (.35 + 1.25 * f * f).toFixed(2) : '.3'); c.style.opacity = on ? (.25 + .75 * f).toFixed(2) : '.18'; });
      const a = -Math.PI / 2 + pr * Math.PI * 2, deg = a * 180 / Math.PI + 90;
      fish.setAttribute('transform', `translate(${(Math.cos(a) * R).toFixed(2)} ${(Math.sin(a) * R).toFixed(2)}) rotate(${deg.toFixed(1)}) scale(.95)`); };
    addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(upd); } }, { passive: true }); addEventListener('resize', upd); upd();
  })();
})();

/* K28 · Mi-Referenzen 8.12. abends: flüssige Pillen, verschmelzende Pillenreihe, Milchglas-Unterschrift, Bild aus dem Kreis */
(() => {
  const root = document.documentElement, rm = () => root.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const D = document.querySelector('#k28goo'); if (D) { const f = D.cloneNode(true); f.id = 'k28goo2'; f.firstElementChild.setAttribute('stdDeviation', '5'); f.lastElementChild.setAttribute('values', '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9'); D.after(f); }
  /* Headline-Pillen: Maße für die Tropfen-Animation, Start sobald sichtbar */
  const pills = [...document.querySelectorAll('h1 .pill, h2 .pill, .nl-c .pill')];
  const meas = () => pills.forEach(p => { p.style.setProperty('--pw', p.offsetWidth + 'px'); p.style.setProperty('--ph', p.offsetHeight + 'px'); });
  meas(); addEventListener('resize', meas); document.fonts && document.fonts.ready.then(meas);
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const p = e.target;
    setTimeout(() => { meas(); p.classList.add('lq'); }, p.closest('.hero') ? 700 : 450); }), { rootMargin: '0px 0px -15% 0px' });
  pills.forEach(p => io.observe(p));
  /* Aktuell gefragt: farbige Tropfen hinter den Links, die beim Erscheinen nacheinander auslaufen und ineinander fließen */
  document.querySelectorAll('.akt').forEach(a => { const L = [...a.querySelectorAll('.pl')]; if (!L.length) return;
    const lay = document.createElement('span'); lay.className = 'lq-lay'; lay.setAttribute('aria-hidden', 'true'); a.prepend(lay);
    const C = ['#5CC2FF', '#A6DCD2', '#CDEBFF', '#8FCBFF', '#BFE6DF'];
    const bl = L.map((l, i) => { const b = document.createElement('i'); b.style.background = C[i % C.length]; b.style.transitionDelay = (i * 140) + 'ms'; lay.appendChild(b);
      l.addEventListener('pointerenter', () => b.classList.add('hv')); l.addEventListener('pointerleave', () => b.classList.remove('hv')); return b; });
    /* offset* statt getBoundingClientRect: unabhängig von laufenden Aufbau-Verschiebungen */
    const place = () => L.forEach((l, i) => { const b = bl[i];
      b.style.left = l.offsetLeft + 'px'; b.style.top = l.offsetTop + 'px'; b.style.width = l.offsetWidth + 'px'; b.style.height = l.offsetHeight + 'px';
      const prev = L[i - 1] && Math.abs(L[i - 1].offsetTop - l.offsetTop) < 4; b.style.setProperty('--ox', prev ? '0' : l.offsetHeight / 2 + 'px'); });
    place(); addEventListener('resize', place); document.fonts && document.fonts.ready.then(place);
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { place(); setTimeout(() => lay.classList.add('in'), rm() ? 0 : 500); o.disconnect(); } }, { rootMargin: '0px 0px -20% 0px' }).observe(a);
  });
  /* Referenzen: Unterschrift und Text als Milchglas-Feld über das Bild, Bilder wachsen einmal aus einem Kreis */
  const cards = [...document.querySelectorAll('.zs-cd')];
  cards.forEach(c => { const a = c.querySelector('a'), cap = c.querySelector('.zs-cap'), d = c.querySelector('.zs-d'); if (!a || !cap) return;
    const g = document.createElement('div'); g.className = 'zs-gl'; cap.before(g); g.appendChild(cap); d && g.appendChild(d); if (!rm()) c.classList.add('lq0'); });
  if (!rm()) { const io2 = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io2.unobserve(e.target); const i = cards.indexOf(e.target);
      setTimeout(() => { e.target.classList.add('lq1'); e.target.classList.remove('lq0'); }, 250 + (i % 4) * 140); }), { threshold: .3 });
    cards.forEach(c => io2.observe(c)); }
})();
