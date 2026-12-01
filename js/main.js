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
    if (lenis) lenis.scrollTo(el, { offset: -10 });
    else el.scrollIntoView({ behavior: 'smooth' });
  }

  /* intro loader: first visit only, like the reference */
  var loader = document.getElementById('loader');
  var first = !sessionStorage.getItem('cne-visit');
  sessionStorage.setItem('cne-visit', '1');
  function showAll(){
    document.querySelectorAll('.reveal').forEach(function(el){ el.style.opacity=1; el.style.transform='none'; });
    document.querySelectorAll('.shutter').forEach(function(el){ el.classList.add('on'); });
  }
  if (reduced || !first || !window.gsap) {
    if (loader) loader.remove();
    showAll();
  } else {
    document.body.style.overflow = 'hidden';
    gsap.to(loader, { yPercent: -100, duration: 1, delay: .9, ease: 'expo.out',
      onComplete: function(){ loader.remove(); document.body.style.overflow=''; } });
  }

  /* hero type fit: one size for all lines, longest line ("CAR." row) fills the width */
  function fitHero(){
    var t = document.getElementById('heroType');
    if (!t) return;
    var lines = t.querySelectorAll('.hl');
    var max = innerWidth > 720 ? Math.min(250, innerHeight * .168) : 120;
    var size = max;
    t.style.fontSize = size + 'px';
    var widest = 0;
    lines.forEach(function(l){ widest = Math.max(widest, l.scrollWidth); });
    while (size > 34 && widest > t.clientWidth + 2) {
      size -= 4; t.style.fontSize = size + 'px';
      widest = 0;
      lines.forEach(function(l){ widest = Math.max(widest, l.scrollWidth); });
    }
  }
  fitHero(); addEventListener('resize', fitHero);

  /* HUD states: logo after hero, dark-on-light over the cases section */
  var cases = document.querySelector('.cases');
  function hudState(){
    document.body.classList.toggle('scrolled', scrollY > innerHeight * .75);
    if (cases) {
      var r = cases.getBoundingClientRect();
      document.body.classList.toggle('on-light', r.top < 70 && r.bottom > 70);
    }
  }
  addEventListener('scroll', hudState, { passive: true }); hudState();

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
    /* floating hero card: gentle float + scroll drift, like the reference showcase */
    gsap.to('#heroCard', { y: -14, rotation: -3.2, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to('#heroCard', { yPercent: 26, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    /* wall drift */
    gsap.utils.toArray('.wall_stack figure').forEach(function(el, i){
      gsap.fromTo(el, { y: 22 }, { y: -12, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  } else { showAll(); }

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
        var el = document.querySelector(id);
        if (el) { e.preventDefault(); setMenu(false); scrollToEl(el); }
      }
    });
  });

  /* quick tour: 20-second auto-scroll through the page, stoppable */
  var pill = document.getElementById('tourPill'), tourTween = null;
  function stopTour(){
    if (tourTween) { tourTween.kill(); tourTween = null; }
    pill.hidden = true;
  }
  function startTour(){
    if (!window.gsap) return;
    var max = document.documentElement.scrollHeight - innerHeight;
    var from = scrollY, dur = 20 * (1 - from / max);
    if (dur < 2) { from = 0; dur = 20; if (lenis) lenis.scrollTo(0, { immediate: true }); else scrollTo(0, 0); }
    pill.hidden = false;
    var proxy = { y: from };
    tourTween = gsap.to(proxy, { y: max, duration: dur, ease: 'none',
      onUpdate: function(){ if (lenis) lenis.scrollTo(proxy.y, { immediate: true }); else scrollTo(0, proxy.y); },
      onComplete: stopTour });
  }
  document.getElementById('tourStart').addEventListener('click', startTour);
  pill.addEventListener('click', stopTour);
  addEventListener('wheel', function(){ if (tourTween) stopTour(); }, { passive: true });
  addEventListener('touchstart', function(){ if (tourTween) stopTour(); }, { passive: true });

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
})();
