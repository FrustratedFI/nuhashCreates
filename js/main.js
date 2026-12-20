/* ==========================================================
   Nuhash Creates — interactions (vanilla JS, no dependencies)
   Sections: helpers · site config · text splitting · reveals ·
   scroll (progress, parallax, nav) · gallery · lightbox ·
   drag physics · pointer loop (magnetic, cursor ring, field,
   particle trail, character wave) · boot
   ========================================================== */
(() => {
  'use strict';

  /* ---------- helpers ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const SITE = window.NUHASH_SITE || {};
  const body = document.body;

  /* ---------- site config ---------- */
  (function applyConfig() {
    const email = SITE.email || '';
    const link = $('#emailLink'), text = $('#emailText');
    if (email && link) { link.href = 'mailto:' + email; text.textContent = email; }
    const socials = $('#socials');
    (SITE.socials || []).filter((s) => s && s.url).forEach((s) => {
      const li = document.createElement('li');
      li.innerHTML = `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`;
      socials.appendChild(li);
    });
    if (!socials.children.length) socials.hidden = true;
    const y = $('#year'); if (y) y.textContent = new Date().getFullYear();

    const copyBtn = $('#copyEmail'), status = $('#copyStatus');
    copyBtn?.addEventListener('click', async () => {
      const label = $('span', copyBtn);
      let ok = false;
      try { await navigator.clipboard.writeText(email); ok = true; }
      catch (e) {
        const ta = document.createElement('textarea'); ta.value = email; ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta); ta.select();
        try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
        ta.remove();
      }
      label.textContent = ok ? 'Address copied' : 'Copy failed, use the link';
      status.textContent = label.textContent;
      setTimeout(() => { label.textContent = 'Copy address'; }, 2200);
    });
  })();

  /* ---------- text splitting ---------- */
  const mk = (cls) => { const s = document.createElement('span'); s.className = cls; return s; };
  function split(el) {
    if (el.classList.contains('is-split')) return;
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    const mode = el.dataset.split || 'words';
    const words = mode.includes('words'), chars = mode.includes('chars');
    el.setAttribute('aria-label', text);
    el.textContent = '';
    if (words) {
      text.split(' ').forEach((word, wi) => {
        const w = mk('w'); w.setAttribute('aria-hidden', 'true');
        const inner = mk('wi'); inner.style.setProperty('--i', wi);
        if (chars) [...word].forEach((ch) => { const c = mk('c'); c.textContent = ch; inner.appendChild(c); });
        else inner.textContent = word;
        w.appendChild(inner); el.appendChild(w); el.appendChild(document.createTextNode(' '));
      });
    } else {
      const wrap = mk('lt'); wrap.setAttribute('aria-hidden', 'true');
      [...text].forEach((ch, i) => { const c = mk('c'); c.style.setProperty('--i', i); c.textContent = ch; wrap.appendChild(c); });
      el.appendChild(wrap);
    }
    el.classList.add('is-split');
  }

  /* ---------- reveals ---------- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });

  function initReveals() {
    $$('[data-split]').forEach(split);
    $$('[data-reveal],[data-split]').forEach((el) => {
      if (el.dataset.delay) el.style.setProperty('--delay', el.dataset.delay + 'ms');
      if (reduce) el.classList.add('in'); else revealIO.observe(el);
    });
  }

  /* ---------- scroll: progress, nav state, parallax ---------- */
  const nav = $('#nav'), progress = $('.progress');
  const par = $$('[data-parallax]').map((el) => ({ el, s: parseFloat(el.dataset.parallax) || 0, cur: 0 }));
  let scrollQueued = false;
  function onScroll() { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateScroll); } }
  function updateScroll() {
    scrollQueued = false;
    const y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    nav.classList.toggle('is-stuck', y > 40);
    if (reduce) return;
    const vh = innerHeight;
    par.forEach((p) => {
      const r = p.el.getBoundingClientRect();
      const cy = r.top + r.height / 2 - p.cur;           // centre without our own offset
      if (Math.abs(cy - vh / 2) > vh + r.height) return; // far off-screen: skip
      p.cur = (cy - vh / 2) * -p.s;
      p.el.style.setProperty('--py', p.cur.toFixed(1) + 'px');
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);

  /* ---------- navigation ---------- */
  (function initNav() {
    const toggle = $('#navToggle'), links = $('#navLinks');
    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      links.classList.toggle('is-open', open); body.classList.toggle('menu-open', open);
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    links.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && body.classList.contains('menu-open')) { setOpen(false); toggle.focus(); } });
    matchMedia('(min-width: 861px)').addEventListener('change', (m) => { if (m.matches) setOpen(false); });

    const map = new Map($$('a[href^="#"]', links).map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        map.forEach((a) => a.classList.remove('is-active'));
        map.get(e.target.id)?.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['works', 'about', 'services', 'contact'].forEach((id) => { const s = document.getElementById(id); if (s) io.observe(s); });
    const hero = $('#top');
    new IntersectionObserver((en) => { if (en[0].isIntersecting) map.forEach((a) => a.classList.remove('is-active')); }, { rootMargin: '-45% 0px -50% 0px' }).observe(hero);
  })();

  /* ---------- gallery ---------- */
  const items = (window.NUHASH_GALLERY || []).slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  const grid = $('#grid'), filtersEl = $('#filters'), emptyEl = $('#empty');
  const tints = ['#A8B896', '#B58E3E', '#7C8A5A', '#8C6A45', '#4B5632', '#C9D3B8'];
  const fmtDate = (d) => {
    const [y, m] = String(d || '').split('-');
    if (!y) return '';
    return m ? new Date(+y, +m - 1, 1).toLocaleDateString('en', { month: 'short', year: 'numeric' }) : y;
  };
  const cats = [...new Set(items.map((i) => i.category))];
  let current = 'All', visible = items.slice();
  const lis = [];

  const galleryIO = new IntersectionObserver((entries) => {
    let k = 0;
    entries.filter((e) => e.isIntersecting).forEach((e) => {
      e.target.style.setProperty('--d', (k++ * 90) + 'ms');
      e.target.classList.add('in'); galleryIO.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });

  function buildGallery() {
    items.forEach((it, n) => {
      const li = document.createElement('li');
      li.dataset.cat = it.category; li.dataset.id = it.id;
      const tint = tints[cats.indexOf(it.category) % tints.length];
      li.innerHTML = `<button class="card" type="button" data-magnetic data-mag="0.05" data-cursor="View" aria-label="${esc(it.title)}, ${esc(it.category)}, ${esc(fmtDate(it.date))}. Open full view.">
        <span class="card-tilt"><span class="card-img" style="aspect-ratio:${+it.width || 4} / ${+it.height || 5};--tint:${tint}"><img src="${esc(it.src)}" alt="${esc(it.alt || it.title)}" width="${+it.width || 800}" height="${+it.height || 1000}" loading="lazy" decoding="async" draggable="false"></span>
        <span class="card-cap"><span class="card-title">${esc(it.title)}</span><span class="card-meta">${esc(it.category)}, ${esc(fmtDate(it.date))}</span></span></span></button>`;
      grid.appendChild(li); lis.push(li);
      const card = $('.card', li), tilt = $('.card-tilt', li);
      card.addEventListener('click', () => openLightbox(visible.indexOf(it), card));
      if (!reduce) {
        card.addEventListener('pointermove', (e) => {
          if (e.pointerType === 'touch') return;
          const r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
          tilt.style.setProperty('--ry', ((px - 0.5) * 10).toFixed(2) + 'deg');
          tilt.style.setProperty('--rx', ((0.5 - py) * 8).toFixed(2) + 'deg');
          card.classList.add('is-tilting');
        });
        card.addEventListener('pointerleave', () => { tilt.style.setProperty('--rx', '0deg'); tilt.style.setProperty('--ry', '0deg'); card.classList.remove('is-tilting'); });
      }
    });

    ['All', ...cats].forEach((c) => {
      const count = c === 'All' ? items.length : items.filter((i) => i.category === c).length;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'filter'; b.dataset.cat = c; b.setAttribute('aria-pressed', String(c === 'All'));
      b.innerHTML = `${esc(c)} <small>${count}</small>`;
      b.addEventListener('click', () => applyFilter(c));
      filtersEl.appendChild(b);
    });
    if (!items.length) emptyEl.hidden = false;
  }

  function applyFilter(cat, immediate) {
    if (cat === current && !immediate) return;
    current = cat;
    $$('.filter', filtersEl).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)));
    const run = () => {
      visible = items.filter((i) => cat === 'All' || i.category === cat);
      lis.forEach((li) => {
        const show = cat === 'All' || li.dataset.cat === cat;
        li.hidden = !show; li.classList.remove('in'); galleryIO.unobserve(li);
        if (show) { if (reduce) li.classList.add('in'); else galleryIO.observe(li); }
      });
      emptyEl.hidden = visible.length > 0;
      grid.classList.remove('is-switching'); grid.style.minHeight = '';
    };
    if (immediate || reduce) { run(); return; }
    grid.style.minHeight = grid.offsetHeight + 'px';
    grid.classList.add('is-switching');
    setTimeout(run, 260);
  }

  /* ---------- lightbox ---------- */
  const lb = $('#lightbox'), lbFig = $('#lbFigure'), lbStage = $('#lbStage'), lbImg = $('#lbImg');
  let lbIndex = 0, lastTrigger = null, zoomed = false, swipe = null, swiped = false;
  $('#lbHint').textContent = fine ? 'Click the picture to zoom. Use the arrow keys to browse.' : 'Tap the picture to zoom, swipe to browse.';

  function fillLightbox(it) {
    lbImg.src = it.src; lbImg.alt = it.alt || it.title;
    $('#lbTitle').textContent = it.title;
    $('#lbMeta').textContent = `${it.category}, ${fmtDate(it.date)}`;
    $('#lbDesc').textContent = [it.medium, it.description].filter(Boolean).join('. ').replace(/\.\./g, '.');
    $('#lbCount').textContent = `${lbIndex + 1} of ${visible.length}`;
  }
  function setOrigin(el) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    lb.style.setProperty('--tx', (r.left + r.width / 2 - innerWidth / 2).toFixed(0) + 'px');
    lb.style.setProperty('--ty', (r.top + r.height / 2 - innerHeight / 2).toFixed(0) + 'px');
  }
  function setZoom(on) { zoomed = on; lbStage.classList.toggle('is-zoomed', on); if (!on) { lbStage.style.removeProperty('--zx'); lbStage.style.removeProperty('--zy'); } }
  function openLightbox(i, trigger) {
    if (i < 0) return;
    lbIndex = i; lastTrigger = trigger; fillLightbox(visible[i]); setZoom(false);
    lb.hidden = false; body.classList.add('menu-open'); setOrigin(trigger);
    requestAnimationFrame(() => requestAnimationFrame(() => lb.classList.add('is-open')));
    setTimeout(() => $('.lb-close', lb).focus({ preventScroll: true }), 80);
  }
  function closeLightbox() {
    if (lb.hidden) return;
    const li = lis.find((l) => l.dataset.id === visible[lbIndex]?.id);
    setOrigin(li && !li.hidden ? $('.card', li) : null);
    setZoom(false); lb.classList.remove('is-open');
    setTimeout(() => {
      lb.hidden = true; body.classList.remove('menu-open');
      const li2 = lis.find((l) => l.dataset.id === visible[lbIndex]?.id);
      ($('.card', li2 || lis[0]) || lastTrigger)?.focus({ preventScroll: true });
    }, reduce ? 0 : 650);
  }
  function stepLightbox(dir) {
    if (visible.length < 2) return;
    lbIndex = (lbIndex + dir + visible.length) % visible.length;
    setZoom(false);
    if (reduce) { fillLightbox(visible[lbIndex]); return; }
    lbStage.classList.add('is-swapping');
    setTimeout(() => {
      const done = () => lbStage.classList.remove('is-swapping');
      lbImg.onload = done; lbImg.onerror = done;
      fillLightbox(visible[lbIndex]);
      if (lbImg.complete) done();
    }, 260);
  }
  lb.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeLightbox(); });
  $('.lb-prev', lb).addEventListener('click', () => stepLightbox(-1));
  $('.lb-next', lb).addEventListener('click', () => stepLightbox(1));
  lbStage.addEventListener('click', (e) => {
    if (swiped) { swiped = false; return; }
    setZoom(!zoomed);
    if (zoomed) moveZoom(e);
  });
  function moveZoom(e) {
    const r = lbStage.getBoundingClientRect();
    lbStage.style.setProperty('--zx', clamp((e.clientX - r.left) / r.width * 100, 0, 100).toFixed(1) + '%');
    lbStage.style.setProperty('--zy', clamp((e.clientY - r.top) / r.height * 100, 0, 100).toFixed(1) + '%');
  }
  lbStage.addEventListener('pointermove', (e) => { if (zoomed) moveZoom(e); });
  lbStage.addEventListener('pointerdown', (e) => { swipe = { x: e.clientX, y: e.clientY, t: e.pointerType }; swiped = false; });
  lbStage.addEventListener('pointerup', (e) => {
    if (!swipe || zoomed || swipe.t === 'mouse') { swipe = null; return; }
    const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y; swipe = null;
    if (Math.abs(dx) > 50 && Math.abs(dy) < 70) { swiped = true; stepLightbox(dx < 0 ? 1 : -1); }
  });
  addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowRight') stepLightbox(1);
    else if (e.key === 'ArrowLeft') stepLightbox(-1);
    else if (e.key === 'Tab') {
      const f = $$('button', lb).filter((b) => !b.hidden);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- drag physics (springs, tilt, inertia, boundaries) ---------- */
  const drags = [];
  let dragRunning = false, zTop = 10;
  function dragLoop() {
    let busy = false;
    drags.forEach((d) => { if (d.step()) busy = true; });
    if (busy) requestAnimationFrame(dragLoop); else dragRunning = false;
  }
  const wakeDrag = () => { if (!dragRunning) { dragRunning = true; requestAnimationFrame(dragLoop); } };

  class Drag {
    constructor(el) {
      this.el = el; this.box = el.closest('.stage');
      this.x = this.y = this.vx = this.vy = this.tx = this.ty = 0;
      this.base = parseFloat(el.dataset.rot || 0); this.rot = this.base; this.rv = 0; this.scale = 1; this.down = false;
      this.apply();
      el.addEventListener('pointerdown', (e) => this.onDown(e));
      el.addEventListener('pointermove', (e) => this.onMove(e));
      el.addEventListener('pointerup', (e) => this.onUp(e));
      el.addEventListener('pointercancel', (e) => this.onUp(e));
      el.addEventListener('keydown', (e) => this.onKey(e));
    }
    measure() {
      const el = this.el, c = this.box;
      const w = el.offsetWidth, h = el.offsetHeight, a = Math.abs(this.base) * Math.PI / 180;
      const ox = Math.max(0, (w * Math.cos(a) + h * Math.sin(a) - w) / 2);   // extra reach of a tilted box
      const oy = Math.max(0, (h * Math.cos(a) + w * Math.sin(a) - h) / 2);
      this.minX = -el.offsetLeft + ox; this.maxX = c.clientWidth - el.offsetLeft - w - ox;
      this.minY = -el.offsetTop + oy; this.maxY = c.clientHeight - el.offsetTop - h - oy;
    }
    apply() { this.el.style.transform = `translate3d(${this.x.toFixed(2)}px, ${this.y.toFixed(2)}px, 0) rotate(${this.rot.toFixed(2)}deg) scale(${this.scale.toFixed(3)})`; }
    onDown(e) {
      if (e.button > 0) return;
      this.el.setPointerCapture(e.pointerId); this.measure();
      this.down = true; this.gx = e.clientX - this.x; this.gy = e.clientY - this.y; this.tx = this.x; this.ty = this.y;
      this.el.style.zIndex = ++zTop; this.el.classList.add('is-grabbed');
      $('#stageHint')?.classList.add('is-gone');
      wakeDrag();
    }
    onMove(e) {
      if (!this.down) return;
      this.tx = clamp(e.clientX - this.gx, this.minX, this.maxX);
      this.ty = clamp(e.clientY - this.gy, this.minY, this.maxY);
      if (reduce) { this.x = this.tx; this.y = this.ty; this.apply(); }
    }
    onUp(e) {
      if (!this.down) return;
      this.down = false; this.el.classList.remove('is-grabbed');
      try { this.el.releasePointerCapture(e.pointerId); } catch (err) { /* already released */ }
      wakeDrag();
    }
    onKey(e) {
      const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!k) return;
      e.preventDefault(); this.measure();
      this.x = clamp(this.x + k[0] * 24, this.minX, this.maxX); this.y = clamp(this.y + k[1] * 24, this.minY, this.maxY);
      this.rv += k[0] * 1.2; this.el.style.zIndex = ++zTop;
      if (reduce) this.apply(); else wakeDrag();
    }
    step() {
      if (reduce) return false;
      if (this.down) {
        this.vx = (this.vx + (this.tx - this.x) * 0.2) * 0.7;   // spring toward the pointer
        this.vy = (this.vy + (this.ty - this.y) * 0.2) * 0.7;
      } else { this.vx *= 0.93; this.vy *= 0.93; }               // glide to a stop after release
      this.x += this.vx; this.y += this.vy;
      if (this.x < this.minX) { this.x = this.minX; this.vx *= -0.4; } else if (this.x > this.maxX) { this.x = this.maxX; this.vx *= -0.4; }
      if (this.y < this.minY) { this.y = this.minY; this.vy *= -0.4; } else if (this.y > this.maxY) { this.y = this.maxY; this.vy *= -0.4; }
      const targetRot = this.base + clamp(this.vx * 1.6, -24, 24);   // lean into the motion
      this.rv = (this.rv + (targetRot - this.rot) * 0.1) * 0.82; this.rot += this.rv;
      this.scale += ((this.down ? 1.04 : 1) - this.scale) * 0.18;
      this.apply();
      const still = !this.down && Math.abs(this.vx) < 0.04 && Math.abs(this.vy) < 0.04 && Math.abs(this.rv) < 0.02 && Math.abs(this.rot - this.base) < 0.05 && Math.abs(this.scale - 1) < 0.002;
      if (still) { this.rot = this.base; this.scale = 1; this.vx = this.vy = this.rv = 0; this.apply(); return false; }
      return true;
    }
  }
  $$('[data-drag]').forEach((el) => drags.push(new Drag(el)));

  /* ---------- pointer loop: magnetic UI, ring, ambient field, trail, char wave ---------- */
  const ptr = { x: -999, y: -999, on: false, last: 0, px: null, py: null };
  const mags = fine && !reduce ? $$('[data-magnetic]').map((el) => ({ el, s: parseFloat(el.dataset.mag) || 0.3, x: 0, y: 0, rest: true })) : [];
  const heroChars = fine && !reduce ? $$('.hero-title .c').map((el) => ({ el, y: 0 })) : [];
  const heroEl = $('#top');
  const ring = $('#ring'), ringLabel = $('span', ring), field = $('#field'), canvas = $('#trail');
  const ctx = canvas.getContext('2d');
  const R = { x: 0, y: 0, fx: 0, fy: 0 };
  const parts = [];
  const palette = ['#A8B896', '#A8B896', '#4B5632', '#B58E3E', '#B58E3E', '#EEE3C8', '#7C8A5A', '#C9D3B8'];
  let loopOn = false, dpr = 1;

  function sizeCanvas() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function spawn(x, y, n) {
    for (let i = 0; i < n && parts.length < 260; i++) {
      parts.push({
        x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 8,
        r: 1.4 + Math.random() * Math.random() * 6, a: 0.3 + Math.random() * 0.55,
        vx: (Math.random() - 0.5) * 0.7, vy: (Math.random() - 0.5) * 0.6 - 0.25,
        life: 1, decay: 0.012 + Math.random() * 0.02, ph: Math.random() * 6.28,
        col: palette[(Math.random() * palette.length) | 0], leaf: Math.random() < 0.22, rot: Math.random() * 3.14, spin: (Math.random() - 0.5) * 0.06
      });
    }
  }
  function drawTrail() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.ph += 0.05; p.x += p.vx + Math.sin(p.ph) * 0.35; p.y += p.vy + Math.cos(p.ph * 0.8) * 0.2;
      p.vx *= 0.985; p.rot += p.spin; p.life -= p.decay;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = p.a * p.life * p.life; ctx.fillStyle = p.col; ctx.beginPath();
      if (p.leaf) ctx.ellipse(p.x, p.y, p.r * 1.9, p.r * 0.75, p.rot, 0, 6.283); else ctx.arc(p.x, p.y, p.r * (0.55 + p.life * 0.45), 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    let busy = ptr.on && now - ptr.last < 1800;

    // cursor ring and ambient colour field ease toward the pointer
    if (ptr.on) {
      R.x = lerp(R.x, ptr.x, 0.22); R.y = lerp(R.y, ptr.y, 0.22);
      R.fx = lerp(R.fx, ptr.x, 0.07); R.fy = lerp(R.fy, ptr.y, 0.07);
      ring.style.transform = `translate3d(${R.x.toFixed(1)}px, ${R.y.toFixed(1)}px, 0)`;
      field.style.transform = `translate3d(${R.fx.toFixed(1)}px, ${R.fy.toFixed(1)}px, 0)`;
      if (Math.abs(R.x - ptr.x) > 0.3 || Math.abs(R.fx - ptr.x) > 0.5) busy = true;
    }

    // magnetic elements
    for (const m of mags) {
      const r = m.el.getBoundingClientRect();
      let tx = 0, ty = 0;
      if (ptr.on && r.bottom > -100 && r.top < innerHeight + 100) {
        const cx = r.left + r.width / 2 - m.x, cy = r.top + r.height / 2 - m.y;
        const dx = ptr.x - cx, dy = ptr.y - cy, reach = Math.max(r.width, r.height) / 2 + 70;
        if (Math.hypot(dx, dy) < reach) { tx = clamp(dx * m.s, -22, 22); ty = clamp(dy * m.s, -22, 22); }
      }
      if (m.rest && tx === 0 && ty === 0) continue;
      m.x = lerp(m.x, tx, 0.16); m.y = lerp(m.y, ty, 0.16);
      if (tx === 0 && ty === 0 && Math.abs(m.x) < 0.05 && Math.abs(m.y) < 0.05) { m.x = m.y = 0; m.el.style.translate = ''; m.rest = true; }
      else { m.el.style.translate = `${m.x.toFixed(2)}px ${m.y.toFixed(2)}px`; m.rest = false; busy = true; }
    }

    // headline characters lift gently as the pointer passes
    if (heroChars.length && window.scrollY < innerHeight) {
      const hr = heroEl.getBoundingClientRect(), inHero = ptr.on && ptr.y > hr.top && ptr.y < hr.bottom;
      for (const c of heroChars) {
        let ty = 0;
        if (inHero) {
          const r = c.el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2 - c.y;
          const d = Math.hypot(ptr.x - cx, ptr.y - cy);
          if (d < 130) ty = -Math.pow(1 - d / 130, 2) * 11;
        }
        if (ty === 0 && Math.abs(c.y) < 0.05) { if (c.y !== 0) { c.y = 0; c.el.style.translate = ''; } continue; }
        c.y = lerp(c.y, ty, 0.18); c.el.style.translate = `0 ${c.y.toFixed(2)}px`; busy = true;
      }
    }

    drawTrail();
    if (parts.length) busy = true;
    if (busy) requestAnimationFrame(tick); else loopOn = false;
  }
  const wake = () => { if (!loopOn) { loopOn = true; requestAnimationFrame(tick); } };

  if (fine && !reduce) {
    sizeCanvas(); addEventListener('resize', sizeCanvas);
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      if (!ptr.on) { R.x = R.fx = e.clientX; R.y = R.fy = e.clientY; }
      ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; ptr.last = performance.now();
      ring.classList.add('is-on'); field.classList.add('is-on');
      if (ptr.px !== null) {
        const d = Math.hypot(ptr.x - ptr.px, ptr.y - ptr.py), steps = Math.min(4, Math.ceil(d / 12));
        for (let i = 1; i <= steps; i++) spawn(lerp(ptr.px, ptr.x, i / steps), lerp(ptr.py, ptr.y, i / steps), d > 3 ? 1 : 0);
      }
      ptr.px = ptr.x; ptr.py = ptr.y; wake();
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => { ptr.on = false; ptr.px = null; ring.classList.remove('is-on'); field.classList.remove('is-on'); wake(); });
    document.addEventListener('pointerover', (e) => {
      if (e.pointerType === 'touch') return;
      const lab = e.target.closest('[data-cursor]');
      ringLabel.textContent = lab ? lab.dataset.cursor : '';
      ring.classList.toggle('is-label', !!lab);
      ring.classList.toggle('is-link', !lab && !!e.target.closest('a, button, [data-magnetic]'));
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { parts.length = 0; } });
  }

  /* ---------- boot ---------- */
  buildGallery();
  applyFilter('All', true);
  updateScroll();
  const fontsReady = (document.fonts && document.fonts.ready) || Promise.resolve();
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1400))]).then(() => { initReveals(); updateScroll(); });
})();
