/* Picker section (Mazda-style): 3D car on the left, trim cards on the
   right swap the car, its name and its stats. Same local three.js as
   the hero; renders only while the section is on screen. */
const CARS = [
  { name: 'MCLAREN SENNA',        model: 'assets/models/mclaren-senna.glb',
    stats: [['Ceramic', 'coating program'], ['Deep gloss', 'mirror finish'], ['By hand', 'no tunnel wash']] },
  { name: 'LAMBORGHINI GALLARDO', model: 'assets/models/lamborghini-gallardo-lp560.glb',
    stats: [['Full detail', 'inside & out'], ['Gloss+', 'paint enhanced'], ['By hand', 'no tunnel wash']] },
  { name: 'NISSAN GT-R R35',      model: 'assets/models/nissan-skyline-gtr-r35.glb',
    stats: [['Hand wash', 'panel by panel'], ['Tire shine', 'wheels included'], ['By hand', 'no tunnel wash']] }
];

const nameEl = document.getElementById('pickName');
const statsEl = document.getElementById('pickStats');
const cards = [...document.querySelectorAll('.pick_card')];
const menuBtn = document.getElementById('pickerMenu');
if (menuBtn) menuBtn.addEventListener('click', () => { const b = document.getElementById('burger'); if (b) b.click(); });

function paintStats(i, animate) {
  statsEl.innerHTML = CARS[i].stats.map(([v, l]) =>
    `<div class="pstat"><b>${v}</b><span>${l}</span></div>`).join('');
  if (animate && window.gsap) gsap.fromTo('#pickStats .pstat',
    { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .08, ease: 'power3.out' });
}
paintStats(0, false);

let pick = null;
cards.forEach(c => c.addEventListener('click', () => {
  const i = +c.dataset.car;
  if (c.classList.contains('on')) return;
  cards.forEach(x => x.classList.toggle('on', x === c));
  nameEl.textContent = CARS[i].name;
  if (window.gsap) gsap.fromTo(nameEl, { x: -26, opacity: 0 }, { x: 0, opacity: 1, duration: .6, ease: 'expo.out' });
  paintStats(i, true);
  if (pick) pick(i);
}));

async function init() {
  const THREE = await import('three');
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const { MeshoptDecoder } = await import('three/addons/libs/meshopt_decoder.module.js');

  const stage = document.getElementById('pickStage');
  const canvas = document.getElementById('pickCanvas');
  const loading = document.getElementById('pickLoading');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.add(new THREE.AmbientLight(0xffffff, .5));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(4, 6, 3); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 1.1); rim.position.set(-5, 3, -4); scene.add(rim);

  const camera = new THREE.PerspectiveCamera(33, 1, .1, 100);
  camera.position.set(5.0, 1.5, 4.6);
  camera.lookAt(0, .42, 0);

  const group = new THREE.Group();
  group.rotation.y = .25;
  scene.add(group);

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener('resize', resize);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const cache = {};
  async function load(i) {
    if (cache[i]) return cache[i];
    const gltf = await loader.loadAsync(CARS[i].model);
    const obj = gltf.scene;
    const box = new THREE.Box3().setFromObject(obj);
    const size = box.getSize(new THREE.Vector3());
    const scale = 5.7 / Math.max(size.x, size.z);
    obj.scale.setScalar(scale);
    const c = box.getCenter(new THREE.Vector3());
    obj.position.set(-c.x * scale, -box.min.y * scale, -c.z * scale);
    cache[i] = obj;
    return obj;
  }

  let current = null, targetRot = .25, dragging = false, lastX = 0, vel = 0;
  pick = async i => {
    try {
      const obj = await load(i);
      if (current) group.remove(current);
      current = obj; group.add(obj);
      loading.style.display = 'none';
      targetRot = .25;
      if (window.gsap) gsap.fromTo(group.rotation, { y: targetRot - .9 }, { y: targetRot, duration: 1, ease: 'expo.out' });
      else group.rotation.y = targetRot;
    } catch (e) { /* keep previous car on screen */ }
  };
  pick(0);
  CARS.forEach((_, i) => { if (i) setTimeout(() => load(i).catch(() => {}), 3000 + i * 1500); });

  canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; targetRot += dx * .008; vel = dx * .008; });
  const stop = () => { dragging = false; };
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);

  let visible = false;
  new IntersectionObserver(en => { visible = en[0].isIntersecting; }, { threshold: .05 }).observe(stage);
  (function tick() {
    requestAnimationFrame(tick);
    if (!visible) return;
    if (!dragging && Math.abs(vel) > .0004) { targetRot += vel; vel *= .94; }
    group.rotation.y += (targetRot - group.rotation.y) * .12;
    renderer.render(scene, camera);
  })();
}

init().catch(() => { const l = document.getElementById('pickLoading'); if (l) l.textContent = ''; });
