document.documentElement.classList.add('js');
(function(){
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Lenis smooth scroll on the GSAP ticker */
  var lenis = null;
  if (!reduced && window.Lenis && window.gsap) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', function(){ if (window.ScrollTrigger) ScrollTrigger.update(); });
    gsap.ticker.add(function(t){ lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  function scrollToEl(el){
    if (lenis) lenis.scrollTo(el, { offset: -70 });
    else el.scrollIntoView({ behavior: 'smooth' });
  }

  /* intro loader: first visit only, like the reference */
  var loader = document.getElementById('loader');
  var first = !sessionStorage.getItem('cne-visit');
  sessionStorage.setItem('cne-visit', '1');
  if (reduced || !first || !window.gsap) {
    if (loader) loader.remove();
    document.querySelectorAll('.reveal').forEach(function(el){ el.style.opacity=1; el.style.transform='none'; });
    document.querySelectorAll('.shutter').forEach(function(el){ el.classList.add('on'); });
  } else {
    document.body.style.overflow = 'hidden';
    gsap.to(loader, { yPercent: -100, duration: 1, delay: .9, ease: 'expo.out',
      onComplete: function(){ loader.remove(); document.body.style.overflow=''; } });
  }

  /* hero type fit: shrink until it fits its line box, like the reference */
  function fitHero(){
    var t = document.getElementById('heroType');
    if (!t) return;
    var max = innerWidth > 720 ? 165 : 76;
    var size = max;
    t.style.fontSize = size + 'px';
    while (size > 30 && t.scrollWidth > t.clientWidth + 2) { size -= 4; t.style.fontSize = size + 'px'; }
  }
  fitHero(); addEventListener('resize', fitHero);

  /* reveals + shutters */
  if (window.gsap && window.ScrollTrigger && !reduced) {
    gsap.utils.toArray('.reveal').forEach(function(el){
      gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    gsap.utils.toArray('.shutter').forEach(function(el){
      ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true,
        onEnter: function(){ el.classList.add('on'); } });
    });
    /* hero image parallax */
    gsap.to('.hero_media img', { yPercent: 10, ease: 'none',
      scrollTrigger: { trigger: '.hero_media', start: 'top bottom', end: 'bottom top', scrub: true } });
    /* wall drift */
    gsap.utils.toArray('.wall_grid figure').forEach(function(el, i){
      gsap.fromTo(el, { y: i % 2 ? 18 : -6 }, { y: i % 2 ? -10 : 8, ease: 'none',
        scrollTrigger: { trigger: '.wall_grid', start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  } else {
    document.querySelectorAll('.reveal').forEach(function(el){ el.style.opacity=1; el.style.transform='none'; });
    document.querySelectorAll('.shutter').forEach(function(el){ el.classList.add('on'); });
  }

  /* full-screen menu */
  var menu = document.getElementById('menu'), burger = document.getElementById('burger');
  function setMenu(open){
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', String(!open));
    burger.setAttribute('aria-expanded', String(open));
    if (lenis) open ? lenis.stop() : lenis.start();
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function(){ setMenu(true); });
  document.getElementById('menuClose').addEventListener('click', function(){ setMenu(false); });

  /* in-page anchors through Lenis */
  document.querySelectorAll('[data-scroll]').forEach(function(a){
    a.addEventListener('click', function(e){
      var id = a.getAttribute('href');
      if (id && id.charAt(0) === '#') {
        var el = document.querySelector(id === '#top' ? 'main' : id);
        if (el) { e.preventDefault(); setMenu(false); scrollToEl(el); }
      }
    });
  });

  /* booking dialog -> WhatsApp */
  var dlg = document.getElementById('bookDialog');
  document.querySelectorAll('[data-book]').forEach(function(a){
    a.addEventListener('click', function(e){
      e.preventDefault();
      if (dlg.showModal) { dlg.showModal(); if (lenis) lenis.stop(); }
      else location.href = 'https://wa.me/17133024558';
    });
  });
  function closeDlg(){ dlg.close(); if (lenis) lenis.start(); }
  document.getElementById('bookClose').addEventListener('click', closeDlg);
  dlg.addEventListener('click', function(e){ if (e.target === dlg) closeDlg(); });
  document.getElementById('bookForm').addEventListener('submit', function(e){
    e.preventDefault();
    var f = new FormData(e.target);
    var msg = 'Hi Clean n Easy — I would like to book a detail.\nName: ' + f.get('name') +
              '\nCar: ' + f.get('car') + '\nService: ' + f.get('service');
    open('https://wa.me/17133024558?text=' + encodeURIComponent(msg), '_blank');
    closeDlg();
  });

  /* reel drag-to-scroll */
  var track = document.getElementById('reelTrack'), down = false, sx = 0, sl = 0;
  track.addEventListener('pointerdown', function(e){ down = true; sx = e.clientX; sl = track.scrollLeft; });
  addEventListener('pointermove', function(e){ if (down) track.scrollLeft = sl - (e.clientX - sx); });
  addEventListener('pointerup', function(){ down = false; });
})();
