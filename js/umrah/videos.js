/* قسم الفيديوهات: روابط يوتيوب (أو درايف) من لوحة التحكم، بتنعرض بالطول متل الريلز */
(function () {
  var sec = document.getElementById('secVideos'), vm = document.getElementById('vm'), box = document.getElementById('vmBox');
  function parse(u) {
    u = String(u || '').trim();
    var y = u.match(/(?:youtu\.be\/|youtube\.com\/(?:shorts\/|watch\?(?:[^#]*&)?v=|embed\/|live\/))([\w-]{11})/);
    if (y) return { src: 'https://www.youtube-nocookie.com/embed/' + y[1] + '?autoplay=1&playsinline=1&rel=0', img: 'https://i.ytimg.com/vi/' + y[1] + '/hqdefault.jpg' };
    var d = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]{20,})/);
    if (d) return { src: 'https://drive.google.com/file/d/' + d[1] + '/preview', img: 'https://drive.google.com/thumbnail?id=' + d[1] + '&sz=w700' };
    return null;
  }
  window.__videos = function () {
    var v = (window.TRIP && TRIP.cfg.videos) || {}, any = false;
    [].forEach.call(sec.querySelectorAll('.vc'), function (c) {
      var p = parse(v[c.dataset.v]);
      c.hidden = !p; if (!p) return; any = true;
      c.style.backgroundImage = 'url("' + p.img + '")';
      c.onclick = function () { open(p.src); };
    });
    sec.hidden = !any;
  };
  function open(src) {
    var a = document.getElementById('nasheed'); if (a) a.pause();
    var f = document.createElement('iframe');
    f.src = src; f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin'; f.title = 'فيديو الرحلة';
    box.innerHTML = ''; box.appendChild(f);
    vm.classList.add('show'); document.body.classList.add('lock');
  }
  function close() { box.innerHTML = ''; vm.classList.remove('show'); document.body.classList.remove('lock'); }
  document.getElementById('vmClose').onclick = close;
  vm.onclick = function (e) { if (e.target === vm) close(); };
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && vm.classList.contains('show')) close(); });
  window.__videos();
})();
