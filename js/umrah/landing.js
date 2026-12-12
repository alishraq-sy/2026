/* المقدمة السينمائية + زر الصوت العائم + خط الرحلة + بطاقة طلب الحجز */
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== المقدمة والصوت =====
     المتصفح بيمنع الصوت بدون لمسة: منجرّب التشغيل التلقائي، وإذا انمنع
     بيبقى زر "اضغط للتفاصيل"، وبعد ثواني بتنفتح الصفحة لحالها بدون صوت. */
  var w = $('welcome'), a = $('nasheed'), snd = $('snd'), fab = $('sndFab'), pl = $('player');
  var preview = /[?&]preview=1/.test(location.search), done = false, timer;
  function leave() {
    if (done) return; done = true; clearTimeout(timer);
    w.classList.add('out'); document.body.classList.remove('lock');
    setTimeout(function () { w.style.display = 'none'; }, 900);
    pl.classList.add('show'); fabState();
  }
  function start() { if (a.paused) snd.click(); }
  $('enter').onclick = function () { start(); leave(); };
  if (preview) leave();
  else {
    var t0 = Date.now();
    window.__intro = function () { // نص الزر ومدة الدخول التلقائي من لوحة التحكم
      var T = window.TRIP; if (done || !T) return;
      var i = T.cfg.intro, sec = +i.seconds || 10;
      $('enter').textContent = i.button || 'اضغط للتفاصيل';
      w.querySelector('.in-bar').style.animationDuration = sec + 's';
      clearTimeout(timer); timer = setTimeout(leave, Math.max(0, sec * 1000 - (Date.now() - t0)));
    };
    timer = setTimeout(leave, 10000);
    var p = a.play(); // بعض المتصفحات بتسمح (زائر متكرر أو تطبيق مثبت)
    if (p && p.then) p.then(function () { a.volume = 0.5; }).catch(function () {});
  }
  function fabState() {
    fab.classList.toggle('show', done && scrollY > innerHeight * 0.7);
    fab.classList.toggle('on', !a.paused);
    fab.setAttribute('aria-label', a.paused ? 'تشغيل النشيد' : 'إيقاف النشيد');
  }
  fab.onclick = function () { snd.click(); };
  a.addEventListener('play', fabState); a.addEventListener('pause', fabState);
  addEventListener('scroll', fabState, { passive: true });

  /* ===== خط الرحلة ===== عدّل المحطات من هون (الترتيب والنص) */
  var jr = $('jr'), fill = $('jrFill');
  window.__journey = function () {
    var T = window.TRIP; if (!T) return;
    var esc = function (s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    $('jrList').innerHTML = T.cfg.journey.map(function (s) {
      return '<li><i></i><b>' + esc(s.c) + '</b><p>' + esc([s.t, T.label(s.date)].filter(Boolean).join(' ')) + '</p></li>';
    }).join('');
    draw();
  };
  function draw() {
    var r = jr.getBoundingClientRect(), mid = innerHeight * 0.65;
    var k = Math.max(0, Math.min(1, (mid - r.top) / r.height));
    fill.style.transform = 'scaleY(' + k + ')';
    $('jrBus').style.top = (k * 100) + '%';
    [].forEach.call(jr.querySelectorAll('li'), function (li) {
      li.classList.toggle('on', li.getBoundingClientRect().top < mid);
    });
  }
  addEventListener('scroll', draw, { passive: true });
  window.__journey();

  /* ===== بطاقة طلب الحجز ===== */
  var box = $('bc'), cv = $('bcCanvas'), data;
  var logo = new Image(); logo.src = 'img/landing/logo.webp';
  function paint(d) {
    var x = cv.getContext('2d'), W = cv.width, H = cv.height, F = '"Reem Kufi", Cairo, sans-serif';
    x.direction = 'rtl';
    var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1c1d20'); g.addColorStop(1, '#09090a');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#d6ac52'; x.lineWidth = 4; x.strokeRect(30, 30, W - 60, H - 60);
    x.lineWidth = 1; x.strokeRect(46, 46, W - 92, H - 92);
    if (logo.complete && logo.naturalWidth) { var lh = 250, lw = lh * logo.naturalWidth / logo.naturalHeight; x.drawImage(logo, (W - lw) / 2, 80, lw, lh); }
    function text(s, px, py, size, color, align, max) { x.font = '700 ' + size + 'px ' + F; x.fillStyle = color || '#ececec'; x.textAlign = align || 'center'; x.fillText(s, px, py, max || W - 160); }
    text('بطاقة طلب حجز عمرة', W / 2, 410, 54, '#d6ac52');
    text(d.name, W / 2, 530, 76);
    function dash(y) { x.setLineDash([14, 12]); x.beginPath(); x.moveTo(80, y); x.lineTo(W - 80, y); x.stroke(); x.setLineDash([]); }
    dash(590);
    var cells = [['الانطلاق', d.date || 'يحدد لاحقاً'], ['عدد المعتمرين', String(d.n)], ['الغرفة', d.room], ['الإجمالي التقريبي', '$' + d.tot]];
    cells.forEach(function (c, i) {
      var px = i % 2 ? W * 0.27 : W * 0.73, py = 680 + Math.floor(i / 2) * 170;
      text(c[0], px, py, 34, '#8b8d93'); text(c[1], px, py + 70, 52, '#ececec', 'center', W / 2 - 100);
    });
    dash(970);
    text(((window.TRIP && TRIP.cfg.journey) || []).map(function (s) { return s.c; }).join('  ←  '), W / 2, 1060, 40);
    text('بانتظار تأكيد الحملة', W / 2, 1160, 44, '#d6ac52');
    text('هذه البطاقة ليست تأكيداً للحجز', W / 2, 1220, 30, '#8b8d93');
  }
  function file(cb) { try { cv.toBlob(function (b) { if (b) cb(new File([b], 'ishraq-booking.png', { type: 'image/png' })); }, 'image/png'); } catch (e) {} }
  var ready = null;
  window.showBookingCard = function (d) {
    data = d; ready = null;
    box.classList.add('show'); document.body.classList.add('lock');
    var go = function () { paint(d); file(function (f) { ready = f; }); };
    (document.fonts ? document.fonts.load('700 40px "Reem Kufi"', 'حجز').then(go, go) : go());
  };
  function close() { box.classList.remove('show'); document.body.classList.remove('lock'); }
  $('bcClose').onclick = close;
  $('bcWa').onclick = function () { window.open(data.url, '_blank', 'noopener'); };
  $('bcShare').onclick = function () {
    if (!ready) return;
    if (navigator.canShare && navigator.canShare({ files: [ready] })) { navigator.share({ files: [ready] }).catch(function () {}); return; }
    var l = document.createElement('a'); l.href = URL.createObjectURL(ready); l.download = ready.name; l.click();
  };
})();
