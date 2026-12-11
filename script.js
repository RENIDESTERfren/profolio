(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function cssVar(name) {
    return getComputedStyle(root).getPropertyValue(name).trim() || '#000';
  }

  /* ---------- Pixel sprites ----------
     X = main colour, P = light pink, Y = yellow, K = dark detail, W = white.
     An outline is added around every sprite automatically. */
  var SPRITES = {
    heart:   { c: { X: '--pink' }, g: ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'] },
    star:    { c: { X: '--butter' }, g: ['...X...', '...X...', '..XXX..', 'XXXXXXX', '.XXXXX.', '.XX.XX.', 'XX...XX'] },
    sparkle: { c: { X: '--sky' }, g: ['..X..', '..X..', 'XXXXX', '..X..', '..X..'] },
    moon:    { c: { X: '--butter' }, g: ['..XXX..', '.XX....', 'XX.....', 'XX.....', 'XX.....', '.XX..XX', '..XXXX.'] },
    sun:     { c: { X: '--butter' }, g: ['.X.X.X.', '..XXX..', 'XXXXXXX', '..XXX..', '.X.X.X.'] },
    trophy:  { c: { X: '--butter' }, g: ['XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...', '..XXX..'] },
    sakura:  { c: { X: '--pink', P: '--petal-light', Y: '--butter' }, g: [
      '.XX...XX.',
      'XXXX.XXXX',
      'XXXXXXXXX',
      '.XXPPPXX.',
      '..XPYPX..',
      '.XXPPPXX.',
      'XXXXXXXXX',
      'XXXX.XXXX',
      '.XX...XX.' ] },
    mail:    { c: { X: '--white', K: '--pink' }, g: ['XXXXXXX', 'XKXXXKX', 'XXKXKXX', 'XXXKXXX', 'XXXXXXX'] },
    phone:   { c: { X: '--sky', K: '--outline', P: '--pink' }, g: ['.XXXX.', '.XKKX.', '.XKKX.', '.XKKX.', '.XKKX.', '.XKKX.', '.XXXX.', '.XPPX.'] },
    user:    { c: { X: '--mint' }, g: ['..XXX..', '.XXXXX.', '.XXXXX.', '..XXX..', '.XXXXX.', 'XXXXXXX', 'XXXXXXX'] }
  };

  function drawSprite(el) {
    var s = SPRITES[el.getAttribute('data-sprite')];
    if (!s) return;
    var px = parseInt(el.getAttribute('data-px') || '4', 10);
    var rows = s.g, h = rows.length, w = rows[0].length, W = w + 2, H = h + 2;
    function filled(x, y) { return x >= 0 && y >= 0 && x < w && y < h && rows[y][x] !== '.'; }
    var ink = cssVar('--outline'), out = '';
    for (var y = -1; y <= h; y++) {
      for (var x = -1; x <= w; x++) {
        if (filled(x, y)) continue;
        if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) {
          out += '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="1" height="1" fill="' + ink + '"/>';
        }
      }
    }
    for (var yy = 0; yy < h; yy++) {
      for (var xx = 0; xx < w; xx++) {
        var ch = rows[yy][xx];
        if (ch === '.') continue;
        out += '<rect x="' + (xx + 1) + '" y="' + (yy + 1) + '" width="1" height="1" fill="' + cssVar(s.c[ch] || s.c.X) + '"/>';
      }
    }
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + (W * px) + '" height="' + (H * px) +
      '" shape-rendering="crispEdges" aria-hidden="true">' + out + '</svg>';
  }
  function drawAll() {
    var list = document.querySelectorAll('.sprite[data-sprite]');
    for (var i = 0; i < list.length; i++) drawSprite(list[i]);
  }
  drawAll();

  /* ---------- Theme toggle ---------- */
  document.getElementById('themeToggle').addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    drawAll();
  });

  /* ---------- Mobile menu ---------- */
  var nav = document.getElementById('nav');
  var menuBtn = document.getElementById('menuBtn');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  document.querySelectorAll('#navLinks a').forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Active link while scrolling ---------- */
  var links = {};
  document.querySelectorAll('#navLinks a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && links[en.target.id]) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove('active'); });
          links[en.target.id].classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Typing line ---------- */
  var typedEl = document.getElementById('typed');
  var roles = ['Computer Engineering student', 'problem solver', 'C++ and Python learner', 'future engineer'];
  if (typedEl) {
    if (reduceMotion) {
      typedEl.textContent = roles[0];
    } else {
      var ri = 0, ci = 0, deleting = false;
      (function tick() {
        var word = roles[ri], delay = deleting ? 45 : 85;
        ci += deleting ? -1 : 1;
        typedEl.textContent = word.slice(0, ci);
        if (!deleting && ci === word.length) { deleting = true; delay = 1600; }
        else if (deleting && ci === 0) { deleting = false; ri = (ri + 1) % roles.length; delay = 350; }
        setTimeout(tick, delay);
      })();
    }
  }

  /* ---------- Skill meters (3 blocks that light up one by one) ---------- */
  document.querySelectorAll('.meter').forEach(function (m) {
    var lvl = parseInt(m.getAttribute('data-level') || '0', 10);
    for (var i = 0; i < 3; i++) {
      var b = document.createElement('i');
      if (i < lvl) { b.className = 'on'; b.style.setProperty('--i', i); }
      m.appendChild(b);
    }
    m.setAttribute('role', 'img');
    m.setAttribute('aria-label', 'Level ' + lvl + ' of 3');
  });

  /* ---------- Count-up numbers ---------- */
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10), start = null, dur = 1300;
    if (reduceMotion) { el.textContent = target; return; }
    function step(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- Reveal on scroll (staggered) ---------- */
  var items = document.querySelectorAll('.reveal');
  items.forEach(function (el) {
    var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.classList.contains('reveal'); });
    el.style.setProperty('--stagger', sibs.indexOf(el));
  });
  function show(el) {
    el.classList.add('in');
    el.querySelectorAll('[data-count]').forEach(countUp);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(show);
  }

  /* ---------- Falling sakura petals ---------- */
  var canvas = document.getElementById('petals');
  if (canvas && !reduceMotion && canvas.getContext) {
    var ctx = canvas.getContext('2d'), petals = [], vw = 0, vh = 0, last = 0;
    function resize() {
      vw = canvas.width = Math.floor(window.innerWidth / 2);   // half-res canvas = chunky pixels
      vh = canvas.height = Math.floor(window.innerHeight / 2);
      var count = window.innerWidth < 700 ? 14 : 30;
      while (petals.length < count) petals.push(newPetal(true));
      petals.length = count;
    }
    function newPetal(anywhere) {
      return {
        x: Math.random() * (vw || 400), y: anywhere ? Math.random() * (vh || 300) : -8,
        s: 2 + Math.floor(Math.random() * 3), vy: 0.12 + Math.random() * 0.28,
        amp: 6 + Math.random() * 14, ph: Math.random() * 6.28, sp: 0.4 + Math.random() * 0.8,
        a: 0.35 + Math.random() * 0.5, light: Math.random() < 0.35
      };
    }
    function frame(t) {
      var dt = Math.min((t - last) / 16.7, 3) || 1; last = t;
      ctx.clearRect(0, 0, vw, vh);
      var c1 = cssVar('--pink'), c2 = cssVar('--petal-light');
      for (var i = 0; i < petals.length; i++) {
        var p = petals[i];
        p.y += p.vy * dt; p.ph += 0.02 * p.sp * dt;
        var x = Math.round(p.x + Math.sin(p.ph) * p.amp), y = Math.round(p.y);
        if (p.y > vh + 8) petals[i] = newPetal(false);
        ctx.globalAlpha = p.a; ctx.fillStyle = p.light ? c2 : c1;
        // a tiny pixel petal: three squares in an L shape
        ctx.fillRect(x, y, p.s, p.s); ctx.fillRect(x + p.s, y, p.s, p.s); ctx.fillRect(x, y + p.s, p.s, p.s);
      }
      requestAnimationFrame(frame);
    }
    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(frame);
  }

  /* ---------- Click sparkles ---------- */
  var BURST_COLORS = ['#ff8fc7', '#ffd6ea', '#ffe58f', '#a6dcff', '#aef2d4'];
  function burst(x, y) {
    if (reduceMotion) return;
    for (var i = 0; i < 12; i++) {
      var d = document.createElement('span'), ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.4, dist = 40 + Math.random() * 50;
      d.className = 'burst-px';
      d.style.left = x - 4 + 'px'; d.style.top = y - 4 + 'px';
      d.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      d.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
      d.style.setProperty('--c', BURST_COLORS[i % BURST_COLORS.length]);
      document.body.appendChild(d);
      setTimeout(function (n) { return function () { n.remove(); }; }(d), 900);
    }
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.btn, .icon-btn, .contact-card, .theme-toggle, .hero-photo img');
    if (!t) return;
    var x = e.clientX, y = e.clientY;
    if (!x && !y) { var r = t.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
    burst(x, y);
  });

  /* ---------- LinkedIn placeholders: do nothing until a real URL is added ---------- */
  ['linkedin', 'linkedinIcon'].forEach(function (id) {
    var a = document.getElementById(id);
    if (a && a.getAttribute('href') === '#') a.addEventListener('click', function (e) { e.preventDefault(); });
  });

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
