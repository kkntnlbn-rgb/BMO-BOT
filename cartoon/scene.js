// Original silent 3D cartoon: "The Red Balloon" (Tiko & Lina)
import * as THREE from 'three';

export const W = 720, H = 1280, FPS = 30, DURATION = 24;

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a)); // 0..1 progress in [a,b]
// keyframe track: [[t, value], ...] smooth between keys
function track(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
      const k = ease((t - t0) / (t1 - t0));
      if (Array.isArray(v0)) return v0.map((v, j) => lerp(v, v1[j], k));
      return lerp(v0, v1, k);
    }
  }
  return keys[keys.length - 1][1];
}

const mat = (color, rough = 0.55, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra });

function mesh(geo, m, cast = true) {
  const o = new THREE.Mesh(geo, m);
  o.castShadow = cast; o.receiveShadow = true;
  return o;
}

// ---------- renderer / scene ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
// sky gradient background
{
  const c = document.createElement('canvas'); c.width = 2; c.height = 256;
  const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#3fa9f5'); gr.addColorStop(0.6, '#8fd3ff'); gr.addColorStop(1, '#d8f1ff');
  g.fillStyle = gr; g.fillRect(0, 0, 2, 256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  scene.background = tex;
}
scene.fog = new THREE.Fog(0xcfeeff, 14, 34);

const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 100);

scene.add(new THREE.HemisphereLight(0xcfe9ff, 0x7fbf5a, 1.1));
const sun = new THREE.DirectionalLight(0xfff1d6, 2.4);
sun.position.set(4, 9, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 });
sun.shadow.radius = 4; sun.shadow.bias = -0.0005;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xffd6f0, 0.5); fill.position.set(-5, 3, 4); scene.add(fill);

// ---------- environment ----------
const ground = mesh(new THREE.CircleGeometry(40, 64), mat(0x6cc94f, 0.9), false);
ground.rotation.x = -Math.PI / 2; scene.add(ground);

// play mat tiles
const tileColors = [0xff6b9d, 0xffd84d, 0x5ec8ff, 0x9b7bff];
for (let i = -3; i <= 3; i++) for (let j = -1; j <= 2; j++) {
  const t = mesh(new THREE.BoxGeometry(0.98, 0.04, 0.98), mat(tileColors[(i + j + 8) % 4], 0.8), false);
  t.position.set(i * 1.0 - 0.2, 0.02, j * 1.0 - 0.3); scene.add(t);
}

// tree (the balloon gets stuck here)
const tree = new THREE.Group(); scene.add(tree);
tree.position.set(1.7, 0, -1.4);
const trunk = mesh(new THREE.CylinderGeometry(0.22, 0.32, 2.6, 16), mat(0x8a5a3b, 0.9));
trunk.position.y = 1.3; tree.add(trunk);
const branch = mesh(new THREE.CylinderGeometry(0.07, 0.11, 1.3, 10), mat(0x8a5a3b, 0.9));
branch.position.set(-0.55, 2.35, 0.25); branch.rotation.z = Math.PI / 2.6; tree.add(branch);
const foliage = new THREE.Group(); tree.add(foliage);
[[0, 3.3, 0, 1.15], [-0.8, 3.0, 0.2, 0.85], [0.8, 3.05, -0.1, 0.9], [0.1, 3.9, -0.2, 0.8], [-0.4, 3.6, 0.5, 0.7]]
  .forEach(([x, y, z, r], i) => {
    const s = mesh(new THREE.SphereGeometry(r, 24, 18), mat(i % 2 ? 0x3fa83a : 0x4cbb45, 0.85));
    s.position.set(x, y, z); foliage.add(s);
  });

// slide (left background)
{
  const slide = new THREE.Group(); slide.position.set(-2.6, 0, -2.4); slide.rotation.y = 0.5; scene.add(slide);
  const leg = (x, z) => { const l = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8), mat(0x2f6fdf)); l.position.set(x, 0.8, z); slide.add(l); };
  leg(-0.35, -0.6); leg(0.35, -0.6);
  const top = mesh(new THREE.BoxGeometry(0.9, 0.08, 0.6), mat(0x2f6fdf)); top.position.set(0, 1.6, -0.6); slide.add(top);
  const ramp = mesh(new THREE.BoxGeometry(0.8, 0.06, 2.3), mat(0xffc928, 0.4));
  ramp.position.set(0, 0.85, 0.45); ramp.rotation.x = 0.68; slide.add(ramp);
}
// beach ball
const ball = mesh(new THREE.SphereGeometry(0.28, 24, 16), mat(0xff4d6d, 0.35));
ball.position.set(-1.6, 0.28, 0.6); scene.add(ball);
// fence
for (let i = -8; i <= 8; i++) {
  const p = mesh(new THREE.BoxGeometry(0.16, 0.9, 0.06), mat(0xffffff, 0.7));
  p.position.set(i * 0.55, 0.45, -4.2); scene.add(p);
}
const rail = mesh(new THREE.BoxGeometry(9.5, 0.08, 0.05), mat(0xffffff, 0.7)); rail.position.set(0, 0.7, -4.18); scene.add(rail);
// house hint
{
  const house = mesh(new THREE.BoxGeometry(3.2, 2.6, 2), mat(0xffb36b, 0.8)); house.position.set(-4.6, 1.3, -6); scene.add(house);
  const roof = mesh(new THREE.ConeGeometry(2.4, 1.4, 4), mat(0xd9534f, 0.7)); roof.position.set(-4.6, 3.3, -6); roof.rotation.y = Math.PI / 4; scene.add(roof);
}
// bushes + flowers
[[3.3, -3.2], [-3.4, -3.4], [4.2, -1.5]].forEach(([x, z]) => {
  [0, 0.45, -0.4].forEach((dx, i) => {
    const b = mesh(new THREE.SphereGeometry(0.45 - i * 0.07, 18, 14), mat(0x46b13f, 0.85));
    b.position.set(x + dx, 0.3, z + (i ? 0.1 : 0)); scene.add(b);
  });
});
for (let i = 0; i < 26; i++) {
  const a = i * 2.39, r = 3.2 + (i % 5) * 0.5;
  const f = mesh(new THREE.SphereGeometry(0.07, 8, 6), mat([0xffffff, 0xffe14d, 0xff7ab6][i % 3], 0.6), false);
  f.position.set(Math.cos(a) * r, 0.08, Math.sin(a) * r * 0.6 - 1); scene.add(f);
}
// clouds
const clouds = [];
[[-3, 7.5, -12], [3.5, 8.5, -14], [0, 10, -16], [-6, 9.5, -15]].forEach(([x, y, z]) => {
  const c = new THREE.Group();
  [[0, 0, 1.2], [1.1, -0.2, 0.9], [-1.1, -0.25, 0.85], [0.4, 0.5, 0.8]].forEach(([dx, dy, r]) => {
    const s = mesh(new THREE.SphereGeometry(r, 18, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.35 }), false);
    s.position.set(dx, dy, 0); c.add(s);
  });
  c.position.set(x, y, z); scene.add(c); clouds.push(c);
});

// ---------- character rig ----------
function makeKid(o) {
  const g = new THREE.Group();
  const skinM = mat(o.skin, 0.6), shirtM = mat(o.shirt, 0.7), pantsM = mat(o.pants, 0.7), hairM = mat(o.hair, 0.75), shoeM = mat(o.shoes, 0.5);
  const s = o.scale;
  const legLen = o.legLen * s, bodyLen = o.bodyLen * s, headR = o.headR * s, limbR = 0.075 * s * o.limb;

  // legs
  const legs = [];
  [-1, 1].forEach((side) => {
    const pivot = new THREE.Group(); pivot.position.set(side * 0.1 * s * o.width, legLen, 0);
    const leg = mesh(new THREE.CapsuleGeometry(limbR * 1.15, legLen - limbR * 2, 6, 12), pantsM);
    leg.position.y = -legLen / 2; pivot.add(leg);
    const shoe = mesh(new THREE.SphereGeometry(limbR * 1.6, 14, 10), shoeM);
    shoe.scale.set(1, 0.6, 1.5); shoe.position.set(0, -legLen + limbR * 0.4, limbR * 0.8); pivot.add(shoe);
    g.add(pivot); legs.push(pivot);
  });
  // body
  const body = new THREE.Group(); body.position.y = legLen; g.add(body);
  const torso = mesh(new THREE.CapsuleGeometry(0.19 * s * o.width, bodyLen * 0.6, 8, 16), shirtM);
  torso.position.y = bodyLen * 0.5; torso.scale.z = 0.85; body.add(torso);
  if (o.dress) {
    const skirt = mesh(new THREE.ConeGeometry(0.3 * s, 0.35 * s, 20, 1, true), shirtM);
    skirt.position.y = 0.05 * s; body.add(skirt);
  }
  // arms
  const arms = [];
  [-1, 1].forEach((side) => {
    const pivot = new THREE.Group(); pivot.position.set(side * 0.2 * s * o.width, bodyLen * 0.88, 0);
    const armLen = o.armLen * s;
    const arm = mesh(new THREE.CapsuleGeometry(limbR, armLen - limbR * 2, 6, 12), shirtM);
    arm.position.y = -armLen / 2; pivot.add(arm);
    const hand = mesh(new THREE.SphereGeometry(limbR * 1.35, 14, 10), skinM);
    hand.position.y = -armLen; pivot.add(hand);
    pivot.userData.hand = hand;
    body.add(pivot); arms.push(pivot);
  });
  // head
  const head = new THREE.Group(); head.position.y = bodyLen + headR * 0.85; body.add(head);
  const skull = mesh(new THREE.SphereGeometry(headR, 40, 30), skinM); head.add(skull);
  [-1, 1].forEach((side) => { // ears
    const ear = mesh(new THREE.SphereGeometry(headR * 0.2, 12, 10), skinM); ear.position.set(side * headR * 0.97, -headR * 0.05, 0); ear.scale.z = 0.6; head.add(ear);
  });
  // eyes
  const eyes = [];
  [-1, 1].forEach((side) => {
    const e = new THREE.Group(); e.position.set(side * headR * 0.36, headR * 0.08, headR * 0.83);
    const white = mesh(new THREE.SphereGeometry(headR * 0.23, 20, 16), mat(0xffffff, 0.2), false); white.scale.z = 0.6; e.add(white);
    const iris = mesh(new THREE.SphereGeometry(headR * 0.15, 20, 16), mat(o.eye, 0.25), false); iris.position.z = headR * 0.09; iris.scale.z = 0.5; e.add(iris);
    const pupil = mesh(new THREE.SphereGeometry(headR * 0.085, 16, 12), mat(0x111111, 0.2), false); pupil.position.z = headR * 0.15; pupil.scale.z = 0.4; e.add(pupil);
    const glint = mesh(new THREE.SphereGeometry(headR * 0.035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), false); glint.position.set(headR * 0.05, headR * 0.06, headR * 0.19); e.add(glint);
    head.add(e); eyes.push(e);
    const brow = mesh(new THREE.CapsuleGeometry(headR * 0.03, headR * 0.2, 4, 8), hairM, false);
    brow.rotation.z = Math.PI / 2; brow.position.set(side * headR * 0.36, headR * 0.38, headR * 0.84); head.add(brow);
    e.userData.brow = brow; e.userData.side = side;
  });
  // nose & cheeks
  const nose = mesh(new THREE.SphereGeometry(headR * 0.08, 12, 10), mat(o.skinDark, 0.6), false); nose.position.set(0, -headR * 0.12, headR * 0.98); head.add(nose);
  [-1, 1].forEach((side) => {
    const ch = mesh(new THREE.SphereGeometry(headR * 0.13, 12, 10), new THREE.MeshStandardMaterial({ color: 0xff8fa3, transparent: true, opacity: 0.55, roughness: 0.8 }), false);
    ch.position.set(side * headR * 0.55, -headR * 0.22, headR * 0.78); ch.scale.z = 0.3; head.add(ch);
  });
  // mouths
  const mouthM = mat(0x7a1f2b, 0.5);
  const smile = mesh(new THREE.TorusGeometry(headR * 0.17, headR * 0.035, 8, 20, Math.PI), mouthM, false);
  smile.rotation.z = Math.PI; smile.position.set(0, -headR * 0.33, headR * 0.93); head.add(smile);
  const frown = mesh(new THREE.TorusGeometry(headR * 0.13, headR * 0.035, 8, 20, Math.PI), mouthM, false);
  frown.position.set(0, -headR * 0.45, headR * 0.9); head.add(frown);
  const oMouth = mesh(new THREE.SphereGeometry(headR * 0.11, 14, 10), mouthM, false);
  oMouth.position.set(0, -headR * 0.38, headR * 0.9); oMouth.scale.set(1, 1.3, 0.5); head.add(oMouth);
  const grin = new THREE.Group();
  const gm = mesh(new THREE.CircleGeometry(headR * 0.22, 24, Math.PI, Math.PI), new THREE.MeshStandardMaterial({ color: 0x7a1f2b, roughness: 0.5, side: THREE.DoubleSide }), false);
  grin.add(gm);
  const tongue = mesh(new THREE.CircleGeometry(headR * 0.1, 16, Math.PI, Math.PI), new THREE.MeshStandardMaterial({ color: 0xff7f8f, side: THREE.DoubleSide }), false);
  tongue.position.set(0, -headR * 0.09, 0.002); grin.add(tongue);
  grin.position.set(0, -headR * 0.27, headR * 0.965); grin.rotation.x = -0.25; head.add(grin);
  const mouths = { smile, frown, o: oMouth, grin };

  // hair
  const hair = new THREE.Group(); head.add(hair);
  if (o.hairStyle === 'curly') {
    for (let i = 0; i < 34; i++) {
      const phi = Math.acos(1 - (i + 0.5) / 34 * 1.15), th = i * 2.399;
      const p = new THREE.Vector3(Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th));
      if (p.z > 0.55 && p.y < 0.72) continue; // keep face clear
      const c = mesh(new THREE.SphereGeometry(headR * 0.24, 12, 10), hairM);
      c.position.copy(p.multiplyScalar(headR * 0.98)); hair.add(c);
    }
  } else {
    const cap = mesh(new THREE.SphereGeometry(headR * 1.05, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.55), hairM);
    cap.rotation.x = -0.35; cap.position.z = -headR * 0.05; hair.add(cap);
    const bangs = mesh(new THREE.SphereGeometry(headR * 1.03, 32, 16, -Math.PI * 0.85, Math.PI * 0.7, 0.1, Math.PI * 0.27), hairM);
    bangs.rotation.y = Math.PI / 2 + Math.PI; hair.add(bangs);
    const back = mesh(new THREE.SphereGeometry(headR * 1.02, 24, 18), hairM); back.position.set(0, -headR * 0.15, -headR * 0.18); back.scale.set(1, 0.95, 0.9); hair.add(back);
    const tieM = mat(0xff4fa3, 0.4);
    const tie = mesh(new THREE.TorusGeometry(headR * 0.12, headR * 0.05, 8, 14), tieM); tie.position.set(0, headR * 0.75, -headR * 0.75); tie.rotation.x = 0.9; hair.add(tie);
    const tail = new THREE.Group(); tail.position.set(0, headR * 0.72, -headR * 0.85); hair.add(tail);
    [0, 1, 2, 3].forEach((k) => { const b = mesh(new THREE.SphereGeometry(headR * (0.3 - k * 0.05), 14, 10), hairM); b.position.set(0, -k * headR * 0.28, -k * headR * 0.12); tail.add(b); });
    hair.userData.tail = tail;
  }

  // tears
  const tears = [];
  for (let i = 0; i < 6; i++) {
    const t = mesh(new THREE.SphereGeometry(headR * 0.06, 10, 8), new THREE.MeshStandardMaterial({ color: 0x7fd3ff, roughness: 0.05, transparent: true, opacity: 0.9 }), false);
    t.visible = false; head.add(t); tears.push(t);
  }

  g.traverse((x) => { if (x.isMesh && x !== skull) x.castShadow = x.castShadow; });
  scene.add(g);
  return { g, body, head, hair, legs, arms, eyes, mouths, tears, headR, legLen, bodyLen, s,
    setMouth(name) { for (const k in mouths) mouths[k].visible = k === name; },
    setBrows(angle, lift = 0) { eyes.forEach((e) => { e.userData.brow.rotation.z = Math.PI / 2 + e.userData.side * angle; e.userData.brow.position.y = headR * (0.38 + lift); }); },
    setEyes(open, look = [0, 0]) { eyes.forEach((e) => { e.scale.y = Math.max(0.08, open); e.children[1].position.x = look[0] * headR * 0.05; e.children[2].position.x = look[0] * headR * 0.06; e.children[1].position.y = look[1] * headR * 0.05; e.children[2].position.y = look[1] * headR * 0.06; }); },
  };
}

const tiko = makeKid({ scale: 1, legLen: 0.3, bodyLen: 0.36, headR: 0.3, armLen: 0.32, width: 1.05, limb: 1.1,
  skin: 0xffd2b0, skinDark: 0xf3b58e, shirt: 0x5fe0b5, pants: 0x27407a, hair: 0xe0662a, shoes: 0xffffff, eye: 0x3c9b4a, hairStyle: 'curly' });
const lina = makeKid({ scale: 1, legLen: 0.62, bodyLen: 0.52, headR: 0.29, armLen: 0.5, width: 1.0, limb: 0.95,
  skin: 0xf6c7a0, skinDark: 0xe6a983, shirt: 0x8e5bd6, pants: 0x3a3f8f, hair: 0x3b2418, shoes: 0xff5f8f, eye: 0x6b3f1f, hairStyle: 'pony' });

// ---------- balloon ----------
const balloon = new THREE.Group(); scene.add(balloon);
const bMesh = mesh(new THREE.SphereGeometry(0.3, 32, 24), new THREE.MeshPhysicalMaterial({ color: 0xff2a3d, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.1 }));
bMesh.scale.set(1, 1.18, 1); bMesh.position.y = 0.36; balloon.add(bMesh);
const knot = mesh(new THREE.ConeGeometry(0.05, 0.07, 10), mat(0xd91f30)); knot.position.y = 0.01; knot.rotation.x = Math.PI; balloon.add(knot);
const stringGeo = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 20 }, () => new THREE.Vector3()));
const stringLine = new THREE.Line(stringGeo, new THREE.LineBasicMaterial({ color: 0x333333 }));
scene.add(stringLine);

// sparkles / hearts
const fx = new THREE.Group(); scene.add(fx);
const heartShape = new THREE.Shape();
heartShape.moveTo(0, -0.35); heartShape.bezierCurveTo(-0.6, 0.05, -0.35, 0.5, 0, 0.22); heartShape.bezierCurveTo(0.35, 0.5, 0.6, 0.05, 0, -0.35);
const heart = mesh(new THREE.ExtrudeGeometry(heartShape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 }), mat(0xff3b7f, 0.3, { emissive: 0xff3b7f, emissiveIntensity: 0.3 }), false);
heart.visible = false; fx.add(heart);
const stars = [];
for (let i = 0; i < 10; i++) {
  const st = mesh(new THREE.OctahedronGeometry(0.06, 0), new THREE.MeshBasicMaterial({ color: [0xfff36b, 0xffffff, 0x8ff0ff][i % 3] }), false);
  st.visible = false; fx.add(st); stars.push(st);
}

const tmp = new THREE.Vector3();
const handPos = (kid, i) => kid.arms[i].userData.hand.getWorldPosition(new THREE.Vector3());

// ---------- animation ----------
// Timeline (s): 0-3 happy | 3-5.5 wind, balloon flies to tree | 5.5-10.5 jumps fail | 10.5-12.5 cries
// 12.5-15 Lina walks in | 15-16.5 lifts Tiko | 16.5-18 grabs balloon | 18-20 joy | 20-22 down + gives balloon | 22-24 heart, end
const TIKO_X = 0.55, STUCK = new THREE.Vector3(1.05, 2.55, -1.05);

function walkPose(kid, phase, amt) {
  kid.legs[0].rotation.x = Math.sin(phase) * 0.6 * amt;
  kid.legs[1].rotation.x = -Math.sin(phase) * 0.6 * amt;
  kid.arms[0].rotation.x = -Math.sin(phase) * 0.5 * amt;
  kid.arms[1].rotation.x = Math.sin(phase) * 0.5 * amt;
}

export function renderFrame(t) {
  // reset poses
  for (const k of [tiko, lina]) {
    k.legs.forEach((l) => l.rotation.set(0, 0, 0));
    k.arms.forEach((a, i) => a.rotation.set(0, 0, (i ? 1 : -1) * 0.12));
    k.head.rotation.set(0, 0, 0); k.body.rotation.set(0, 0, 0); k.body.position.y = k.legLen;
    k.tears.forEach((x) => (x.visible = false));
  }
  const blink = (tt) => { const p = (tt % 3.1); return p < 0.12 ? 0.1 : 1; };

  // ---- Tiko ----
  let tx = TIKO_X, ty = 0, tRotY = 0;
  let mouth = 'smile', browA = 0, browL = 0, eyeOpen = blink(t), look = [0, 0];
  if (t < 3) { // happy bounce holding balloon up
    ty = Math.abs(Math.sin(t * Math.PI * 1.6)) * 0.06;
    tiko.arms[1].rotation.z = 2.3; tiko.body.rotation.z = Math.sin(t * 5) * 0.04;
    mouth = 'grin'; tRotY = Math.sin(t * 2) * 0.15;
  } else if (t < 5.5) { // balloon escapes
    const k = seg(t, 3, 3.6);
    tiko.arms[1].rotation.z = lerp(2.3, 2.9, k);
    tiko.arms[0].rotation.z = -lerp(0.12, 2.6, seg(t, 3.5, 4));
    mouth = t < 3.5 ? 'grin' : 'o'; browL = t < 3.5 ? 0 : 0.08; eyeOpen = t < 3.5 ? 1 : 1.25;
    look = [0.6, 1]; tiko.head.rotation.x = -0.35 * seg(t, 3.5, 4.2); tiko.head.rotation.y = 0.35 * seg(t, 3.5, 4.2);
    ty = 0.08 * Math.sin(seg(t, 3.5, 3.9) * Math.PI);
  } else if (t < 10.5) { // jumps
    const jumps = [6.0, 7.2, 8.4, 9.5];
    look = [0.6, 1]; tiko.head.rotation.x = -0.4; tiko.head.rotation.y = 0.3;
    mouth = 'o'; browA = -0.15; browL = 0.06;
    tiko.arms[0].rotation.z = -2.7; tiko.arms[1].rotation.z = 2.7;
    for (const j of jumps) {
      const p = seg(t, j, j + 0.75);
      if (p > 0 && p < 1) { ty = Math.sin(p * Math.PI) * 0.45; tiko.legs[0].rotation.x = -0.5 * Math.sin(p * Math.PI); tiko.legs[1].rotation.x = 0.3 * Math.sin(p * Math.PI); mouth = 'grin'; }
      const sq = seg(t, j - 0.18, j);
      if (sq > 0 && sq < 1) tiko.body.position.y = tiko.legLen - Math.sin(sq * Math.PI) * 0.06;
    }
    tx = TIKO_X + 0.06 * seg(t, 5.5, 10);
    if (t > 9.5 + 0.75) { mouth = 'frown'; browA = -0.35; }
  } else if (t < 12.5) { // crying
    mouth = 'frown'; browA = -0.4; browL = 0.04; eyeOpen = 0.35;
    tiko.arms[0].rotation.set(-2.6, 0, 0.7); tiko.arms[1].rotation.set(-2.6, 0, -0.7);
    tiko.head.rotation.x = 0.15; tiko.body.rotation.z = Math.sin(t * 14) * 0.03;
    tx = TIKO_X + 0.06;
    tiko.tears.forEach((tr, i) => {
      const side = i % 2 ? 1 : -1, ph = ((t * 1.3 + i * 0.37) % 1);
      tr.visible = true; tr.position.set(side * tiko.headR * (0.4 + ph * 0.15), -tiko.headR * (0.05 + ph * 0.9), tiko.headR * (0.85 - ph * 0.2));
    });
  } else {
    tx = TIKO_X + 0.06;
  }
  // Lina sequence moves Tiko onto shoulders
  const LINA_STOP = TIKO_X + 0.06;
  let lx = track([[12.5, -3.6], [15, LINA_STOP - 0.0], [20, LINA_STOP], [21, LINA_STOP - 0.55]], t);
  let lz = track([[12.5, 0.2], [15, -0.35], [20, -0.35]], t);
  const walking = (t > 12.5 && t < 15) || (t > 20 && t < 21);
  if (walking) walkPose(lina, t * 9, 1);
  lina.g.position.set(lx, walking ? Math.abs(Math.sin(t * 9)) * 0.03 : 0, lz);
  lina.g.rotation.y = t < 15 ? track([[12.5, 1.1], [14.6, 0.9], [15.2, 0]], t) : (t > 20 && t < 21 ? -0.5 : 0);
  let lMouth = 'smile', lBrowA = 0, lEye = blink(t + 1.3);
  if (t > 12.5 && t < 14) { lMouth = 'o'; lBrowA = -0.25; }

  const shoulderY = lina.legLen + lina.bodyLen * 1.0;
  if (t >= 15 && t < 20.4) {
    const up = ease(seg(t, 15, 16.3)), down = ease(seg(t, 19.6, 20.4));
    const k = up * (1 - down);
    tx = lerp(TIKO_X + 0.06, lx + 0.36, k); ty = Math.sin(k * Math.PI) * 0.15 + k * 1.2;
    const tz = lerp(0, lz + 0.28, k); tiko.g.position.z = tz;
    const lift = Math.min(1, up * 1.4) * (1 - down);
    lina.arms[0].rotation.set(-0.3 * lift, 0, -0.12 - 0.1 * lift);
    lina.arms[1].rotation.set(-0.6 * lift, 0, 0.12 + 2.5 * lift);
    tiko.legs[0].rotation.set(-0.25 * k, 0, -0.15 * k); tiko.legs[1].rotation.set(0.2 * k, 0, 0.15 * k);
    lina.head.rotation.x = -0.25 * k; lMouth = 'grin';
    if (t < 16.5) { mouth = 'o'; browL = 0.08; eyeOpen = 1.2; look = [0.5, 1]; tiko.arms[1].rotation.z = 2.8 * up; tiko.head.rotation.x = -0.3; }
    else if (t < 18) { // reach & grab
      const r = seg(t, 16.5, 17.2);
      tiko.arms[1].rotation.z = 2.85; tiko.arms[1].rotation.x = -0.3 * r; tiko.head.rotation.x = -0.4; tiko.head.rotation.y = 0.3; look = [0.6, 1];
      mouth = t < 17.2 ? 'o' : 'grin'; browL = 0.06;
    } else { // joy
      mouth = 'grin'; tiko.arms[1].rotation.z = 2.6; tiko.arms[0].rotation.z = -2.2 + Math.sin(t * 10) * 0.3;
      lina.g.position.y = Math.abs(Math.sin(t * 6)) * 0.06; ty += lina.g.position.y; eyeOpen = 0.5;
    }
  } else {
    tiko.g.position.z = 0;
  }
  if (t >= 20.4) { // give balloon
    tx = TIKO_X + 0.06; ty = 0;
    const g2 = seg(t, 20.8, 21.6);
    tiko.arms[1].rotation.set(-1.0 * g2, 0, lerp(2.4, 0.9, g2));
    tRotY = -0.6 * g2; mouth = 'smile'; eyeOpen = blink(t);
    lina.g.rotation.y = lerp(-0.5, 0.5, seg(t, 21, 21.6));
    if (t > 21.6) { lina.arms[1].rotation.set(-0.6, 0, 1.3); lMouth = 'grin'; lBrowA = -0.1; tiko.arms[1].rotation.set(0, 0, 0.12); mouth = 'grin'; tRotY = -0.3; }
  }

  tiko.g.position.x = tx; tiko.g.position.y = ty; tiko.g.rotation.y = tRotY;
  tiko.setMouth(mouth); tiko.setBrows(browA, browL); tiko.setEyes(eyeOpen, look);
  lina.setMouth(lMouth); lina.setBrows(lBrowA); lina.setEyes(lEye, [0.3, -0.2]);
  if (lina.hair.userData.tail) lina.hair.userData.tail.rotation.x = Math.sin(t * 9) * (walking ? 0.25 : 0.06);

  scene.updateMatrixWorld(true);

  // ---- balloon ----
  let anchor; // string bottom
  let bPos;
  const tikoHand = handPos(tiko, 1);
  if (t < 3.5) {
    anchor = tikoHand; bPos = tikoHand.clone().add(new THREE.Vector3(0.05 + Math.sin(t * 2) * 0.05, 0.55, 0));
  } else if (t < 17.2) {
    const k = easeOut(seg(t, 3.5, 5.6));
    const start = new THREE.Vector3(TIKO_X + 0.4, 1.6, 0);
    bPos = new THREE.Vector3(lerp(start.x, STUCK.x, k) + Math.sin(k * 6) * 0.25 * (1 - k), lerp(start.y, STUCK.y, k), lerp(start.z, STUCK.z, k));
    if (k >= 1) bPos.add(new THREE.Vector3(Math.sin(t * 1.7) * 0.03, Math.sin(t * 2.3) * 0.02, 0));
    const sway = Math.sin(t * 3) * 0.1;
    anchor = bPos.clone().add(new THREE.Vector3(-0.05 + sway, -0.75, 0.05));
    if (t > 16.8) { const r = ease(seg(t, 16.8, 17.2)); anchor.lerp(tikoHand, r); }
  } else if (t < 21.8) {
    anchor = tikoHand; bPos = tikoHand.clone().add(new THREE.Vector3(Math.sin(t * 2) * 0.06, 0.6, 0));
  } else {
    const linaHand = handPos(lina, 1);
    anchor = linaHand; bPos = linaHand.clone().add(new THREE.Vector3(Math.sin(t * 2) * 0.06, 0.6, 0));
  }
  if (t >= 21.3 && t < 21.8) { // pass between hands
    const linaHand = handPos(lina, 1);
    const r = ease(seg(t, 21.3, 21.8));
    anchor = tikoHand.clone().lerp(linaHand, r); bPos = anchor.clone().add(new THREE.Vector3(0, 0.6, 0));
  }
  balloon.position.copy(bPos);
  balloon.rotation.z = Math.sin(t * 2.2) * 0.12;
  // string curve
  const pts = stringGeo.attributes.position;
  for (let i = 0; i < 20; i++) {
    const u = i / 19;
    tmp.copy(anchor).lerp(bPos, u);
    tmp.x += Math.sin(u * Math.PI) * 0.06 * Math.sin(t * 3 + u * 4);
    pts.setXYZ(i, tmp.x, tmp.y, tmp.z);
  }
  pts.needsUpdate = true;

  // wind: tree sway
  const wind = Math.sin(seg(t, 3, 5) * Math.PI);
  foliage.rotation.z = Math.sin(t * 7) * 0.04 * wind + Math.sin(t * 0.8) * 0.01;
  clouds.forEach((c, i) => (c.position.x += 0)); clouds.forEach((c, i) => { c.position.x = [-3, 3.5, 0, -6][i] + t * 0.08 * (i % 2 ? 1 : -1); });

  // fx: sparkles on grab, heart at end
  stars.forEach((s, i) => {
    const p = seg(t, 17.2, 18.4);
    s.visible = p > 0 && p < 1;
    if (s.visible) {
      const a = i / stars.length * Math.PI * 2;
      s.position.copy(bPos).add(new THREE.Vector3(Math.cos(a) * (0.3 + p * 0.6), Math.sin(a) * (0.3 + p * 0.6) + 0.35, 0.2));
      s.rotation.set(t * 5, t * 4, 0); s.scale.setScalar(1 - p * 0.7);
    }
  });
  const hp = seg(t, 22, 23.2);
  heart.visible = t > 22;
  if (heart.visible) {
    const mid = tiko.g.position.clone().lerp(lina.g.position, 0.5);
    heart.position.set(mid.x, 1.95 + hp * 0.3, 0.1);
    const pop = hp < 0.35 ? easeOut(hp / 0.35) * 1.25 : 1.25 - (hp - 0.35) * 0.4;
    heart.scale.setScalar(Math.max(0.01, pop) * 0.6 * (1 + Math.sin(t * 8) * 0.05));
    heart.rotation.set(0, Math.sin(t * 2) * 0.3, 0);
  }

  // ---- camera ----
  const camKeys = [
    [0, [0.4, 0.95, 4.0, 0.5, 0.75, 0]],
    [3.2, [0.5, 1.0, 3.4, 0.55, 0.8, 0]],
    [4.2, [0.5, 1.2, 4.4, 0.8, 1.7, -0.5]],
    [5.8, [0.6, 1.3, 5.0, 0.8, 1.6, -0.4]],
    [10.2, [0.7, 1.1, 4.6, 0.7, 1.3, -0.3]],
    [10.8, [0.6, 0.85, 2.4, 0.6, 0.7, 0]],
    [12.4, [0.6, 0.85, 2.2, 0.6, 0.7, 0]],
    [13.2, [-0.9, 1.3, 6.6, -0.5, 1.1, -0.2]],
    [15.0, [0.4, 1.5, 5.2, 0.6, 1.4, -0.3]],
    [17.0, [0.7, 1.9, 4.4, 0.8, 2.0, -0.4]],
    [19.5, [0.5, 1.7, 4.6, 0.6, 1.6, -0.3]],
    [21.5, [0.4, 1.2, 4.4, 0.4, 1.1, -0.2]],
    [24, [0.4, 1.5, 5.6, 0.4, 1.3, -0.2]],
  ];
  const c = track(camKeys, t);
  camera.position.set(c[0], c[1], c[2]);
  camera.lookAt(c[3], c[4], c[5]);
  // tiny handheld shake on the cry close-up
  if (t > 10.8 && t < 12.4) camera.position.x += Math.sin(t * 13) * 0.004;

  renderer.render(scene, camera);
}

window.renderFrame = renderFrame;
window.SCENE_READY = true;
