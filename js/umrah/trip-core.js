/* إعدادات صفحة umrah.html: القيم الافتراضية + رسم الأقسام + جلب الإعدادات من لوحة umrah-dash.html
   - إذا تعذّر الاتصال تبقى الصفحة كما هي (القيم الافتراضية = المكتوب أصلًا في الصفحة).
   - كاش محلي لآخر نسخة، فتظهر فورًا ثم تتحدث من السيرفر. */
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbxBSrv8Rwlre9Vy3LQguKKwsOfpFSKYPpKd5HYlyoSJwijtF6cyGFm2nGnbva7bcceKLg/exec';
  var LS = 'ix_trip_cfg_v1';
  var H0 = { city: '', name: '', nights: 0, chips: [], distBig: '', distSmall: '', barPct: 50, walk: '', photos: [] };
  var DEFAULTS = {
    contact: { wa: '', tel: '' },
    trip: { tag: '', depart: '', deadline: '', nights: 0, approval: '', from: '', to: '' },
    reg: { mode: 'open', closedMsg: 'التسجيل مغلق حاليًا.' },
    sup: { pre: 'باشراف المنشد', first: 'إبراهيم', last: 'الأمعري', text: 'رحلة إيمانية بصحبة صوت تعرفه، وبصحبة كادر ديني وإداري متكامل يرافقك من دمشق إلى مكة والمدينة.', photo: '' },
    hotels: { mk: Object.assign({}, H0, { city: 'مكة المكرمة' }), md: Object.assign({}, H0, { city: 'المدينة المنورة' }) },
    journey: [
      { c: 'دمشق', t: 'الانطلاق بتاريخ', date: '2026-12-19' }, { c: 'مكة المكرمة', t: 'الوصول بتاريخ', date: '2026-12-20' },
      { c: 'المدينة المنورة', t: 'الوصول بتاريخ', date: '2026-12-28' }, { c: 'دمشق', t: 'العودة إن شاء الله', date: '' }
    ],
    intro: { button: 'اضغط للتفاصيل', seconds: 10 },
    videos: { tour: '', reviews: '' },
    prices: [],
    includes: [
      { t: 'النقل البري دمشق ⇄ مكة', d: 'ذهاباً وإياباً' }, { t: 'الفيزا', d: 'تأمينها بالكامل' }, { t: 'إقامة فندقية مميزة', d: 'في مكة والمدينة' },
      { t: 'أهم المزارات الدينية', d: 'في مكة والمدينة' }, { t: 'باقة هدايا مميزة', d: 'لكل معتمر' }, { t: 'كادر ديني وإداري', d: 'مرافقة طوال الرحلة' }, { t: 'حجز طيران', d: 'متوفر لمن يرغب' }
    ],
    faq: [
      { q: 'كيف يتم الدفع؟', a: 'تفاصيل الدفع وآلية تثبيت الحجز بنأكدها معك مباشرة عبر واتساب عند التسجيل.' },
      { q: 'ما هي الأوراق المطلوبة؟', a: 'جواز سفر ساري المفعول. الفيزا بتأمّن بالكامل من طرفنا، وبنزوّدك بقائمة الأوراق الكاملة عند الحجز.' },
      { q: 'ما هي شروط الإلغاء؟', a: 'شروط الإلغاء والاسترداد بتوضّح لك بشكل مكتوب قبل تثبيت الحجز. تواصل معنا وبنشرحها لك بالتفصيل.' },
      { q: 'هل الطيران مشمول بالسعر؟', a: 'السعر بيشمل النقل البري دمشق ⇄ مكة ذهاباً وإياباً. وحجز الطيران متوفر لمن يرغب بدلاً منه، تواصل معنا لمعرفة التفاصيل.' },
      { q: 'ما آخر موعد للتسجيل؟', a: 'آخر موعد للتسجيل مكتوب بقسم الحجز. المقاعد محدودة، فيفضّل الحجز بكير.' }
    ]
  };
  var MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
  var $ = function (i) { return document.getElementById(i); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  function merge(base, over) { // الأعمدة غير الموجودة في over تبقى من الافتراضي؛ والمصفوفات تُستبدل كاملة
    if (over === undefined || over === null) return clone(base);
    if (Array.isArray(base) && base.length && Array.isArray(over) && !over.length) return clone(base); // القوائم الافتراضية ما بتنحذف كلها
    if (Array.isArray(base) || typeof base !== 'object') return typeof over === typeof base || Array.isArray(base) === Array.isArray(over) ? clone(over) : clone(base);
    var o = {}; Object.keys(base).forEach(function (k) { o[k] = merge(base[k], over[k]); }); return o;
  }
  function parts(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(iso || ''); return m ? { y: +m[1], mo: +m[2], d: +m[3] } : null; }
  function label(iso) { var p = parts(iso); return p ? p.d + ' ' + MONTHS[p.mo - 1] : ''; }
  function slash(iso) { var p = parts(iso); return p ? ('0' + p.d).slice(-2) + '/' + ('0' + p.mo).slice(-2) : ''; }
  function nights(n) { n = +n || 0; return n === 1 ? 'ليلة واحدة' : n === 2 ? 'ليلتين' : n >= 3 && n <= 10 ? n + ' ليالي' : n + ' ليلة'; }
  function stamp(iso) { var t = new Date(iso).getTime(); return isFinite(t) ? t : 0; }

  var T = { defaults: DEFAULTS, cfg: clone(DEFAULTS), dep: stamp(DEFAULTS.trip.depart), dl: stamp(DEFAULTS.trip.deadline), live: false, label: label, slash: slash, nights: nights, merge: merge, API: API };
  T.imgs = function () { return { mk: T.cfg.hotels.mk.photos || [], md: T.cfg.hotels.md.photos || [] }; };
  T.dep = stamp(DEFAULTS.trip.depart); T.dl = stamp(DEFAULTS.trip.deadline);

  /* ===== القوالب ===== */
  function hotelCard(k, h) {
    var meta = [h.city, h.nights ? nights(h.nights) : ''].filter(Boolean).join(' · ');
    return '<div class="h rv">' + (h.photos && h.photos.length ? '<div class="gal" data-k="' + k + '"></div>' : '') + '<div class="hb">' + (meta ? '<div class="c">' + esc(meta) + '</div>' : '') + '<h3>' + esc(h.name) + '</h3>' +
      ((h.chips || []).length ? '<div class="chips">' + h.chips.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>' : '') + '</div></div>';
  }
  function cmpRow(h) {
    var num = /^[\d.,]+$/.test(String(h.distBig).trim());
    var n = !h.distBig ? '' : num ? '<div class="n">' + esc(h.distBig) + '<small>' + esc(h.distSmall) + '</small></div>'
      : '<div class="n" style="font-size:clamp(2.6rem,11vw,4.2rem)">' + esc(h.distBig) + '<small style="display:block;margin:6px 0 0">' + esc(h.distSmall) + '</small></div>';
    var md = /المدينة/.test(h.city);
    return '<div class="row near rv">' + '<p>' + esc([h.city, h.name].filter(Boolean).join(' · ')) + '</p>' + n +
      '<div class="way"><span class="a">الفندق</span><svg viewBox="0 0 24 24"><path d="M4 21V8l8-5 8 5v13h-6v-6h-4v6z"/></svg><div class="path"></div><div class="go"></div><div class="dot"></div><span class="z">' + (md ? 'المسجد النبوي' : 'الحرم المكي') + '</span>' + (md ? '<svg viewBox="0 0 24 24"><path d="M12 3c4 2.500 6 5 6 8H6c0-3 2-5.500 6-8zM5 13h14v8h-5v-4h-4v4H5z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M3 7l9-4 9 4v3H3zM3 12h18v6l-9 4-9-4z"/></svg>') + '</div><p>' + esc(h.walk) + '</p></div>';
  }
  function ticket(p, c) {
    var route = [c.trip.from, c.trip.to].filter(Boolean).join(' → '), d = slash(c.trip.depart);
    return '<div class="t' + (p.feat ? ' f' : '') + ' rv">' + (route || d ? '<div class="tp"><span>' + esc(route) + '</span><span>' + esc(d) + '</span></div>' : '') + '<h3>' + esc(p.name) + '</h3><div class="pr">$<span data-n="' + (+p.price || 0) + '">0</span></div><small>للشخص' + (c.trip.nights ? ' · ' + esc(nights(c.trip.nights)) : '') + '</small></div>';
  }
  function incl(it, i) { return '<div class="li rv"><span class="d">' + ('0' + (i + 1)).slice(-2) + '</span><div><b>' + esc(it.t) + '</b>' + (it.d ? '<p>' + esc(it.d) + '</p>' : '') + '</div></div>'; }
  function faqItem(f, i) { return '<div class="fq-i"><button class="fq-q" type="button" aria-expanded="false"><span class="no">' + ('0' + (i + 1)).slice(-2) + '</span><span class="tx">' + esc(f.q) + '</span><span class="pl"></span></button><div class="fq-a"><div><p>' + esc(f.a) + '</p></div></div></div>'; }
  function roomBtn(p) { return '<button type="button" data-v="' + (+p.price || 0) + '" data-r="' + esc(p.name) + '">' + esc(p.name) + '<small>$' + (+p.price || 0) + '</small></button>'; }

  function set(id, html) { var e = $(id); if (e) e.innerHTML = html; }
  function setT(id, txt) { var e = $(id); if (e) e.textContent = txt; }
  function vis(id, on) { var e = $(id); if (e) e.style.display = on ? '' : 'none'; }
  function reveal(id) { var e = $(id); if (e && window.__rv) window.__rv(e); }
  function isClosed(c) { return c.reg.mode === 'closed' || (c.reg.mode === 'auto' && T.dl && Date.now() > T.dl); }

  T.apply = function (cfg) {
    var c = T.cfg = merge(DEFAULTS, cfg), lab = label(c.trip.depart), dlab = label(c.trip.deadline), p = parts(c.trip.depart);
    T.live = true; T.dep = stamp(c.trip.depart); T.dl = stamp(c.trip.deadline);
    var wa = c.contact.wa, tel = c.contact.tel, hs = [c.hotels.mk, c.hotels.md].filter(function (h) { return h.name; });
    // التواصل
    ['ctaWa', 'btnWa', 'flWa'].forEach(function (id) { var a = $(id); if (a) { a.href = 'https://wa.me/' + wa; vis(id, !!wa); } });
    var fa = document.querySelector('#fqMore a'); if (fa) fa.href = 'https://wa.me/' + wa; vis('fqMore', !!wa);
    var bt = $('btnTel'); if (bt) { bt.href = 'tel:' + tel; vis('btnTel', !!tel); }
    var nt = $('numTel'); if (nt) { nt.href = 'tel:' + tel; nt.textContent = ' ' + tel + ' '; vis('numTel', !!tel); }
    // الرحلة
    setT('tSub', c.trip.tag); setT('tSub2', c.trip.tag); vis('tSub', !!c.trip.tag);
    vis('tBig', !!p); vis('tCd', !!T.dep);
    if (p) { setT('tDay', p.d); set('tMon', esc(lab.replace(/^\d+\s*/, '')) + '<br />موعد الانطلاق'); }
    set('tWel', 'رحلة إيمانية إلى مكة والمدينة' + (p ? '<br />ننتظرك في ' + esc(lab) : ''));
    set('mq', Array(8).join('عمرة<i>✦</i>مكة المكرمة<i>✦</i>المدينة المنورة<i>✦</i>' + (p ? esc(lab) + '<i>✦</i>' : '')));
    setT('dlA', c.trip.deadline ? 'آخر موعد للتسجيل: ' + dlab : ''); setT('dlB', c.trip.approval ? 'رقم الموافقة: ' + c.trip.approval : '');
    vis('dlA', !!c.trip.deadline); vis('dlB', !!c.trip.approval); vis('dlBox', !!(c.trip.deadline || c.trip.approval));
    // المشرف (الاسم والنص والصورة من اللوحة، والصورة الفارغة = الصورة الأصلية بالموقع)
    var sn = [c.sup.first, c.sup.last].filter(Boolean).join(' ');
    setT('supPre', c.sup.pre); set('supName', esc(c.sup.first) + (c.sup.last ? ' <span class="">' + esc(c.sup.last) + '</span>' : '')); setT('supText', c.sup.text);
    var im = $('supImg'); if (im) { if (!im.dataset.orig) im.dataset.orig = im.getAttribute('src') || ''; var ph = c.sup.photo || im.dataset.orig; if (ph) { im.src = ph; im.style.display = ''; } else { im.removeAttribute('src'); im.style.display = 'none'; } }
    vis('supBox', !!(sn || c.sup.text || c.sup.photo || (im && im.dataset.orig)));
    // الأقسام
    var rowsH = hs.filter(function (h) { return h.distBig || h.walk; });
    set('cfgCmp', rowsH.map(cmpRow).join('')); vis('secCmp', rowsH.length > 0); reveal('cfgCmp');
    set('cfgNights', c.trip.nights ? esc(nights(c.trip.nights)) + '<br /><span class="ol">بين الحرمين</span>' : ''); vis('cfgNights', !!c.trip.nights);
    set('cfgHotels', [['mk', c.hotels.mk], ['md', c.hotels.md]].filter(function (x) { return x[1].name; }).map(function (x) { return hotelCard(x[0], x[1]); }).join('')); vis('secHotels', hs.length > 0); reveal('cfgHotels');
    set('cfgPrices', c.prices.map(function (x) { return ticket(x, c); }).join('')); vis('price', c.prices.length > 0); vis('ctaPrice', c.prices.length > 0); reveal('cfgPrices');
    set('cfgIncl', c.includes.map(incl).join('')); vis('secIncl', c.includes.length > 0); reveal('cfgIncl');
    set('cfgFaq', c.faq.map(faqItem).join('')); vis('faq', c.faq.length > 0); if (window.__bindFaq) window.__bindFaq();
    set('qbRooms', c.prices.map(roomBtn).join('')); if (window.__bookInit) window.__bookInit();
    if (window.__buildGal) window.__buildGal();
    // الحجز والتسجيل
    var closed = isClosed(c), canBook = !!wa && c.prices.length > 0;
    vis('qb', !closed && canBook);
    vis('cd2', !closed && !!T.dl); vis('cd2Lbl', !closed && !!T.dl);
    var cl = $('qbClosed'); if (cl) { vis('qbClosed', closed); setT('qbClosedMsg', c.reg.closedMsg); }
    var bk = !!(wa || tel || c.trip.deadline || c.trip.approval || closed || canBook);
    vis('book', bk); vis('navBook', bk);
    if (window.__tick) window.__tick();
    if (window.__journey) window.__journey();
    if (window.__videos) window.__videos();
    if (window.__intro) window.__intro();
  };

  var MKT = window.TRIP_MODE === 'mkt';  // صفحة المسوّق: نفس المحتوى لكن أرقام التواصل من المسوّق
  var LSK = MKT ? 'ix_mkt_cfg_v1' : LS;
  function load() { try { return JSON.parse(localStorage.getItem(LSK)); } catch (e) { return null; } }
  function save(o) { try { localStorage.setItem(LSK, JSON.stringify(o)); } catch (e) {} }
  function applyAll(cfg, mk) {
    cfg = merge(DEFAULTS, cfg || {});
    if (MKT) {
      cfg.contact = { wa: (mk && mk.wa) || '', tel: (mk && mk.tel) || '' };
      if (mk && mk.journey && mk.journey.length) cfg.journey = mk.journey;
      if (mk && mk.intro) cfg.intro = merge(cfg.intro, mk.intro);
    }
    T.apply(cfg);
  }
  T.applyAll = applyAll;

  T.start = function () {
    var q = new URLSearchParams(location.search), preview = q.get('preview') === '1';
    if (preview) { // المعاينة المباشرة داخل لوحة التحكم (نفس النطاق فقط)
      addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.tripCfg) { document.getElementById('welcome').style.display = 'none'; document.body.classList.remove('lock'); applyAll(e.data.tripCfg, e.data.mk); } });
      try { parent.postMessage({ tripReady: 1 }, location.origin); } catch (e) {}
      return;
    }
    var cached = load();
    applyAll(cached && cached.cfg ? cached.cfg : {}, cached && cached.mk);
    try {
      fetch(API, { method: 'POST', body: JSON.stringify({ action: MKT ? 'mkt_get' : 'trip_get' }) }).then(function (r) { return r.json(); }).then(function (r) {
        if (!r || !r.ok) return;
        if (cached && cached.v === r.v) return; // لا تغيير
        save({ v: r.v, cfg: r.cfg, mk: r.mk }); applyAll(r.cfg || {}, r.mk);
      }).catch(function () {});
    } catch (e) {}
  };
  window.TRIP = T;
})();
