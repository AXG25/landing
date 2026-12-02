// AXG25 worker cast: plush-toy figures modelled from primitives, with shell-rendered fur,
// rendered offline to transparent images in public/workers/ (node scripts/characters/render.cjs).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const C = {
  ink: "#15131a",
  hair: "#4a2c20",
  grey: "#dfe0e6",
  tongue: "#ff6f86",
  white: "#fbfbfd",
  sun: "#ffc61a",
  tomato: "#f04a32",
  cobalt: "#3f6ff0",
  mint: "#3fd39b",
  lilac: "#a98cf5",
  tangerine: "#ff8f2e",
  cap: "#2a55d6",
  beret: "#262a40",
  pencil: "#ffcc2e",
  wood: "#f1d2a8",
};

// fur: layers of shells pushed out along the normal, thinned by a 3D hash so each cell is one strand
const PLUSH = { layers: 26, len: 0.034, den: 150 };
const FELT = { layers: 12, len: 0.016, den: 230 };

function furMaterial(color, t, o, shared) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0 });
  const own = { uT: { value: t }, uLen: { value: o.len }, uDen: { value: o.den } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, own, shared);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uT; uniform float uLen; varying vec3 vFurP;")
      .replace(
        "#include <begin_vertex>",
        "vec3 transformed = position + objectNormal * uLen * uT; transformed.y -= uLen * 0.45 * uT * uT; vFurP = position;",
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uT; uniform float uDen; uniform vec3 uBlush[2]; uniform vec3 uBlushCol; uniform float uBlushA; uniform float uBlushR; varying vec3 vFurP;
float furHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }`,
      )
      .replace(
        "#include <clipping_planes_fragment>",
        `#include <clipping_planes_fragment>
vec3 furC = floor(vFurP * uDen);
float furH = furHash(furC);
float furR = length(fract(vFurP * uDen) - 0.5);
if (uT > 0.0 && (furH < uT || furR > 0.8 - 0.42 * uT)) discard;`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
for (int i = 0; i < 2; i++) diffuseColor.rgb = mix(diffuseColor.rgb, uBlushCol, uBlushA * smoothstep(uBlushR, uBlushR * 0.25, distance(vFurP, uBlush[i])));
diffuseColor.rgb *= mix(0.5, 1.1, uT) * (0.9 + 0.2 * furHash(furC + 7.0));`,
      );
  };
  m.customProgramCacheKey = () => "fur";
  return m;
}

// a fuzzy part; returns the base mesh (used for surface placement)
function plush(geo, color, parent, pos, rot, scale, o = PLUSH) {
  const g = new THREE.Group();
  const shared = {
    uBlush: { value: [new THREE.Vector3(1e3, 1e3, 1e3), new THREE.Vector3(1e3, 1e3, 1e3)] },
    uBlushCol: { value: new THREE.Color("#ff7f96") },
    uBlushA: { value: 0 },
    uBlushR: { value: 0.16 },
  };
  const base = new THREE.Mesh(geo, furMaterial(color, 0, o, shared));
  base.castShadow = base.receiveShadow = true;
  base.userData.blush = shared;
  g.add(base);
  for (let i = 1; i <= o.layers; i++) {
    const s = new THREE.Mesh(geo, furMaterial(color, i / o.layers, o, shared));
    s.receiveShadow = true;
    g.add(s);
  }
  if (pos) g.position.set(...pos);
  if (rot) g.rotation.set(...rot);
  if (scale) g.scale.set(...scale);
  parent.add(g);
  return base;
}
const felt = (geo, color, parent, pos, rot, scale) => plush(geo, color, parent, pos, rot, scale, FELT);

const gloss = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 });

function mesh(geo, mat, parent, pos, rot, scale) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  if (scale) m.scale.set(...scale);
  parent?.add(m);
  return m;
}

// ---------- surface placement ----------
const ray = new THREE.Raycaster();
function front(body, x, y) {
  body.updateWorldMatrix(true, false);
  ray.set(new THREE.Vector3(x, y, 6), new THREE.Vector3(0, 0, -1));
  const h = ray.intersectObject(body, false)[0];
  if (!h) throw new Error(`no surface at ${x},${y}`);
  const n = h.face.normal.clone().transformDirection(body.matrixWorld).normalize();
  n.lerp(new THREE.Vector3(0, 0, 1), 0.35).normalize(); // keep features facing the viewer
  return { p: h.point.clone(), n };
}
function stick(obj, s, out = PLUSH.len * 0.5) {
  obj.position.copy(s.p).addScaledVector(s.n, out);
  obj.lookAt(s.p.clone().add(s.n));
  return obj;
}

// ---------- features ----------
function eye(kind, r, side) {
  const g = new THREE.Group();
  if (kind === "happy") {
    mesh(new THREE.TorusGeometry(r * 1.05, r * 0.26, 12, 32, Math.PI), gloss(C.ink), g, [0, -r * 0.5, 0], null, [1, 0.9, 0.6]);
    return g;
  }
  mesh(new THREE.SphereGeometry(r, 40, 28), gloss(C.ink), g, null, null, [0.9, 1.12, 0.6]);
  mesh(new THREE.SphereGeometry(r * 0.2, 16, 12), new THREE.MeshBasicMaterial({ color: "#ffffff" }), g, [side * -r * 0.18 + r * 0.28, r * 0.42, r * 0.5]);
  if (kind === "lashes") {
    for (const [dx, dy, a] of [
      [0.55, 1.05, -0.55],
      [0.86, 0.8, -0.95],
    ]) {
      mesh(new THREE.CapsuleGeometry(r * 0.1, r * 0.42, 6, 10), gloss(C.ink), g, [side * dx * r, dy * r, 0], [0, 0, side * a]);
    }
  }
  return g;
}

function mouth(kind, w) {
  const g = new THREE.Group();
  const ink = gloss(C.ink);
  if (kind === "smile" || kind === "calm") {
    const arc = kind === "calm" ? Math.PI * 0.6 : Math.PI * 0.82;
    mesh(new THREE.TorusGeometry(w, w * 0.16, 12, 40, arc), ink, g, null, [0, 0, 1.5 * Math.PI - arc / 2], [1, 1, 0.7]);
  }
  if (kind === "smirk") mesh(new THREE.TorusGeometry(w, w * 0.16, 12, 40, Math.PI * 0.55), ink, g, [w * 0.3, 0, 0], [0, 0, Math.PI * 1.15], [1, 1, 0.7]);
  if (kind === "open" || kind === "teeth") {
    ink.side = THREE.DoubleSide;
    mesh(new THREE.SphereGeometry(w, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), ink, g, null, null, [1, 0.85, 0.35]);
    if (kind === "open") mesh(new THREE.SphereGeometry(w * 0.42, 24, 16), new THREE.MeshStandardMaterial({ color: C.tongue, roughness: 0.5 }), g, [0, -w * 0.52, w * 0.2], null, [1.25, 0.6, 0.3]);
    if (kind === "teeth") mesh(new RoundedBoxGeometry(w * 1.45, w * 0.28, w * 0.14, 2, w * 0.06), gloss(C.white), g, [0, -w * 0.15, w * 0.3]);
  }
  return g;
}

function brow(color, r, len, tilt) {
  const g = new THREE.Group();
  felt(new THREE.CapsuleGeometry(r, len, 8, 16), color, g, null, [0, 0, Math.PI / 2 + tilt]);
  return g;
}
function arch(color, R, tube, arc, tilt = 0) {
  const g = new THREE.Group();
  const inner = new THREE.Group();
  felt(new THREE.TorusGeometry(R, tube, 12, 32, arc), color, inner, [0, -R, 0], [0, 0, Math.PI / 2 - arc / 2]);
  inner.rotation.z = tilt;
  g.add(inner);
  return g;
}

function face(g, body, f) {
  const r = f.eyeR ?? 0.12;
  for (const s of [-1, 1]) {
    const kind = Array.isArray(f.eyes) ? f.eyes[s < 0 ? 0 : 1] : f.eyes;
    g.add(stick(eye(kind, r, s), front(body, s * f.eyeX, f.eyeY)));
  }
  if (f.mouth) g.add(stick(mouth(f.mouth, f.mouthW ?? 0.12), front(body, f.mouthX ?? 0, f.mouthY)));
  if (f.blush) {
    const b = body.userData.blush;
    [-1, 1].forEach((s, i) => b.uBlush.value[i].copy(body.worldToLocal(front(body, s * (f.eyeX + 0.16), f.eyeY - 0.24).p)));
    b.uBlushA.value = f.blush;
    if (f.blushColor) b.uBlushCol.value.set(f.blushColor);
  }
}

// ---------- characters ----------
function mafe() {
  const g = new THREE.Group();
  const body = plush(new THREE.SphereGeometry(0.92, 72, 56), C.sun, g, [0, 1.0, 0], null, [1, 0.96, 0.94]);
  felt(new THREE.SphereGeometry(0.955, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.36), C.hair, g, [0, 1.0, 0], [-0.42, 0, 0.1], [1, 0.97, 0.95]);
  const tail = new THREE.Group();
  const prof = new THREE.SplineCurve(
    [
      [0, 0],
      [0.16, -0.08],
      [0.26, -0.3],
      [0.24, -0.56],
      [0.14, -0.8],
      [0, -0.92],
    ].map(([r, y]) => new THREE.Vector2(r, y)),
  ).getPoints(40);
  felt(new THREE.LatheGeometry(prof, 48), C.hair, tail);
  felt(new THREE.TorusGeometry(0.13, 0.065, 16, 32), C.tomato, tail, [0, -0.04, 0], [Math.PI / 2, 0, 0]);
  tail.position.set(0.74, 1.56, -0.3);
  tail.rotation.set(0.1, 0, 0.5);
  g.add(tail);
  face(g, body, { eyes: "lashes", eyeX: 0.3, eyeY: 1.12, mouth: "open", mouthY: 0.78, mouthW: 0.15, blush: 0.55 });
  return g;
}

function jhonFredy() {
  const g = new THREE.Group();
  const body = plush(new RoundedBoxGeometry(1.7, 1.55, 1.35, 12, 0.52), C.tomato, g, [0, 0.93, 0]);
  face(g, body, { eyes: ["happy", "bead"], eyeX: 0.3, eyeY: 1.08, mouth: "teeth", mouthY: 0.72, mouthW: 0.2 });
  for (const s of [-1, 1]) g.add(stick(brow(C.ink, 0.045, 0.2, s < 0 ? 0.1 : -0.18), front(body, s * 0.31, s < 0 ? 1.32 : 1.4), 0.04));
  // cap worn backwards and off to the side, so the visor shows
  const cap = new THREE.Group();
  felt(new THREE.SphereGeometry(0.8, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), C.cap, cap, null, null, [1, 0.72, 0.92]);
  felt(new THREE.CylinderGeometry(0.52, 0.52, 0.06, 40, 1, false, Math.PI / 2, Math.PI), C.cap, cap, [0, 0.04, -0.66], [0.12, 0, 0], [0.95, 1, 0.95]);
  felt(new THREE.SphereGeometry(0.075, 16, 12), C.cap, cap, [0, 0.58, 0]);
  felt(new RoundedBoxGeometry(0.34, 0.2, 0.04, 2, 0.02), C.white, cap, [0, 0.28, 0.73], [-0.35, 0, 0]);
  cap.position.set(0, 1.56, 0);
  cap.rotation.set(0, -1.15, -0.08);
  g.add(cap);
  return g;
}

function hernando() {
  const g = new THREE.Group();
  const body = plush(new THREE.CapsuleGeometry(0.62, 0.95, 20, 56), C.cobalt, g, [0, 1.19, 0], null, [1, 1, 0.9]);
  face(g, body, { eyes: "bead", eyeR: 0.1, eyeX: 0.25, eyeY: 1.5, mouth: "calm", mouthY: 1.12, mouthW: 0.13 });
  const rimMat = gloss(C.ink);
  for (const s of [-1, 1]) {
    const rim = new THREE.Group();
    mesh(new THREE.TorusGeometry(0.2, 0.026, 12, 48), rimMat, rim);
    const lens = mesh(new THREE.CircleGeometry(0.19, 40), new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.18, roughness: 0.05 }), rim);
    lens.castShadow = false;
    g.add(stick(rim, front(body, s * 0.25, 1.5), 0.12));
    mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 8), rimMat, g, [s * 0.6, 1.53, 0.27], [Math.PI / 2, 0, s * 0.5]);
    g.add(stick(brow(C.grey, 0.055, 0.17, s * 0.2), front(body, s * 0.25, 1.78), 0.06));
    [
      [0.62, 1.55, 0.0, 0.15],
      [0.63, 1.38, 0.08, 0.13],
      [0.58, 1.7, -0.08, 0.12],
    ].forEach(([x, y, z, r]) => felt(new THREE.SphereGeometry(r, 24, 16), C.grey, g, [s * x, y, z]));
  }
  mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 8), rimMat, g, [0, 1.53, 0.68], [0, 0, Math.PI / 2]);
  return g;
}

function yuli() {
  const g = new THREE.Group();
  const body = plush(new THREE.SphereGeometry(0.9, 72, 56), C.mint, g, [0, 0.99, 0], null, [1.04, 0.97, 0.93]);
  face(g, body, { eyes: "bead", eyeX: 0.3, eyeY: 1.04, mouth: "open", mouthY: 0.72, mouthW: 0.16, blush: 0.8, blushColor: "#ff7d70" });
  g.add(stick(brow(C.ink, 0.035, 0.16, 0.05), front(body, -0.3, 1.3), 0.04));
  g.add(stick(brow(C.ink, 0.035, 0.16, -0.35), front(body, 0.31, 1.38), 0.04));
  // curls over the crown
  const R = 0.9;
  for (let i = 0; i < 46; i++) {
    const yN = 1 - (i / 46) * 0.95;
    if (yN < 0.36) continue;
    const rr = Math.sqrt(1 - yN * yN);
    const a = i * 2.39996;
    const x = Math.cos(a) * rr * R * 1.04;
    const z = Math.sin(a) * rr * R * 0.93;
    if (z > 0.35 && yN < 0.62) continue; // keep the forehead clear
    felt(new THREE.SphereGeometry(0.17 + ((i * 37) % 7) * 0.012, 24, 16), C.hair, g, [x, 0.99 + yN * R * 0.97 + 0.02, z]);
  }
  // headset
  mesh(new THREE.TorusGeometry(1.06, 0.045, 12, 64, Math.PI), gloss(C.ink), g, [0, 1.0, -0.05]);
  for (const s of [-1, 1]) felt(new THREE.CylinderGeometry(0.21, 0.21, 0.18, 32), "#2b2d3a", g, [s * 0.98, 1.0, 0.0], [0, 0, Math.PI / 2]);
  const boom = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.02, 0.92, 0.1), new THREE.Vector3(-0.84, 0.64, 0.62), new THREE.Vector3(-0.36, 0.6, 0.9)]);
  mesh(new THREE.TubeGeometry(boom, 32, 0.028, 8), gloss(C.ink), g);
  felt(new THREE.SphereGeometry(0.085, 20, 14), "#2b2d3a", g, [-0.32, 0.6, 0.92]);
  return g;
}

function manuela() {
  const g = new THREE.Group();
  const prof = new THREE.SplineCurve(
    [
      [0.0, 0.12],
      [0.5, 0.13],
      [0.8, 0.32],
      [0.9, 0.62],
      [0.86, 0.95],
      [0.72, 1.28],
      [0.5, 1.52],
      [0.26, 1.66],
      [0.0, 1.7],
    ].map(([r, y]) => new THREE.Vector2(r, y)),
  ).getPoints(60);
  prof[0].x = 0;
  prof[prof.length - 1].x = 0;
  const body = plush(new THREE.LatheGeometry(prof, 80), C.lilac, g, null, null, [1, 1, 0.9]);
  face(g, body, { eyes: "happy", eyeX: 0.26, eyeY: 1.1, mouth: "smirk", mouthY: 0.84, mouthW: 0.12, blush: 0.6 });
  g.add(stick(mesh(new THREE.SphereGeometry(0.03, 12, 8), gloss(C.ink)), front(body, 0.36, 0.8)));
  const beret = new THREE.Group();
  felt(new THREE.SphereGeometry(0.62, 48, 24), C.beret, beret, null, null, [1.1, 0.3, 1.05]);
  felt(new THREE.CylinderGeometry(0.025, 0.035, 0.12, 10), C.beret, beret, [0, 0.22, 0]);
  beret.position.set(0.12, 1.68, -0.02);
  beret.rotation.set(0.05, 0, -0.32);
  g.add(beret);
  return g;
}

function jairo() {
  const g = new THREE.Group();
  const body = plush(new RoundedBoxGeometry(1.72, 1.6, 1.35, 12, 0.48), C.tangerine, g, [0, 0.95, 0]);
  face(g, body, { eyes: "bead", eyeX: 0.32, eyeY: 1.14, mouth: "smile", mouthY: 0.56, mouthW: 0.11 });
  for (const s of [-1, 1]) g.add(stick(arch(C.grey, 0.22, 0.07, 1.5, s * 0.15), front(body, s * 0.33, 1.52), 0.06));
  // big two-lobed mustache with curled-up tips
  const stache = new THREE.Group();
  for (const sd of [-1, 1]) {
    felt(new THREE.SphereGeometry(0.15, 32, 20), C.hair, stache, [sd * 0.15, 0, 0], [0, 0, sd * 0.28], [1.45, 0.75, 0.6]);
    felt(new THREE.SphereGeometry(0.06, 16, 12), C.hair, stache, [sd * 0.33, 0.07, 0]);
  }
  g.add(stick(stache, front(body, 0, 0.8), 0.07));
  // pencil behind the ear
  const pen = new THREE.Group();
  mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.56, 6), gloss(C.pencil), pen);
  mesh(new THREE.ConeGeometry(0.05, 0.12, 6), new THREE.MeshStandardMaterial({ color: C.wood, roughness: 0.8 }), pen, [0, -0.34, 0], [Math.PI, 0, 0]);
  mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.07, 12), gloss("#f08aa0"), pen, [0, 0.3, 0]);
  pen.position.set(0.86, 1.6, 0.0);
  pen.rotation.set(0.25, 0, 0.75);
  g.add(pen);
  return g;
}

function blank() {
  const g = new THREE.Group();
  const body = plush(new RoundedBoxGeometry(1.62, 1.55, 1.3, 12, 0.52), "#eef0f5", g, [0, 0.93, 0]);
  face(g, body, { eyes: "bead", eyeX: 0.3, eyeY: 1.14, mouth: "smile", mouthY: 0.86, mouthW: 0.12 });
  const plus = new THREE.Group();
  mesh(new RoundedBoxGeometry(0.4, 0.13, 0.1, 3, 0.05), gloss(C.tomato), plus);
  mesh(new RoundedBoxGeometry(0.13, 0.4, 0.1, 3, 0.05), gloss(C.tomato), plus);
  g.add(stick(plus, front(body, 0, 0.48), 0.05));
  return g;
}

export const CAST = { mafe, "jhon-fredy": jhonFredy, hernando, yuli, manuela, jairo, blank };

// ---------- stage ----------
export function stage(width, height) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const key = new THREE.DirectionalLight("#fff8ef", 2.7);
  key.position.set(-4.5, 6.5, 5.5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 10;
  key.shadow.blurSamples = 20;
  key.shadow.bias = -0.0005;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 5, bottom: -3, near: 0.5, far: 30 });
  scene.add(key);
  const rim = new THREE.DirectionalLight("#eef3ff", 1.9);
  rim.position.set(5, 3, -5);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight("#ffffff", "#d8dbe6", 0.35));
  return { renderer, scene };
}

export { THREE };
