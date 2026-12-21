/* anora.lu v4 · mouvements, une fonction par section (sans bibliothèque : rien à charger, rien à casser). */
(() => {
  const d = document, html = d.documentElement, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const small = () => innerWidth <= 760;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);

  /* ---- ouverture : le A se dessine une fois par visite, la page n'attend jamais ---- */
  const intro = $('.intro');
  const ready = () => html.classList.add('is-ready');
  if (calm || html.classList.contains('no-intro') || !intro) { ready(); }
  else {
    setTimeout(() => { intro.classList.add('is-out'); ready(); try { sessionStorage.setItem('anora-intro', '1'); } catch (e) {} }, 1250);
    setTimeout(() => intro.remove(), 2600);
  }

  /* ---- apparitions au défilement ---- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }),
    { rootMargin: '0px 0px -12% 0px', threshold: .08 });
  $$('.reveal, .pillar, .step, .foot, .hero__copy').forEach(el => io.observe(el));
  $('.hero__copy')?.classList.add('is-in');

  /* ---- navigation : se pose au défilement, se cache en descendant, rubrique active ---- */
  const nav = $('#nav'), bar = $('.progress');
  const links = $$('.nav__links a');
  const secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  let lastY = scrollY;
  const onNav = () => {
    const y = scrollY, max = d.body.scrollHeight - innerHeight;
    nav.classList.toggle('is-solid', y > 30);
    nav.classList.toggle('is-hidden', y > innerHeight * .9 && y > lastY + 4 && !html.classList.contains('menu-open'));
    if (y < lastY - 4) nav.classList.remove('is-hidden');
    lastY = y;
    bar.style.transform = `scaleX(${clamp(y / max)})`;
    const under = d.elementFromPoint(innerWidth / 2, nav.offsetHeight + 2);
    nav.classList.toggle('is-dark', !!under?.closest('.platform, .join'));
    let cur = null;
    secs.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top < innerHeight * .4 && r.bottom > innerHeight * .4) cur = i; });
    links.forEach((a, i) => a.setAttribute('aria-current', i === cur ? 'true' : 'false'));
  };

  /* ---- menu téléphone plein écran ---- */
  const burger = $('.burger'), menu = $('#menu');
  const setMenu = open => {
    html.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', !open); d.body.style.overflow = open ? 'hidden' : '';
    if (open) setTimeout(() => $('a', menu)?.focus(), 300);
  };
  burger.addEventListener('click', () => setMenu(!html.classList.contains('menu-open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ---- curseur et boutons magnétiques (ordinateur seulement) ---- */
  if (fine && !calm) {
    const c = $('.cursor'); let cx = 0, cy = 0, tx = 0, ty = 0;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; c.classList.add('is-on'); }, { passive: true });
    d.addEventListener('pointerleave', () => c.classList.remove('is-on'));
    const loop = () => { cx += (tx - cx) * .22; cy += (ty - cy) * .22; c.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); };
    loop();
    d.addEventListener('pointerover', e => c.classList.toggle('is-big', !!e.target.closest('a, button')));
    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .28}px)`; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---- hero : profondeur à la souris et au défilement ---- */
  const layers = $$('[data-depth]');
  let mx = 0, my = 0;
  if (fine && !calm) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  const onHero = () => {
    if (calm) return;
    const y = scrollY;
    if (y > innerHeight * 1.2) return;
    layers.forEach(l => { const k = +l.dataset.depth; l.style.transform = `translate3d(${mx * k * 120}px, ${my * k * 80 + y * k * 1.4}px, 0)`; });
  };

  /* ---- écosystème : un domaine actif, la composition change ---- */
  const eItems = $$('.eco__item'), eFrames = $$('.eco__frame');
  let eCur = 0;
  const setEco = i => {
    if (i === eCur) return;
    eFrames.forEach(f => f.classList.remove('was'));
    eFrames[eCur]?.classList.add('was');
    eItems.forEach((li, k) => { li.classList.toggle('is-active', k === i); $('.eco__btn', li).setAttribute('aria-expanded', k === i); });
    eFrames.forEach((f, k) => f.classList.toggle('is-active', k === i));
    eCur = i;
  };
  eItems.forEach((li, k) => {
    $('.eco__btn', li).addEventListener('click', () => setEco(k));
    if (fine) li.addEventListener('pointerenter', () => setEco(k));
  });

  /* ---- convergence : six éléments rejoignent la plateforme ---- */
  const conv = $('.conv'), field = $('.conv__field'), nodes = $$('.conv__node'), core = $('.conv__core'), svg = $('.conv__lines');
  if (svg) svg.innerHTML = nodes.map(() => '<path pathLength="1"/>').join('');
  const paths = svg ? $$('path', svg) : [];
  const onConv = () => {
    if (!conv || small() || calm) return;
    const r = conv.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight));
    const W = field.clientWidth, H = field.clientHeight;
    const draw = ease(clamp(p / .45)), pull = ease(clamp((p - .4) / .45));
    nodes.forEach((n, i) => {
      const x = +n.dataset.x * W, y = +n.dataset.y * H, k = 1 - pull * .48;
      n.style.transform = `translate(${x * k}px, ${y * k}px) scale(${1 - pull * .08})`;
      n.classList.toggle('is-linked', pull > .96);
      const pa = paths[i];
      if (pa) { pa.setAttribute('d', `M${W / 2 + x * k} ${H / 2 + y * k} L${W / 2} ${H / 2}`); pa.style.strokeDashoffset = String(1 - draw); }
    });
    core.style.transform = `scale(${.82 + pull * .3})`;
  };

  /* ---- la plateforme : modules, scène collante, démo plein écran ---- */
  const beats = $$('.beat');
  const screens = $$('.screen'), sideBtns = $$('.app__nav'), tabs = $$('.tab'), cap = $('#mod-cap');
  let modCur = 'today', pickedAt = 0;
  const setMod = (m, from) => {
    if (m === modCur && from !== 'init') return;
    modCur = m;
    screens.forEach(s => {
      const on = s.dataset.mod === m;
      if (on) { s.classList.remove('is-on'); void s.offsetWidth; s.classList.add('is-on'); s.scrollTop = 0; } else s.classList.remove('is-on');
      if (on && cap) cap.textContent = s.dataset.cap;
    });
    sideBtns.forEach(b => b.classList.toggle('is-on', b.dataset.mod === m));
    tabs.forEach(t => t.setAttribute('aria-selected', t.dataset.mod === m));
    if (beats.some(x => x.dataset.mod === m)) beats.forEach(x => x.classList.toggle('is-on', x.dataset.mod === m));
  };
  sideBtns.forEach(b => b.addEventListener('click', () => { pickedAt = performance.now(); setMod(b.dataset.mod); }));
  // Un onglet choisi sous la scène : on remonte juste assez pour voir l'écran du logiciel.
  const showDevice = () => {
    if (small() || calm) { $('#device').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); return; }
    const r = $('#stage').getBoundingClientRect(), endY = scrollY + r.bottom - innerHeight - 2;
    if (r.bottom < innerHeight * .9) scrollTo({ top: endY, behavior: 'smooth' });
  };
  tabs.forEach(t => t.addEventListener('click', () => { pickedAt = performance.now(); setMod(t.dataset.mod); showDevice(); }));
  $('.tabs')?.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const i = tabs.findIndex(t => t.dataset.mod === modCur), n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    n.focus(); setMod(n.dataset.mod);
  });
  setMod('today', 'init');

  const stage = $('#stage'), device = $('#device'), stepBars = $$('.stage__steps b');
  let beatCur = 0;
  const onStage = () => {
    if (!stage || small() || calm || html.classList.contains('demo-full')) return;
    const r = stage.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight));
    const enter = ease(clamp((innerHeight - r.top) / innerHeight));
    const rx = 24 * (1 - enter), sc = .84 + .16 * enter, ty = 60 * (1 - enter);
    device.style.transform = `translateY(${ty}px) rotateX(${rx}deg) scale(${sc})`;
    const b = Math.min(beats.length - 1, Math.floor(p * beats.length));
    stepBars.forEach((s, i) => { s.style.transform = `scaleX(${clamp(p * beats.length - i)})`; });
    if (b !== beatCur && r.top < 0) { beatCur = b; beats.forEach((x, i) => x.classList.toggle('is-on', i === b)); if (performance.now() - pickedAt > 1600) setMod(beats[b].dataset.mod); }
  };

  const openDemo = () => { html.classList.add('demo-full'); $('#demo-close').focus(); };
  const closeDemo = () => { html.classList.remove('demo-full'); $('#demo-open').focus(); onStage(); };
  $('#demo-open')?.addEventListener('click', openDemo);
  $('#demo-close')?.addEventListener('click', closeDemo);
  addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (html.classList.contains('demo-full')) closeDemo(); else if (html.classList.contains('menu-open')) setMenu(false); });

  /* ---- approche : la ligne se trace avec la lecture ---- */
  const road = $('#road'), roadLine = $('.road__line i');
  const onRoad = () => {
    if (!road) return;
    const r = road.getBoundingClientRect();
    roadLine.style.transform = `scaleY(${clamp((innerHeight * .6 - r.top) / r.height)})`;
  };

  /* ---- confiance : l'engagement au centre de l'écran s'allume ---- */
  const vows = $$('.vow');
  const onVows = () => vows.forEach(v => { const r = v.getBoundingClientRect(); v.classList.toggle('is-in', r.top < innerHeight * .72); });

  /* ---- parallaxe douce des grandes images ---- */
  const pars = $$('[data-par]');
  const onPar = () => {
    if (calm) return;
    pars.forEach(im => {
      const r = im.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      im.style.transform = `translate3d(0, ${p * +im.dataset.par * -100}%, 0) scale(1.15)`;
    });
  };

  let tick = false;
  const frame = () => { tick = false; onNav(); onHero(); onConv(); onStage(); onRoad(); onVows(); onPar(); };
  const req = () => { if (!tick) { tick = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  if (fine && !calm) addEventListener('pointermove', req, { passive: true });
  frame();
})();
