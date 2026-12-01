/* Showcase hero: 3D car in the middle, background colour follows the car.
   Cars: the shop's downloaded GLB assets, web-compressed. Colours: the
   teal / crimson / cocoa combination Buddy picked, + the shop's gold. */
const CARS = [
  { name: 'FERRARI F40',            tag: 'PAINT CORRECTION — MIRROR FINISH',   color: '#D71927', model: 'assets/models/ferrari-f40.glb',            img: 'assets/img/lambo.jpg' },
  { name: 'MCLAREN SENNA',          tag: 'CERAMIC COATING — DEEP GLOSS',       color: '#1686A8', model: 'assets/models/mclaren-senna.glb',          img: 'assets/img/bmw2.jpg' },
  { name: 'LAMBORGHINI GALLARDO',   tag: 'FULL DETAIL — INSIDE & OUT',         color: '#8B5A3C', model: 'assets/models/lamborghini-gallardo-lp560.glb', img: 'assets/img/hero.jpg' },
  { name: 'NISSAN GT-R R35',        tag: 'HAND WASH & DETAIL — BY HAND',       color: '#E3A008', model: 'assets/models/nissan-skyline-gtr-r35.glb', img: 'assets/img/wash.jpg' }
];

const section = document.getElementById('showcase');
const canvas = document.getElementById('carCanvas');
const fallback = document.getElementById('carFallback');
const loading = document.getElementById('carLoading');
const nameEl = document.getElementById('carName');
const tagEl = document.getElementById('carTag');
const dotsWrap = document.getElementById('carDots');
let idx = 0, switchTo = null;

CARS.forEach((c, i) => {
  const b = document.createElement('button');
  b.setAttribute('role', 'tab');
  b.setAttribute('aria-label', c.name);
  if (i === 0) b.classList.add('on');
  b.addEventListener('click', () => go(i));
  dotsWrap.appendChild(b);
});
document.getElementById('carPrev').addEventListener('click', () => go((idx + CARS.length - 1) % CARS.length));
document.getElementById('carNext').addEventListener('click', () => go((idx + 1) % CARS.length));

function paint(i) {
  section.style.background = CARS[i].color;
  nameEl.textContent = CARS[i].name;
  tagEl.textContent = CARS[i].tag;
  dotsWrap.querySelectorAll('button').forEach((d, j) => d.classList.toggle('on', j === i));
}
function go(i) { if (i !== idx) { idx = i; paint(i); if (switchTo) switchTo(i); } }

async function init3D() {
  const THREE = await import('three');
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const { MeshoptDecoder } = await import('three/addons/libs/meshopt_decoder.module.js');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;

  const camera = new THREE.PerspectiveCamera(34, 1, .1, 100);
  camera.position.set(4.6, 1.7, 5.4);
  camera.lookAt(0, .45, 0);

  scene.add(new THREE.AmbientLight(0xffffff, .5));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(5, 8, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 1.1); rim.position.set(-6, 4, -5); scene.add(rim);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const cache = new Map();
  const group = new THREE.Group(); scene.add(group);
  let current = null, spin = .0035, targetRot = -.55, dragging = false, lastX = 0, vel = 0;

  async function load(i) {
    if (!cache.has(i)) cache.set(i, (async () => {
      const gltf = await loader.loadAsync(CARS[i].model);
      const obj = gltf.scene;
      const box = new THREE.Box3().setFromObject(obj);
      const size = box.getSize(new THREE.Vector3());
      const scale = 4.9 / Math.max(size.x, size.z);
      obj.scale.setScalar(scale);
      const c = box.getCenter(new THREE.Vector3());
      obj.position.set(-c.x * scale, -box.min.y * scale, -c.z * scale);
      return obj;
    })());
    return cache.get(i);
  }

  async function show(i) {
    loading.style.display = 'block';
    try {
      const obj = await load(i);
      if (current) group.remove(current);
      current = obj; group.add(obj);
      fallback.style.display = 'none';
      group.rotation.y = targetRot;
      if (window.gsap) gsap.fromTo(group.rotation, { y: targetRot - .9 }, { y: targetRot, duration: 1.1, ease: 'expo.out' });
      loading.style.display = 'none';
    } catch (e) { useFallback(i, e); }
  }
  switchTo = show;

  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
  }
  resize(); addEventListener('resize', resize);

  canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    vel = (e.clientX - lastX) * .005; lastX = e.clientX;
    targetRot += vel;
  });
  addEventListener('pointerup', () => { dragging = false; });

  renderer.setAnimationLoop(() => {
    if (!dragging) { targetRot += spin; if (Math.abs(vel) > .0004) { targetRot += vel; vel *= .94; } }
    group.rotation.y += (targetRot - group.rotation.y) * .12;
    renderer.render(scene, camera);
  });

  show(0);
  /* warm the cache for the rest while the first car is on stage */
  setTimeout(() => { load(1); load(2); load(3); }, 2500);
}

function useFallback(i, err) {
  if (err) window.__err = String((err && err.message) || err);
  canvas.style.display = 'none';
  loading.style.display = 'none';
  fallback.src = CARS[i].img;
  fallback.style.display = 'block';
  switchTo = n => useFallback(n);
}

init3D().catch(e => useFallback(idx, e));
