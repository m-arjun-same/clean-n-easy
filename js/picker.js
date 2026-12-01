/* Picker section — Mazda configurator reference: flat car renders,
   trim cards swap the car image, its name and its stats. No 3D. */
(function () {
  var CARS = [
    { name: 'MCLAREN SENNA', img: 'assets/img/card-senna.png', alt: 'McLaren Senna — front three-quarter',
      stats: [['Ceramic', 'coating program'], ['Deep gloss', 'mirror finish'], ['By hand', 'no tunnel wash']] },
    { name: 'LAMBORGHINI GALLARDO', img: 'assets/img/card-gallardo.png', alt: 'Lamborghini Gallardo — front three-quarter',
      stats: [['Full detail', 'inside & out'], ['Gloss+', 'paint enhanced'], ['By hand', 'no tunnel wash']] },
    { name: 'NISSAN GT-R R35', img: 'assets/img/card-gtr.png', alt: 'Nissan GT-R R35 — front three-quarter',
      stats: [['Hand wash', 'panel by panel'], ['Tire shine', 'wheels included'], ['By hand', 'no tunnel wash']] }
  ];
  var nameEl = document.getElementById('pickName');
  var imgEl = document.getElementById('pickImg');
  var statsEl = document.getElementById('pickStats');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.pick_card'));
  var menuBtn = document.getElementById('pickerMenu');
  if (menuBtn) menuBtn.addEventListener('click', function () { var b = document.getElementById('burger'); if (b) b.click(); });

  function paintStats(i, animate) {
    statsEl.innerHTML = CARS[i].stats.map(function (s) {
      return '<div class="pstat"><b>' + s[0] + '</b><span>' + s[1] + '</span></div>';
    }).join('');
    if (animate && window.gsap) gsap.fromTo('#pickStats .pstat',
      { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .08, ease: 'power3.out', overwrite: true });
  }
  paintStats(0, false);

  cards.forEach(function (c) {
    c.addEventListener('click', function () {
      if (c.classList.contains('on')) return;
      cards.forEach(function (x) { x.classList.toggle('on', x === c); });
      var i = +c.dataset.car, car = CARS[i];
      nameEl.textContent = car.name;
      if (window.gsap) {
        gsap.fromTo(nameEl, { x: -26, opacity: 0 }, { x: 0, opacity: 1, duration: .6, ease: 'expo.out', overwrite: true });
        gsap.to(imgEl, { x: -34, opacity: 0, duration: .22, ease: 'power2.in', overwrite: true, onComplete: function () {
          imgEl.src = car.img; imgEl.alt = car.alt;
          gsap.fromTo(imgEl, { x: 44, opacity: 0 }, { x: 0, opacity: 1, duration: .55, ease: 'expo.out' });
        }});
      } else { imgEl.src = car.img; imgEl.alt = car.alt; }
      paintStats(i, true);
    });
  });

  /* Service type toggle: Wash shows the flyer prices; Detail quotes on WhatsApp */
  var priceEl = document.getElementById('pickPrice');
  var modeLabel = document.getElementById('pickModeLabel');
  document.querySelectorAll('.picker_toggle button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.picker_toggle button').forEach(function (x) { x.classList.toggle('on', x === b); });
      if (b.dataset.mode === 'detail') {
        priceEl.textContent = 'Quoted on WhatsApp';
        modeLabel.textContent = 'Full detail — inside & out';
      } else {
        priceEl.textContent = 'Cars $35 · Trucks $50';
        modeLabel.textContent = 'Pay at the shop';
      }
      if (window.gsap) gsap.fromTo(priceEl, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'power2.out', overwrite: true });
    });
  });
})();
