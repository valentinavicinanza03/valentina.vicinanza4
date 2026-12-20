/* =========================================================
   Occhiali 3D — visualizzatore con vista esplosa
   Richiede: modelli/occhiali.glb (gruppi STANGHETTE, ganci, LENTI, montatura)
   ========================================================= */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const box = document.getElementById('viewer');
const status = document.getElementById('viewerStatus');
const label = document.getElementById('viewerLabel');
const btnGira = document.getElementById('btnGira');
const btnEsplodi = document.getElementById('btnEsplodi');
const btnReset = document.getElementById('btnReset');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Scena ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
box.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const key = new THREE.DirectionalLight(0xffffff, 1.2);
key.position.set(2, 3, 2);
scene.add(key, new THREE.AmbientLight(0xffffff, 0.35));

const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 100);
const HOME = new THREE.Vector3(1.5, 0.8, 2.3);
camera.position.copy(HOME);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 0.9;
controls.maxDistance = 7;

function resize() {
  const w = box.clientWidth, h = box.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(box);
resize();

/* ---------- Materiali (sostituiscono quelli piatti del file) ---------- */
const MATERIALS = {
  STANGHETTE: new THREE.MeshPhysicalMaterial({ color: 0x141414, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.2 }),
  ganci:      new THREE.MeshPhysicalMaterial({ color: 0xff7a1a, roughness: 0.45 }),
  LENTI:      new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, roughness: 0.06, thickness: 0.002, ior: 1.5, transparent: true }),
  montatura:  new THREE.MeshPhysicalMaterial({ color: 0xf3f3f3, transmission: 0.85, roughness: 0.22, thickness: 0.004, ior: 1.45, transparent: true })
};

/* Spostamento di ogni gruppo quando si esplode (unità della scena) */
function explodeOffset(group, side) {
  switch (group) {
    case 'STANGHETTE': return new THREE.Vector3(side * 0.55, 0.12, -0.45);
    case 'ganci':      return new THREE.Vector3(side * 0.38, 0.22, 0);
    case 'LENTI':      return new THREE.Vector3(side * 0.12, -0.05, 0.6);
    default:           return new THREE.Vector3(0, 0, 0);   // montatura ferma al centro
  }
}

/* ---------- Caricamento ---------- */
const parts = [];
let explode = 0, explodeNow = 0;

new GLTFLoader().load('modelli/occhiali.glb', gltf => {
  const model = gltf.scene;
  const bbox = new THREE.Box3().setFromObject(model);
  const size = bbox.getSize(new THREE.Vector3());
  const center = bbox.getCenter(new THREE.Vector3());

  const pivot = new THREE.Group();
  model.position.sub(center);
  pivot.add(model);
  pivot.scale.setScalar(2 / Math.max(size.x, size.y, size.z));
  scene.add(pivot);
  pivot.updateMatrixWorld(true);

  const meshes = [];
  model.traverse(o => { if (o.isMesh) meshes.push(o); });
  for (const mesh of meshes) {
    let g = mesh.parent;
    while (g && !MATERIALS[g.name]) g = g.parent;
    const group = g ? g.name : 'montatura';
    mesh.material = MATERIALS[group];

    const c = new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3());
    const side = Math.sign(c.x) || 0;
    const a = mesh.parent.worldToLocal(c.clone());
    const b = mesh.parent.worldToLocal(c.clone().add(explodeOffset(group, side)));
    parts.push({ mesh, base: mesh.position.clone(), offset: b.sub(a) });
  }
  status.remove();
}, undefined, () => {
  status.textContent = 'Non riesco a caricare il modello 3D.';
});

/* ---------- Bottoni ---------- */
btnEsplodi.addEventListener('click', () => {
  explode = explode ? 0 : 1;
  btnEsplodi.setAttribute('aria-pressed', String(!!explode));
  label.textContent = explode ? 'Esplosi' : 'Montati';
});

// Giralo: ruota la camera di 90° attorno agli occhiali
let spin = 0;
btnGira.addEventListener('click', () => { spin += Math.PI / 2; });

btnReset.addEventListener('click', () => {
  spin = 0; spun = 0;
  camera.position.copy(HOME);
  controls.target.set(0, 0, 0);
  controls.update();
});

/* ---------- Animazione ---------- */
let spun = 0;
const axis = new THREE.Vector3(0, 1, 0);
renderer.setAnimationLoop(() => {
  const k = reduceMotion ? 1 : 0.08;

  explodeNow += (explode - explodeNow) * k;
  const e = explodeNow * explodeNow * (3 - 2 * explodeNow);   // smoothstep
  for (const p of parts) p.mesh.position.copy(p.base).addScaledVector(p.offset, e);

  const d = (spin - spun) * k;
  if (Math.abs(d) > 1e-4) {
    camera.position.sub(controls.target).applyAxisAngle(axis, d).add(controls.target);
    spun += d;
  }

  controls.update();
  renderer.render(scene, camera);
});
