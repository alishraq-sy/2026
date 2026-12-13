/* لمسات الفخامة: غبار ذهبي + باص خط الرحلة + لمعة البطاقات + عداد قلاب + فواصل زخرفية */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1) غبار ذهبي (في المقدمة وأعلى الصفحة، ويتوقف لما يختفي) */
  function dust(host, after) {
    if (!host || reduce) return;
    var c = document.createElement('canvas'), x = c.getContext('2d'), P = [], raf = 0, W, H, seen = false;
    c.className = 'dust'; c.setAttribute('aria-hidden', 'true');
    host.insertBefore(c, after ? after.nextSibling : host.firstChild);
    function size() { W = c.width = c.offsetWidth; H = c.height = c.offsetHeight; }
    function make(y) { return { x: Math.random() * W, y: y, r: Math.random() * 1.8 + .5, v: Math.random() * .35 + .12, p: Math.random() * 6 }; }
    function frame(t) {
      x.clearRect(0, 0, W, H);
      P.forEach(function (p, i) {
        p.y -= p.v; p.x += Math.sin(t / 1400 + p.p) * .18;
        if (p.y < -5) P[i] = make(H + 5);
        x.fillStyle = 'rgba(246,226,166,' + (.25 + .45 * Math.abs(Math.sin(t / 900 + p.p))) + ')';
        x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill();
      });
      raf = seen ? requestAnimationFrame(frame) : 0;
    }
    new IntersectionObserver(function (e) {
      seen = e[0].isIntersecting;
      if (seen) {
        if (!W) { size(); for (var i = 0; i < 40; i++) P.push(make(Math.random() * H)); }
        if (!raf) raf = requestAnimationFrame(frame);
      }
    }).observe(c);
    addEventListener('resize', size);
  }
  dust(document.getElementById('welcome'));
  dust(document.querySelector('.hero'), document.getElementById('bg'));

  /* 3) لمعة ذهبية تلحق الإصبع على البطاقات */
  var lit, off;
  function glow(e) {
    var card = e.target.closest && e.target.closest('.tk .t, .hh .h, .cmp .row');
    if (!card) return;
    var g = card.querySelector(':scope > .gl');
    if (!g) { g = document.createElement('span'); g.className = 'gl'; card.classList.add('glow'); card.appendChild(g); }
    var r = card.getBoundingClientRect();
    g.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    g.style.setProperty('--my', (e.clientY - r.top) + 'px');
    if (lit && lit !== g) lit.classList.remove('on');
    lit = g; g.classList.add('on'); clearTimeout(off);
    off = setTimeout(function () { g.classList.remove('on'); }, 1200);
  }
  addEventListener('pointermove', glow, { passive: true });
  addEventListener('pointerdown', glow, { passive: true });

  /* 4) العداد القلاب: كل رقم يتغير بينقلب */
  [].forEach.call(document.querySelectorAll('.cd b'), function (b) {
    var last = b.textContent;
    new MutationObserver(function () {
      if (b.textContent === last) return;
      last = b.textContent;
      if (b.animate && !reduce) b.animate([{ transform: 'perspective(300px) rotateX(-55deg)', opacity: .55 }, { transform: 'perspective(300px) rotateX(0)', opacity: 1 }], { duration: 300, easing: 'ease-out' });
    }).observe(b, { childList: true, characterData: true, subtree: true });
  });

  /* 5) فواصل هندسية ترسم حالها بين الأقسام */
  var star = '<svg viewBox="0 0 300 40" aria-hidden="true">' +
    '<path pathLength="1" d="M0 20H112"/><path pathLength="1" d="M300 20H188"/>' +
    '<path pathLength="1" d="M138 8h24v24h-24z"/><path pathLength="1" d="M150 3l17 17-17 17-17-17z"/>' +
    '<path pathLength="1" d="M118 20l8-8 8 8-8 8zM166 20l8-8 8 8-8 8z"/></svg>';
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
  }, { threshold: .6 });
  ['secJourney', 'secVideos', 'secCmp', 'secHotels', 'price', 'secIncl', 'faq', 'book'].forEach(function (id) {
    var s = document.getElementById(id); if (!s) return;
    var d = document.createElement('div'); d.className = 'orn'; d.innerHTML = star;
    s.insertBefore(d, s.firstChild); io.observe(d);
  });
})();
