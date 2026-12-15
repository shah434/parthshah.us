(function () {
  var root = document.documentElement;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* ---------- Theme toggle with circular wipe ---------- */
  var toggle = document.querySelector('.theme-toggle');
  var meta = document.querySelector('meta[name="theme-color"]');
  function syncMeta() {
    var light = root.classList.contains('theme-light');
    meta.setAttribute('content', light ? '#ffffff' : '#000000');
    toggle.setAttribute('aria-pressed', light ? 'true' : 'false');
  }
  function flipTheme() {
    var light = root.classList.toggle('theme-light');
    localStorage.setItem('theme', light ? 'light' : 'dark');
    syncMeta();
  }
  syncMeta();
  toggle.addEventListener('click', function () {
    if (calm || !document.startViewTransition) { flipTheme(); return; }
    var r = toggle.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(flipTheme).ready.then(function () {
      root.animate(
        { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' }
      );
    });
  });

  /* ---------- Footer year ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Word splitting helper ---------- */
  // Wraps every word in `el` (keeping inline elements like .muted) and returns the word spans.
  function splitWords(el, wrap) {
    var out = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = wrap(part);
            out.push(s.marker || s);
            frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          walk(n);
        }
      });
    })(el);
    return out;
  }

  /* ---------- 1. Headline word reveal ---------- */
  document.querySelectorAll('.split').forEach(function (h) {
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    var i = 0;
    splitWords(h, function (word) {
      var outer = document.createElement('span');
      outer.className = 'w';
      outer.setAttribute('aria-hidden', 'true');
      var inner = document.createElement('span');
      inner.textContent = word;
      inner.style.setProperty('--i', i++);
      outer.appendChild(inner);
      return outer;
    });
  });

  /* ---------- Reveal on scroll (generic) ---------- */
  var items = document.querySelectorAll('.section .wrap > *, .hero-text > *:not(h1)');
  if (hasIO && !calm) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    items.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }

  /* ---------- 5. Count-up stats ---------- */
  var stats = document.querySelectorAll('.stat-num');
  function countUp(el) {
    var text = el.dataset.final || el.textContent;
    el.dataset.final = text;
    var m = text.match(/\d+(?:\.\d+)?/);
    if (!m || calm) { el.textContent = text; return; }
    var target = parseFloat(m[0]);
    var decimals = (m[0].split('.')[1] || '').length;
    var before = text.slice(0, m.index), after = text.slice(m.index + m[0].length);
    var start = performance.now(), dur = 1600;
    (function tick(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 4);
      el.textContent = before + (target * eased).toFixed(decimals) + after;
      if (t < 1) requestAnimationFrame(tick);
    })(start);
  }
  if (hasIO) {
    var statIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { countUp(e.target); statIO.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    stats.forEach(function (s) { statIO.observe(s); });
  }

  /* ---------- 6. Timeline: roles slide in ---------- */
  var timeline = document.querySelector('.timeline');
  var roles = timeline ? timeline.querySelectorAll(':scope > li') : [];
  if (hasIO && !calm) {
    var tlIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); tlIO.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -15% 0px' });
    roles.forEach(function (li) { tlIO.observe(li); });
  } else {
    roles.forEach(function (li) { li.classList.add('in', 'lit'); });
  }

  /* ---------- 10. Scroll-lit words (story, Results intro): words light up as you scroll ---------- */
  var litGroups = [];
  if (!calm) {
    document.querySelectorAll('.scroll-lit').forEach(function (el) {
      var words = splitWords(el, function (word) {
        var s = document.createElement('span');
        s.className = 'lw';
        s.textContent = word;
        return s;
      });
      litGroups.push({ el: el, words: words, count: -1 });
    });
  }

  /* ---------- Scroll-driven updates (progress bar, timeline line, story) ---------- */
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function onScroll() {
    var vh = innerHeight;
    var max = root.scrollHeight - vh;
    root.style.setProperty('--scroll', max > 0 ? (scrollY / max).toFixed(4) : 0);

    if (timeline && !calm) {
      var r = timeline.getBoundingClientRect();
      var p = clamp01((vh * 0.6 - r.top) / r.height);
      timeline.style.setProperty('--p', p.toFixed(4));
      roles.forEach(function (li) {
        var lr = li.getBoundingClientRect();
        li.classList.toggle('lit', lr.top + 28 < vh * 0.6);
      });
    }

    litGroups.forEach(function (g) {
      var b = g.el.getBoundingClientRect();
      var prog = clamp01((vh * 0.85 - b.top) / (b.height + vh * 0.35));
      var n = Math.round(prog * g.words.length);
      if (n !== g.count) {
        for (var i = 0; i < g.words.length; i++) g.words[i].classList.toggle('on', i < n);
        g.count = n;
      }
    });
  }
  var ticking = false;
  addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { onScroll(); ticking = false; });
  }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Hero cards + photo: 3D tilt following the cursor ---------- */
  if (fine && !calm) {
    document.querySelectorAll('.hcard, .hero-photo').forEach(function (card) {
      var raf = 0, strength = card.classList.contains('hero-photo') ? 8 : 10;
      card.addEventListener('pointermove', function (e) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () {
          var r = card.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width;
          var y = (e.clientY - r.top) / r.height;
          card.style.setProperty('--ry', ((x - 0.5) * strength).toFixed(2) + 'deg');
          card.style.setProperty('--rx', ((0.5 - y) * strength).toFixed(2) + 'deg');
          card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
          card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        });
      });
      card.addEventListener('pointerleave', function () {
        cancelAnimationFrame(raf);
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- Talks: YouTube links (with start time) play inline ---------- */
  // Accepts youtu.be/ID?t=754, youtube.com/watch?v=ID&t=12m34s, /live/ID, /embed/ID?start=754, etc.
  function toSeconds(t) {
    if (!t) return 0;
    if (/^\d+s?$/.test(t)) return parseInt(t, 10);
    var h = t.match(/(\d+)h/), m = t.match(/(\d+)m/), s = t.match(/(\d+)s/);
    return (h ? +h[1] * 3600 : 0) + (m ? +m[1] * 60 : 0) + (s ? +s[1] : 0);
  }
  function parseYouTube(href) {
    var u;
    try { u = new URL(href, location.href); } catch (e) { return null; }
    var host = u.hostname.replace(/^(www|m)\./, ''), id = null;
    if (host === 'youtu.be') id = u.pathname.split('/')[1];
    else if (/^youtube(-nocookie)?\.com$/.test(host)) {
      id = u.searchParams.get('v');
      var p = u.pathname.match(/^\/(embed|live|shorts|v)\/([\w-]+)/);
      if (!id && p) id = p[2];
    }
    if (!id || !/^[\w-]{6,20}$/.test(id)) return null;
    var hashT = u.hash.match(/t=([\dhms]+)/);
    return { id: id, start: toSeconds(u.searchParams.get('t') || u.searchParams.get('start') || (hashT && hashT[1])) };
  }
  function clock(sec) {
    var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    var mm = h ? String(m).padStart(2, '0') : m;
    return (h ? h + ':' : '') + mm + ':' + String(s).padStart(2, '0');
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  // Link text: "▶ Watch · 12:34" (closed) or "✕ Close video" (open)
  function setYtLabel(a, yt, open) {
    a.replaceChildren();
    var icon = el('span', 'yt-icon', open ? '✕' : '▶');
    icon.setAttribute('aria-hidden', 'true');
    a.append(icon, open ? ' Close video' : ' Watch');
    if (!open && yt.start) a.append(' ', el('span', 'yt-time', '· ' + clock(yt.start)));
    a.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!open && yt.start) a.setAttribute('aria-label', 'Watch from ' + clock(yt.start));
    else a.removeAttribute('aria-label');
  }
  var openPlayer = null;
  function closePlayer() {
    if (!openPlayer) return;
    openPlayer.box.remove();
    setYtLabel(openPlayer.link, openPlayer.yt, false);
    openPlayer = null;
  }
  document.querySelectorAll('.talk-links a').forEach(function (a) {
    var yt = parseYouTube(a.getAttribute('href'));
    if (!yt) return;
    a.classList.add('yt-link');
    setYtLabel(a, yt, false);
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; // keep "open in new tab"
      e.preventDefault();
      var wasMine = openPlayer && openPlayer.link === a;
      closePlayer();
      if (wasMine) return;
      var talk = a.closest('.talk');
      var box = el('div', 'talk-player');
      var frame = el('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(yt.id) +
        '?autoplay=1&rel=0&playsinline=1' + (yt.start ? '&start=' + yt.start : '');
      frame.title = 'Video: ' + talk.querySelector('.talk-title').textContent.trim();
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      var ext = el('a', 'talk-player-ext', 'Open on YouTube ↗');
      ext.href = a.href; ext.target = '_blank'; ext.rel = 'noopener';
      box.append(frame, ext);
      talk.appendChild(box);
      setYtLabel(a, yt, true);
      openPlayer = { box: box, link: a, yt: yt };
      if (box.getBoundingClientRect().bottom > innerHeight) {
        box.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' });
      }
    });
  });

  /* ---------- Experience: work links (stagger index, "+ N more" past 3) ---------- */
  var SHOW = 3;
  document.querySelectorAll('.t-links').forEach(function (list) {
    var items = list.querySelectorAll('li');
    items.forEach(function (li, i) { li.style.setProperty('--i', Math.min(i, SHOW)); });
    if (items.length <= SHOW) return;
    var extra = Array.prototype.slice.call(items, SHOW);
    extra.forEach(function (li, j) { li.classList.add('extra'); li.hidden = true; li.style.setProperty('--j', j); });
    var more = el('button', 't-more', '+ ' + extra.length + ' more');
    more.type = 'button';
    more.addEventListener('click', function () {
      extra.forEach(function (li) { li.hidden = false; });
      more.remove();
      var first = extra[0].querySelector('a');
      if (first) first.focus({ preventScroll: true }); // keep keyboard users in place
      onScroll(); // the role grew, so redraw the timeline line
    });
    list.after(more);
  });

  /* ---------- Contact: email + phone kept out of the HTML (anti-spam) ---------- */
  // Edit these. They're split into pieces on purpose so scrapers that regex for
  // "name@domain" or phone numbers in the page source don't find them.
  // Leave phone as [] to hide the "Call or text" button.
  var CONTACT = {
    email: ['hello', 'parthshah.us'],   // -> hello at parthshah.us (Cloudflare Email Routing forwards it)
    phone: []   // removed from the site on purpose
  };
  function contactValue(kind) {
    var p = CONTACT[kind] || [];
    if (!p.length) return null;
    return kind === 'email'
      ? { href: 'mailto:' + p[0] + '\u0040' + p[1], text: p[0] + '\u0040' + p[1] }
      : { href: 'tel:' + p.join('').replace(/[^\d+]/g, ''), text: p.join(' ') };
  }
  document.querySelectorAll('[data-contact]').forEach(function (a) {
    var kind = a.getAttribute('data-contact');
    if (!contactValue(kind)) { a.remove(); return; }
    var armed = false;
    var label = a.textContent;
    // Only build the real link once a person interacts (hover, focus, touch), so
    // bots that run JS but never interact still see "#contact".
    function arm() {
      if (!armed) { armed = true; a.href = contactValue(kind).href; }
      if (a.hasAttribute('data-reveal')) {
        a.textContent = contactValue(kind).text; a.classList.add('revealed');
      }
    }
    // Back to "Email me" / "Call or text" once the pointer leaves and it isn't focused.
    function restore() {
      if (!a.hasAttribute('data-reveal')) return;
      if (a.matches(':hover') || document.activeElement === a) return;
      a.textContent = label; a.classList.remove('revealed');
    }
    a.addEventListener('pointerenter', arm);
    a.addEventListener('focus', arm);
    a.addEventListener('touchstart', arm, { passive: true });
    a.addEventListener('pointerleave', function () { setTimeout(restore, 0); });
    a.addEventListener('blur', restore);
    a.addEventListener('click', function (e) {
      if (armed) return;
      e.preventDefault(); arm(); location.href = a.href;
    });
  });

  /* ---------- Talks: city pill lights up as its row scrolls into view ---------- */
  var talkRows = document.querySelectorAll('.talk');
  if (hasIO && !calm) {
    var talkIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('lit'); talkIO.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -30% 0px' });
    talkRows.forEach(function (li) { talkIO.observe(li); });
  } else {
    talkRows.forEach(function (li) { li.classList.add('lit'); });
  }

  /* ---------- Demo password: kept out of the HTML, shown (and copied) only on click ---------- */
  // Split so scrapers searching the page or this file for the password string don't find it.
  var DEMO_PASS = ['de', 'mo', '2', '6'];
  /* Hero arcs: cut the connecting line out around each logo, so no logo needs a background box */
  function maskArcs() {
    document.querySelectorAll('.arc').forEach(function (arc) {
      var line = arc.querySelector('.arc-line');
      if (!line || !line.offsetWidth) return;
      var w = line.offsetWidth, x0 = line.offsetLeft, stops = [];
      arc.querySelectorAll('.arc-logo').forEach(function (logo) {
        var left = logo.parentElement.offsetLeft + logo.offsetLeft - x0;
        stops.push([Math.max(0, left), Math.min(w, left + logo.offsetWidth)]);
      });
      var parts = [], at = 0;
      stops.forEach(function (s) {
        if (s[0] > at) parts.push('#000 ' + at + 'px', '#000 ' + s[0] + 'px');
        parts.push('transparent ' + s[0] + 'px', 'transparent ' + s[1] + 'px');
        at = s[1];
      });
      if (at < w) parts.push('#000 ' + at + 'px', '#000 ' + w + 'px');
      var g = 'linear-gradient(90deg, ' + parts.join(', ') + ')';
      line.style.webkitMaskImage = g;
      line.style.maskImage = g;
    });
  }
  maskArcs();
  addEventListener('resize', maskArcs);
  addEventListener('load', maskArcs);
  if (document.fonts) document.fonts.ready.then(maskArcs);

  /* Apps accordion: one open at a time */
  var accItems = document.querySelectorAll('.acc-item');
  accItems.forEach(function (item) {
    var head = item.querySelector('.acc-head');
    head.addEventListener('click', function () {
      var opening = !item.classList.contains('open');
      accItems.forEach(function (x) {
        x.classList.remove('open');
        x.querySelector('.acc-head').setAttribute('aria-expanded', 'false');
      });
      if (opening) { item.classList.add('open'); head.setAttribute('aria-expanded', 'true'); }
    });
  });

  document.querySelectorAll('[data-demo-pass]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var pass = DEMO_PASS.join('');
      btn.textContent = 'Password: ' + pass;
      btn.classList.add('shown');
      if (navigator.clipboard) {
        navigator.clipboard.writeText(pass).then(function () {
          btn.textContent = 'Password: ' + pass + ' · copied';
        }, function () {});
      }
    });
  });

  /* ---------- Pause hero loops when off-screen (saves battery) ---------- */
  var hero = document.querySelector('.hero');
  if (hasIO && hero) {
    new IntersectionObserver(function (e) {
      hero.classList.toggle('paused', !e[0].isIntersecting);
    }).observe(hero);
  }

  /* ---------- Keep the active mobile nav link scrolled into view ---------- */
  function revealLink(a) {
    var nav = a.parentElement;
    if (nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' });
  }

  /* ---------- Highlight active nav link ---------- */
  var links = document.querySelectorAll('.site-header nav a');
  if (hasIO) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + e.target.id;
          a.classList.toggle('active', on);
          if (on) { a.setAttribute('aria-current', 'true'); revealLink(a); } else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) {
      var h = a.getAttribute('href');
      if (h.charAt(0) !== '#') return; // external links (Contact -> LinkedIn) have no section
      var s = document.querySelector(h);
      if (s) navIO.observe(s);
    });
    var top = document.getElementById('top');
    if (top) navIO.observe(top); // clears the highlight while the hero is in view
  }

  /* ---------- Stage: hover/focus/tap a city (list row or map pin) -> open its details and light its pin ---------- */
  var stageRows = document.querySelectorAll('.stage-row');
  var stagePins = document.querySelectorAll('.stage-map .pin');
  function pickTalk(id) {
    stageRows.forEach(function (r) { var on = r.dataset.pin === id; r.classList.toggle('on', on); r.setAttribute('aria-expanded', on ? 'true' : 'false'); });
    stagePins.forEach(function (p) { p.classList.toggle('on', p.dataset.pin === id); });
  }
  [stageRows, stagePins].forEach(function (list) {
    list.forEach(function (el) {
      ['click', 'mouseenter', 'focus'].forEach(function (ev) { el.addEventListener(ev, function () { pickTalk(el.dataset.pin); }); });
    });
  });
})();
