// Hotcoin "Dot Town": a golden-hour market town, rendered on the GPU. Deterministic: window.setT(t) renders time t.
// Everything is procedural (no outside models, photos or textures). Hotcoin marks come only from official files:
//   coin face + cafe sign: hotcoin-tradfi/public/brand/symbol-official-white.png
//   town hall banner:      hotcoin-tradfi/public/brand/logo-official-white.png (green dot at 258,261 r58 of 2005x328;
//                          painted over so the 3D dot can land in its place)
// Look: each output frame averages SPP sub-frames. Every sub-frame jitters the sub-pixel offset (anti-aliasing), the lens
// position on the aperture disk with a fixed focal plane (true depth of field), the sun direction inside a small cone
// (soft area-light shadows with contact hardening) and the time inside a 180 degree shutter (motion blur), and gets GTAO
// ambient occlusion. Then bloom, Khronos neutral tone mapping, a light grade and film grain.
// URL params: w, h, spp (default 32), fps (default 30)
import * as THREE from 'three';
import {Sky} from 'three/addons/objects/Sky.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// direction-aware haze (warm toward the sun, cool blue-grey away from it), patched into three's fog chunks
THREE.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\nvarying float vFogDepth; varying vec3 vFogW;\n#endif';
THREE.ShaderChunk.fog_vertex = '#ifdef USE_FOG\nvFogDepth = - mvPosition.z; vec4 fogW = vec4( transformed, 1.0 );\n#ifdef USE_INSTANCING\nfogW = instanceMatrix * fogW;\n#endif\nvFogW = ( modelMatrix * fogW ).xyz - cameraPosition;\n#endif';
THREE.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogW; uniform float fogDensity;\n#endif';
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
  vec3 fogD = normalize( vFogW ); float fogS = max( dot( fogD, normalize( vec3( 0.1, 0.19, -0.98 ) ) ), 0.0 );
  vec3 fogC = mix( vec3( 0.42, 0.46, 0.55 ), fogColor, pow( fogS, 3.0 ) * 0.9 + 0.1 );
  float fogFactor = ( 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth ) ) * exp( - max( vFogW.y + cameraPosition.y, 0.0 ) * 0.012 );
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogC, fogFactor );
#endif`;
const P = new URLSearchParams(location.search);
const W = +P.get('w') || 1080, H = +P.get('h') || 1350, ASPECT = W / H;
const SPP = +P.get('spp') || 32, FPS = +P.get('fps') || 30, SHUTTER = 0.5;

// ---------- helpers ----------
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => cl((t - a) / (b - a));
const sm = (v) => { v = cl(v); return v * v * (3 - 2 * v); };
const ease = (v) => { v = cl(v); return v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const eo = (v) => 1 - Math.pow(1 - cl(v), 3);
const lerp = (a, b, k) => a + (b - a) * k;
const bump = (t, a, b) => Math.sin(Math.PI * seg(t, a, b));
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const C = (c) => new THREE.Color(c);
function halton(i, b) { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }
function mono(keys) { // monotone cubic through [t, v] keys (no overshoot)
  const n = keys.length, xs = keys.map((k) => k[0]), ys = keys.map((k) => k[1]), d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else { const h0 = xs[i] - xs[i - 1], h1 = xs[i + 1] - xs[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
  }
  return (t) => {
    if (t <= xs[0]) return ys[0]; if (t >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (t > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], s = (t - xs[i]) / h, s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * ys[i] + (s3 - 2 * s2 + s) * h * m[i] + (-2 * s3 + 3 * s2) * ys[i + 1] + (s3 - s2) * h * m[i + 1];
  };
}
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function ctex(c, srgb = true, rep = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

// ---------- palette ----------
const INK = '#0B0E11', LIME = '#B8F26A', GREEN = '#7EC25A';
const STUCCO = ['#efe7d8', '#e9dfcc', '#f3efe6', '#e2e3d2', '#dfe6d6', '#e8d9c2', '#d9dcc9'];
const ROOFS = ['#5b5f5a', '#4a524d', '#56625a', '#6a6460', '#43504a'];
const SHUTTERS = ['#2f5a3a', '#1f2a26', '#3d6b46', '#8aa58e', '#f0ece2'];
const SUN_DIR = V(0.1, 0.19, -0.98).normalize(); // low golden sun (11 deg) behind the town hall, shining back up the street
const SUN_COL = C('#ffcf98');

// ---------- town layout ----------
const STREET_HALF = 3.6, FACE = 5.5; // street half width, distance from centre line to facades
const cxF = (z) => 2.4 * Math.sin(z / 30), dcx = (z) => 0.08 * Math.cos(z / 30);
function frame(z) { const phi = Math.atan(dcx(z)); return {p: V(cxF(z), 0, z), phi, n: V(Math.cos(phi), 0, -Math.sin(phi))}; }
const Z_START = 62, Z_PLAZA = -62, PX = cxF(Z_PLAZA), FOUNT_Z = -80, HALL_Z = -97; // HALL_Z = town hall facade

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.72;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, ASPECT, 0.08, 9000);
scene.add(camera);
scene.fog = new THREE.FogExp2(new THREE.Color().setRGB(1.25, .92, .66), 0.0048);

// sky (Preetham) + image-based light from the same sky
const sky = new Sky(); sky.scale.setScalar(6000);
{ const u = sky.material.uniforms; u.turbidity.value = 5.5; u.rayleigh.value = 1.6; u.mieCoefficient.value = 0.006; u.mieDirectionalG.value = 0.86; u.sunPosition.value.copy(SUN_DIR); }
scene.add(sky);
{ const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(), s2 = new Sky(); s2.scale.setScalar(1000); s2.material.uniforms = sky.material.uniforms; es.add(s2);
  // warm bounce from the sunlit town below the horizon
  es.add(new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16, 0, Math.PI * 2, Math.PI * .52, Math.PI * .48), new THREE.MeshBasicMaterial({color: C('#8a6a4c').multiplyScalar(.9), side: THREE.BackSide})));
  scene.environment = pm.fromScene(es, 0.02).texture; scene.environmentIntensity = 0.8; }

const sun = new THREE.DirectionalLight(SUN_COL, 5.6);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
sun.shadow.bias = -0.00025; sun.shadow.normalBias = 0.025;
scene.add(sun, sun.target);
const fill = new THREE.HemisphereLight(C('#a9bfdc'), C('#8a6248'), 0.5); scene.add(fill);
// small eye light riding with the camera: a catchlight in the dot's eye and a soft fill on its face
const eyeLight = new THREE.PointLight(C('#fff1dc'), 1.4, 7, 2); camera.add(eyeLight); eyeLight.position.set(.5, .6, 0);

// ---------- procedural textures (UVs are in metres; .repeat sets the tile size) ----------
function plasterTex() {
  const s = 512, c = canvas(s, s), g = c.getContext('2d'); seed = 3;
  g.fillStyle = 'rgb(236,236,236)'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 260; i++) { const x = rnd() * s, y = rnd() * s, r = 10 + rnd() * 60, v = 214 + rnd() * 38, gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${v},${v},${v - 4},.5)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr;
    for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) { g.save(); g.translate(dx, dy); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); } }
  for (let i = 0; i < 30000; i++) { const v = 200 + rnd() * 55; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(rnd() * s, rnd() * s, 1.5, 1.5); }
  // a few hairline cracks and drip stains
  g.strokeStyle = 'rgba(150,140,125,.25)'; g.lineWidth = 1;
  for (let i = 0; i < 8; i++) { let x = rnd() * s, y = rnd() * s; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (rnd() - .5) * 18; y += rnd() * 12; g.lineTo(x, y); } g.stroke(); }
  return c;
}
function tileTex() { // roof tiles, rows run across u, slope runs down v
  const s = 512, c = canvas(s, s), g = c.getContext('2d'); seed = 9;
  g.fillStyle = 'rgb(70,70,70)'; g.fillRect(0, 0, s, s);
  const rh = 32, tw = 42;
  for (let r = 0; r < s / rh; r++) for (let k = -1; k < s / tw + 1; k++) {
    const x = k * tw + (r % 2) * tw / 2, y = r * rh, v = 170 + rnd() * 70, gr = g.createLinearGradient(0, y, 0, y + rh);
    gr.addColorStop(0, `rgb(${v * .75},${v * .75},${v * .75})`); gr.addColorStop(.85, `rgb(${v},${v},${v})`); gr.addColorStop(1, `rgb(${v * .45},${v * .45},${v * .45})`);
    g.fillStyle = gr; g.beginPath(); g.roundRect(x + 1.5, y, tw - 3, rh + 6, [0, 0, 9, 9]); g.fill();
  }
  return c;
}
function stripeTex(a, b, n = 2) { const c = canvas(256, 16), g = c.getContext('2d'); for (let i = 0; i < n * 2; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 256 / (n * 2), 0, 256 / (n * 2) + 1, 16); } return c; }
function slatTex() { const c = canvas(64, 256), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 256);
  for (let y = 0; y < 256; y += 16) { const gr = g.createLinearGradient(0, y, 0, y + 16); gr.addColorStop(0, '#9a9a9a'); gr.addColorStop(.25, '#ffffff'); gr.addColorStop(1, '#bdbdbd'); g.fillStyle = gr; g.fillRect(0, y, 64, 15); g.fillStyle = '#555'; g.fillRect(0, y + 15, 64, 1); }
  g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, 5, 256); g.fillRect(59, 0, 5, 256); return c; }
function woodTex() { const c = canvas(256, 256), g = c.getContext('2d'); seed = 21; g.fillStyle = 'rgb(200,200,200)'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) { const y = rnd() * 256, v = 150 + rnd() * 100; g.strokeStyle = `rgba(${v},${v},${v},.6)`; g.lineWidth = .5 + rnd() * 2; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + (rnd() - .5) * 8, 170, y + (rnd() - .5) * 8, 256, y); g.stroke(); }
  for (let y = 0; y < 256; y += 64) { g.fillStyle = 'rgba(60,60,60,.7)'; g.fillRect(0, y, 256, 2); } return c; }

const T = {};
{ const pl = plasterTex(); T.plaster = ctex(pl); T.plaster.repeat.set(1 / 3, 1 / 3); T.plasterBump = ctex(pl, false); T.plasterBump.repeat.set(1 / 3, 1 / 3);
  const tl = tileTex(); T.tile = ctex(tl); T.tile.repeat.set(1 / 4, 1 / 4); T.tileBump = ctex(tl, false); T.tileBump.repeat.set(1 / 4, 1 / 4);
  T.awning = ctex(stripeTex('#f2ede1', '#3d6b46')); T.awning.repeat.set(1 / .8, 1);
  T.canopy = ctex(stripeTex('#efe8da', '#2f5a3a', 4), true, false);
  T.slat = ctex(slatTex()); T.slat.repeat.set(1 / .5, 1 / 1.2);
  { const c = canvas(128, 256), g = c.getContext('2d'), gr = g.createRadialGradient(64, 60, 10, 64, 120, 190); // warm lamp-lit room seen through glass
    gr.addColorStop(0, '#d98f45'); gr.addColorStop(.5, '#7a4a22'); gr.addColorStop(1, '#2a1a0e'); g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
    g.fillStyle = 'rgba(25,15,8,.75)'; g.fillRect(0, 170, 128, 86); g.fillRect(84, 90, 30, 100); g.fillStyle = 'rgba(245,230,205,.35)'; g.fillRect(0, 0, 20, 256); g.fillRect(108, 0, 20, 256);
    T.interior = ctex(c, true, false); T.interior.repeat.set(1, 1); }
  const wd = woodTex(); T.wood = ctex(wd); T.wood.repeat.set(1 / 1.2, 1 / 1.2); T.woodBump = ctex(wd, false); T.woodBump.repeat.set(1 / 1.2, 1 / 1.2); }

// ---------- materials ----------
const std = (o) => new THREE.MeshStandardMaterial(o), phys = (o) => new THREE.MeshPhysicalMaterial(o);
const MAT = {
  stucco: std({vertexColors: true, map: T.plaster, bumpMap: T.plasterBump, bumpScale: 1.6, roughness: .92}),
  trim: std({color: '#f1ece1', roughness: .75}),
  stone: std({vertexColors: true, map: T.plaster, bumpMap: T.plasterBump, bumpScale: 2.5, roughness: .88}),
  roof: std({vertexColors: true, map: T.tile, bumpMap: T.tileBump, bumpScale: 3, roughness: .78}),
  paint: std({vertexColors: true, roughness: .5, metalness: .05}),
  shutter: std({vertexColors: true, map: T.slat, bumpMap: T.slat, bumpScale: 1.2, roughness: .55}),
  glass: std({color: '#2a3431', roughness: .06, metalness: .9, envMapIntensity: 1.3}),
  glassLit: std({color: '#2a2a26', roughness: .1, metalness: .6, emissive: '#ffffff', emissiveMap: T.interior, emissiveIntensity: .9}),
  iron: std({color: '#1e2422', roughness: .45, metalness: .7}),
  wood: std({vertexColors: true, map: T.wood, bumpMap: T.woodBump, bumpScale: 1.5, roughness: .8}),
  awning: std({map: T.awning, roughness: .85, side: THREE.DoubleSide}),
  canopy: std({map: T.canopy, roughness: .85, side: THREE.DoubleSide}),
  leaf: std({vertexColors: true, roughness: .8}),
  produce: phys({vertexColors: true, roughness: .38, clearcoat: .4, clearcoatRoughness: .4}),
  flag: std({vertexColors: true, roughness: .8, side: THREE.DoubleSide}),
  lamp: std({color: '#2a2219', emissive: '#ffb45e', emissiveIntensity: 3.2, roughness: .3}),
  water: std({color: '#3b5754', roughness: .04, metalness: 1, envMapIntensity: 1.2}),
};

// ---------- geometry builder: everything static is merged per material (a few dozen draw calls total) ----------
const BUCKET = {};
const _o = new THREE.Object3D();
function M(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) { _o.position.set(x, y, z); _o.rotation.set(rx, ry, rz, 'YXZ'); _o.scale.set(sx, sy, sz); _o.updateMatrix(); return _o.matrix.clone(); }
function add(key, geo, m, color = '#ffffff') {
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  const c = C(color), n = g.attributes.position.count, ca = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { ca[i * 3] = c.r; ca[i * 3 + 1] = c.g; ca[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(ca, 3));
  g.applyMatrix4(m); g.groups = [];
  (BUCKET[key] ||= []).push(g);
}
function boxM(w, h, d) { // box with UVs in metres on every face
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0], uv.getY(i) * dims[f][1]); }
  return g;
}
const UBOX = new THREE.BoxGeometry(1, 1, 1);
const box = (key, H, x, y, z, w, h, d, color, ry = 0, rx = 0, rz = 0) => add(key, boxM(w, h, d), H.clone().multiply(M(x, y, z, ry, rx, rz)), color);
const ubox = (key, H, x, y, z, w, h, d, color, ry = 0, rx = 0, rz = 0) => add(key, UBOX, H.clone().multiply(M(x, y, z, ry, rx, rz, w, h, d)), color);
function blob(r, detail, amp, sd) { // lumpy icosphere for foliage
  const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), n = v.clone().normalize();
    const k = 1 + amp * (Math.sin(n.x * 7 + sd) * Math.sin(n.y * 6 + sd * 1.3) * Math.sin(n.z * 8 + sd * .7) + .4 * Math.sin(n.x * 17 + n.z * 13 + sd)); v.setLength(r * k); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}

// ---------- houses ----------
function windowAt(Hm, x, y, D, opt) {
  const ww = opt.ww || 1.0, wh = opt.wh || 1.55, z = D / 2;
  add(rnd() < .14 ? 'glassLit' : 'glass', UBOX, Hm.clone().multiply(M(x, y, z + .01, 0, 0, 0, ww, wh, .05)));
  ubox('trim', Hm, x, y + wh / 2 + .08, z + .08, ww + .3, .16, .16);
  ubox('trim', Hm, x, y - wh / 2 - .045, z + .14, ww + .38, .09, .28);
  for (const s of [-1, 1]) ubox('trim', Hm, x + s * (ww / 2 + .065), y, z + .07, .13, wh, .14);
  ubox('trim', Hm, x, y, z + .045, .05, wh, .05); ubox('trim', Hm, x, y + wh * .18, z + .045, ww, .05, .05);
  if (opt.shutter) for (const s of [-1, 1]) {
    const sw = ww * .5, open = .25 + rnd() * .9; // hinge at the window edge, swung open against the wall
    const hx = x + s * (ww / 2 + .13), m = Hm.clone().multiply(M(hx, y, z + .05, s * open)).multiply(M(s * sw / 2, 0, 0));
    add('shutter', boxM(sw, wh, .045), m, opt.shutter);
  }
  if (opt.flowers) {
    box('paint', Hm, x, y - wh / 2 - .21, z + .2, ww + .12, .22, .26, '#2b3a33');
    for (let i = 0; i < 9; i++) { const fx = x - ww / 2 + (i + .5) * ww / 9, r = .09 + rnd() * .07;
      add('leaf', blob(r, 1, .25, rnd() * 9), Hm.clone().multiply(M(fx, y - wh / 2 - .06 + rnd() * .06, z + .2 + (rnd() - .5) * .1)), pick(['#4f7a36', '#3d6430', '#6c9443']));
      if (rnd() < .7) add('produce', new THREE.SphereGeometry(.035 + rnd() * .025, 8, 6), Hm.clone().multiply(M(fx + (rnd() - .5) * .1, y - wh / 2 + .04 + rnd() * .08, z + .3)), pick(['#f6f1e6', '#f6f1e6', LIME, '#f2d36a', '#f3b9a4'])); }
  }
  if (opt.balcony) {
    box('stone', Hm, x, y - wh / 2 - .08, z + .45, ww + 1.3, .14, .9, '#d8d2c6');
    ubox('iron', Hm, x, y - wh / 2 + .82, z + .88, ww + 1.3, .05, .05);
    for (let k = 0; k <= 12; k++) ubox('iron', Hm, x - (ww + 1.3) / 2 + k * (ww + 1.3) / 12, y - wh / 2 + .4, z + .88, .025, .82, .025);
    for (const s of [-1, 1]) for (let k = 0; k <= 5; k++) ubox('iron', Hm, x + s * (ww + 1.3) / 2, y - wh / 2 + .4, z + .04 + k * .168, .025, .82, .025);
  }
}
function roofGable(Hm, w, D, Ht, col, sideways) {
  const p = .68, ov = .45;
  if (!sideways) { // ridge parallel to the street
    const rise = (D / 2) * Math.tan(p), L = (D / 2 + ov) / Math.cos(p);
    for (const s of [-1, 1]) { const ez = s * (D / 2 + ov), ey = Ht - ov * Math.tan(p), cz = ez / 2, cy = (ey + Ht + rise) / 2 + .08 * Math.cos(p);
      box('roof', Hm, 0, cy, cz, w + .55, .16, L, col, 0, s * p); }
    const sh = new THREE.Shape([new THREE.Vector2(-D / 2, 0), new THREE.Vector2(D / 2, 0), new THREE.Vector2(0, rise)]);
    const eg = new THREE.ExtrudeGeometry(sh, {depth: w, bevelEnabled: false}); eg.rotateY(Math.PI / 2); eg.translate(-w / 2, Ht, 0);
    return {eg, top: Ht + rise};
  }
  const rise = (w / 2) * Math.tan(p), L = (w / 2 + ov) / Math.cos(p);
  for (const s of [-1, 1]) { const ex = s * (w / 2 + ov), ey = Ht - ov * Math.tan(p), cx = ex / 2, cy = (ey + Ht + rise) / 2 + .08 * Math.cos(p);
    box('roof', Hm, cx, cy, 0, D + .6, .16, L, col, s * Math.PI / 2, p); }
  const sh = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, rise)]);
  const eg = new THREE.ExtrudeGeometry(sh, {depth: D, bevelEnabled: false}); eg.translate(0, Ht, -D / 2);
  return {eg, top: Ht + rise, gableFront: rise};
}
function house(Hm, w, D, floors, opt = {}) {
  const col = opt.col || pick(STUCCO), GF = 3.7, FH = 3.05, Ht = GF + FH * (floors - 1) + .45;
  box('stucco', Hm, 0, Ht / 2, 0, w, Ht, D, col);
  box('stone', Hm, 0, .32, 0, w + .06, .64, D + .06, '#bdb4a6');
  for (let f = 1; f < floors; f++) box('trim', Hm, 0, GF + FH * (f - 1) - .02, D / 2 + .06, w + .1, .16, .14);
  box('trim', Hm, 0, Ht - .15, D / 2 + .16, w + .3, .3, .36); box('trim', Hm, 0, Ht - .15, -D / 2 - .16, w + .3, .3, .36);
  const shutCol = rnd() < .65 ? pick(SHUTTERS) : null, flowers = rnd() < .4;
  // ground floor
  if (opt.detail !== false) {
    if (opt.shop) {
      const ww = w * .52, wx = -w * .12;
      add(rnd() < .5 ? 'glassLit' : 'glass', UBOX, Hm.clone().multiply(M(wx, 1.85, D / 2 + .02, 0, 0, 0, ww, 2.2, .06)));
      const pc = pick(['#1f2a26', '#2f5a3a', '#2b3a33', '#f0ece2']);
      box('paint', Hm, wx, 3.05, D / 2 + .1, ww + .34, .2, .2, pc); box('paint', Hm, wx, .7, D / 2 + .12, ww + .34, .16, .24, pc);
      for (const s of [-1, 1]) box('paint', Hm, wx + s * (ww / 2 + .1), 1.85, D / 2 + .08, .2, 2.5, .16, pc);
      ubox('paint', Hm, wx, 1.85, D / 2 + .05, .06, 2.2, .06, pc);
      box('paint', Hm, w * .32, 1.25, D / 2 + .04, 1.05, 2.5, .08, pc);
      box('trim', Hm, w * .32, 2.6, D / 2 + .08, 1.35, .16, .16);
      box('paint', Hm, -w * .05, 3.42, D / 2 + .06, w * .78, .42, .08, pc); // blank fascia board
      if (opt.awning !== false && rnd() < .8) {
        const aw = w * .8, al = 1.55, sl = .42, ax = -w * .05;
        const m = Hm.clone().multiply(M(ax, 3.12 - Math.sin(sl) * al / 2, D / 2 + Math.cos(sl) * al / 2, 0, sl));
        add('awning', boxM(aw, .03, al), m);
        add('awning', boxM(aw, .26, .02), Hm.clone().multiply(M(ax, 3.12 - Math.sin(sl) * al - .12, D / 2 + Math.cos(sl) * al)));
        for (const s of [-1, 1]) ubox('iron', Hm, ax + s * aw / 2, 3.12 - Math.sin(sl) * al / 2, D / 2 + Math.cos(sl) * al / 2, .02, .02, al, '#ffffff', 0, sl);
      }
    } else {
      box('paint', Hm, 0, 1.25, D / 2 + .04, 1.1, 2.5, .08, pick(['#1f2a26', '#2f5a3a', '#5a4632']));
      box('trim', Hm, 0, 2.62, D / 2 + .1, 1.5, .2, .2);
      for (const s of [-1, 1]) if (w > 5.5) windowAt(Hm, s * w * .3, 1.95, D, {ww: .9, wh: 1.5, shutter: shutCol});
    }
    // upper floors
    const n = Math.max(1, Math.floor((w - .8) / 2.05));
    for (let f = 1; f < floors; f++) for (let i = 0; i < n; i++) {
      const x = -w / 2 + (i + .5) * w / n, y = GF + FH * (f - 1) + 1.45;
      windowAt(Hm, x, y, D, {shutter: shutCol, flowers: flowers && f === 1 + (i % 2), balcony: f === 1 && n >= 3 && i === Math.floor(n / 2) && opt.balcony !== false && rnd() < .5});
    }
    ubox('iron', Hm, w / 2 - .12, Ht / 2, D / 2 + .1, .09, Ht, .09); // downpipe
  } else {
    const n = Math.max(1, Math.floor((w - .8) / 2.05));
    for (let f = 1; f < floors; f++) for (let i = 0; i < n; i++) add(rnd() < .12 ? 'glassLit' : 'glass', UBOX, Hm.clone().multiply(M(-w / 2 + (i + .5) * w / n, GF + FH * (f - 1) + 1.45, D / 2 + .01, 0, 0, 0, 1, 1.5, .05)));
  }
  const sideways = opt.sideways ?? rnd() < .28, rc = pick(ROOFS);
  const r = roofGable(Hm, w, D, Ht, rc, sideways);
  add('stucco', r.eg, Hm, col);
  if (sideways && opt.detail !== false) { add('glass', new THREE.CylinderGeometry(.42, .42, .06, 24).rotateX(Math.PI / 2), Hm.clone().multiply(M(0, Ht + r.gableFront * .42, D / 2 + .02)));
    add('trim', new THREE.TorusGeometry(.45, .06, 8, 24), Hm.clone().multiply(M(0, Ht + r.gableFront * .42, D / 2 + .03))); }
  if (rnd() < .75) { const cx = (rnd() - .5) * w * .6, cz = sideways ? (rnd() - .5) * D * .5 : -D / 4, top = r.top;
    box('stucco', Hm, cx, top - .4, cz, .7, 2.2, .7, col); box('roof', Hm, cx, top + .75, cz, .92, .12, .92, rc); ubox('iron', Hm, cx, top + 1, cz, .18, .4, .18); }
  return Ht;
}
function streetHouse(z, side, w, D, floors, opt) {
  const fr = frame(z), pos = fr.p.clone().addScaledVector(fr.n, side * (FACE + D / 2));
  const Hm = M(pos.x, 0, pos.z, (side < 0 ? Math.PI / 2 : -Math.PI / 2) + fr.phi);
  return house(Hm, w, D, floors, opt);
}
seed = 5;
const ALLEYS = [];
for (const side of [-1, 1]) {
  let z = Z_START;
  while (z > Z_PLAZA + 4) {
    const w = 5.2 + rnd() * 4.2, zc = z - w / 2;
    if (zc - w / 2 < Z_PLAZA) break;
    const market = zc < 18 && zc > -14;
    streetHouse(zc, side, w, 9, 2 + Math.floor(rnd() * 2.6), {shop: market || rnd() < .45});
    // back row for the rooftop views
    streetHouse(zc + (rnd() - .5) * 2, side, w + rnd() * 2, 8, 2 + Math.floor(rnd() * 3), {detail: false, sideways: rnd() < .5, shop: false});
    if (rnd() < .3) { const gap = 1.3 + rnd() * 1.6; ALLEYS.push([side, z - w - gap / 2]); z -= w + gap; } else z -= w + .04;
  }
}
// rows behind the back row: rooftops all the way to the fields
for (const side of [-1, 1]) for (let z = Z_START + 10; z > Z_PLAZA - 30; z -= 7 + rnd() * 4) {
  const fr = frame(z), off = FACE + 9 + 8 + 1.5 + 8 * rnd(), pos = fr.p.clone().addScaledVector(fr.n, side * (off + 5));
  house(M(pos.x, 0, pos.z, (side < 0 ? Math.PI / 2 : -Math.PI / 2) + fr.phi + (rnd() - .5) * .3), 6 + rnd() * 4, 9, 2 + Math.floor(rnd() * 3), {detail: false});
}

// plaza: houses on three sides, town hall at the end
const PLAZA_HW = 21;
seed = 41;
for (const side of [-1, 1]) for (let z = Z_PLAZA - 2; z > HALL_Z - 1; ) { const w = 6 + rnd() * 3.5, zc = z - w / 2;
  house(M(PX + side * (PLAZA_HW + 4.5), 0, zc, side < 0 ? Math.PI / 2 : -Math.PI / 2), w, 9, 3 + Math.floor(rnd() * 2), {shop: rnd() < .6}); z -= w + .05; }
for (const side of [-1, 1]) for (let x = 5; x < PLAZA_HW + 9; ) { const w = 6 + rnd() * 3, xc = x + w / 2;
  if (xc + w / 2 > PLAZA_HW + 9.2) break;
  house(M(PX + side * xc, 0, Z_PLAZA - 4.5 + 9, Math.PI), w, 9, 3, {shop: rnd() < .5}); x += w + .05; }

// town hall
const HALL = {w: 28, h: 13.5, d: 14, tower: 7.5, towerTop: 30};
const BANNER = {w: 13, h: 13 * 328 / 2005 * 1.55, y: 9.25};
{
  const Hm = M(PX, 0, HALL_Z - HALL.d / 2), D = HALL.d, w = HALL.w, h = HALL.h;
  box('stucco', Hm, 0, h / 2, 0, w, h, D, '#efe9dc');
  box('stone', Hm, 0, .6, 0, w + .2, 1.2, D + .2, '#c9c0b2');
  for (let i = 0; i < 5; i++) box('stone', Hm, 0, .1 + i * .16, D / 2 + .5 + (4 - i) * .38, 9 + (4 - i) * .8, .2, .38 * (i + 1), '#d2cabd'); // steps
  box('trim', Hm, 0, 5.1, D / 2 + .08, w + .2, .26, .2); box('trim', Hm, 0, h - .2, D / 2 + .25, w + .5, .45, .55);
  for (let i = 0; i < 8; i++) { const x = -w / 2 + 1.75 + i * (w - 3.5) / 7; box('trim', Hm, x, h / 2 + .3, D / 2 + .12, .7, h - 1.4, .25); } // pilasters
  for (let i = 0; i < 7; i++) { const x = -w / 2 + 1.75 + (i + .5) * (w - 3.5) / 7;
    for (const [y, wh] of [[2.6, 2.6], [8.1, 2.4]]) { if (y < 5 && Math.abs(x) < 2) continue;
      add('glass', UBOX, Hm.clone().multiply(M(x, y, D / 2 + .02, 0, 0, 0, 1.4, wh, .05)));
      add('glass', new THREE.CylinderGeometry(.7, .7, .05, 24, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), Hm.clone().multiply(M(x, y + wh / 2, D / 2 + .02)));
      add('trim', new THREE.TorusGeometry(.78, .1, 8, 24, Math.PI), Hm.clone().multiply(M(x, y + wh / 2, D / 2 + .08)));
      ubox('trim', Hm, x, y - wh / 2 - .06, D / 2 + .14, 1.8, .12, .3); } }
  box('paint', Hm, 0, 2.2, D / 2 + .05, 2.6, 4.2, .1, '#1f2a26'); // doors
  add('trim', new THREE.TorusGeometry(1.45, .16, 8, 24, Math.PI), Hm.clone().multiply(M(0, 4.3, D / 2 + .1)));
  // pediment
  const sh = new THREE.Shape([new THREE.Vector2(-9, 0), new THREE.Vector2(9, 0), new THREE.Vector2(0, 3.2)]);
  add('stucco', new THREE.ExtrudeGeometry(sh, {depth: 1, bevelEnabled: false}), Hm.clone().multiply(M(0, h, D / 2 - .7)), '#efe9dc');
  box('roof', Hm, 0, h + .2, -1, w, .4, D - 1.6, '#4a524d');
  // clock tower
  const tw = HALL.tower, tz = -1.5;
  box('stucco', Hm, 0, h + 7, tz, tw, 14, tw, '#ece4d4');
  box('trim', Hm, 0, h + 14.2, tz, tw + .6, .5, tw + .6);
  for (const s of [-1, 1]) for (const ax of [0, 1]) { const m = Hm.clone().multiply(M(0, 0, tz)).multiply(M(0, 0, 0, ax * Math.PI / 2)); ubox('trim', m, s * (tw / 2 + .05), h + 7, 0, .5, 14, .5); }
  add('roof', new THREE.ConeGeometry(tw * .78, 6.5, 4, 1).rotateY(Math.PI / 4), Hm.clone().multiply(M(0, h + 14.45 + 3.25, tz)), '#43504a');
  ubox('iron', Hm, 0, h + 21.2, tz, .12, 2, .12);
  for (const s of [-1, 1]) { // wall lanterns either side of the door
    ubox('iron', Hm, s * 2.25, 3.3, D / 2 + .25, .06, .06, .5); ubox('iron', Hm, s * 2.25, 3.05, D / 2 + .48, .05, .5, .05);
    add('lamp', new THREE.CylinderGeometry(.17, .13, .5, 6), Hm.clone().multiply(M(s * 2.25, 2.6, D / 2 + .48)));
    add('iron', new THREE.ConeGeometry(.24, .2, 6), Hm.clone().multiply(M(s * 2.25, 2.95, D / 2 + .48))); }
  for (const s of [-1, 1]) { // flag poles on the cornice, cloth in ink and lime
    add('iron', new THREE.CylinderGeometry(.045, .06, 4.6, 8), Hm.clone().multiply(M(s * 11.2, h + 2.3, D / 2 - .2)));
    add('trim', new THREE.SphereGeometry(.1, 10, 8), Hm.clone().multiply(M(s * 11.2, h + 4.65, D / 2 - .2)));
    const fg = new THREE.PlaneGeometry(2.3, 1.4, 20, 6), fp = fg.attributes.position;
    for (let i = 0; i < fp.count; i++) { const u = (fp.getX(i) + 1.15) / 2.3; fp.setZ(i, .22 * u * Math.sin(u * 5.5 + s)); fp.setY(i, fp.getY(i) - .25 * u * u); }
    fg.computeVertexNormals(); fg.translate(1.15, 0, 0);
    add('flag', fg, Hm.clone().multiply(M(s * 11.2, h + 3.8, D / 2 - .2, s < 0 ? Math.PI * .15 : Math.PI * .85)), s < 0 ? INK : LIME); }
}
// warm uplights washing the banner and facade (the hall stands against the low sun)
for (const s of [-1, 1]) {
  const sp = new THREE.SpotLight(C('#ffc683'), 170, 32, .55, .85, 2); sp.position.set(PX + s * 5.5, .35, HALL_Z + 5.5); sp.target.position.set(PX + s * 2.8, BANNER.y + .3, HALL_Z); scene.add(sp, sp.target);
  const fx = new THREE.Mesh(new THREE.BoxGeometry(.5, .3, .4), MAT.iron); fx.position.set(PX + s * 5.5, .15, HALL_Z + 5.5); fx.lookAt(sp.target.position); scene.add(fx);
}
// clock face (canvas) and banner (official logo, dot painted over)
const clockC = canvas(512, 512);
{ const g = clockC.getContext('2d'); g.fillStyle = '#f4f0e6'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.stroke();
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r0 = i % 5 ? 214 : 190; g.lineWidth = i % 5 ? 4 : 12; g.beginPath(); g.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); g.lineTo(256 + Math.sin(a) * 226, 256 - Math.cos(a) * 226); g.stroke(); } }
const clockMat = std({map: ctex(clockC, true, false), roughness: .5});
const clock = new THREE.Mesh(new THREE.CircleGeometry(2.4, 64), clockMat);
clock.position.set(PX, HALL.h + 9.5, HALL_Z - 1.5 - HALL.d / 2 + HALL.tower / 2 + .06); scene.add(clock);
const handMat = std({color: INK, roughness: .4, metalness: .3}), hands = [];
for (const [len, wd] of [[1.45, .16], [2.0, .1]]) { const g = new THREE.BoxGeometry(wd, len, .05); g.translate(0, len / 2 - .2, 0); const m = new THREE.Mesh(g, handMat); m.position.copy(clock.position).add(V(0, 0, .06 + hands.length * .04)); m.castShadow = true; scene.add(m); hands.push(m); }

let bannerMesh, BANNER_DOT; // world position of the logo dot on the banner
async function buildBanner() {
  const img = await loadImg('/hotcoin-tradfi/public/brand/logo-official-white.png');
  const cw = 2048, ch = Math.round(cw * BANNER.h / BANNER.w), c = canvas(cw, ch), g = c.getContext('2d');
  g.fillStyle = INK; g.fillRect(0, 0, cw, ch);
  const lw = cw * .8, lh = lw * 328 / 2005, lx = (cw - lw) / 2, ly = (ch - lh) / 2;
  g.drawImage(img, lx, ly, lw, lh);
  const dx = lx + lw * 258.5 / 2005, dy = ly + lh * 261 / 328, dr = lw * 60 / 2005;
  g.fillStyle = INK; g.beginPath(); g.arc(dx, dy, dr * 1.06, 0, 7); g.fill(); // the 3D dot fills this spot at the end
  g.strokeStyle = 'rgba(184,242,106,.0)'; // (no outline)
  const fabric = std({map: ctex(c, true, false), roughness: .9, side: THREE.DoubleSide});
  const geo = new THREE.PlaneGeometry(BANNER.w, BANNER.h, 40, 8), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, .05 * Math.sin(p.getX(i) * 1.4) * (.5 - p.getY(i) / BANNER.h)); geo.computeVertexNormals();
  bannerMesh = new THREE.Mesh(geo, fabric); bannerMesh.position.set(PX, BANNER.y, HALL_Z + .5); bannerMesh.castShadow = bannerMesh.receiveShadow = true; scene.add(bannerMesh);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, BANNER.w + .6, 12).rotateZ(Math.PI / 2), MAT.iron); rod.position.set(PX, BANNER.y + BANNER.h / 2 + .05, HALL_Z + .54); scene.add(rod);
  BANNER_DOT = V(PX - BANNER.w / 2 + BANNER.w * dx / cw, BANNER.y + BANNER.h / 2 - BANNER.h * dy / ch, HALL_Z + .5);
  BANNER.dotR = BANNER.w * dr / cw;
}

// ---------- street furniture, market, bunting ----------
seed = 61;
// sidewalks and curbs
for (const side of [-1, 1]) for (let z = Z_START; z > Z_PLAZA; z -= .95) {
  const fr = frame(z - .475), Hm = M(fr.p.x, 0, fr.p.z, fr.phi);
  box('stone', Hm, side * (STREET_HALF + .1), .09, 0, .22, .18, .95, '#cfc6b6');
  for (const o of [.45, 1.4]) box('stone', Hm, side * (STREET_HALF + .25 + o), .06, 0, .92, .12, .9, pick(['#c7beb0', '#bfb5a6', '#cdc5b8']));
}
// lamps
function lamp(x, z, ry) {
  const Hm = M(x, 0, z, ry);
  add('iron', new THREE.CylinderGeometry(.06, .1, 3.8, 10), Hm.clone().multiply(M(0, 1.9, 0)));
  add('iron', new THREE.CylinderGeometry(.16, .2, .4, 10), Hm.clone().multiply(M(0, .2, 0)));
  add('iron', new THREE.ConeGeometry(.28, .22, 4).rotateY(Math.PI / 4), Hm.clone().multiply(M(0, 4.25, 0)));
  add('lamp', new THREE.CylinderGeometry(.16, .12, .45, 4).rotateY(Math.PI / 4), Hm.clone().multiply(M(0, 3.95, 0)));
}
for (const side of [-1, 1]) for (let z = Z_START - 6 + (side > 0 ? 7 : 0); z > Z_PLAZA + 2; z -= 14) { const fr = frame(z), p = fr.p.clone().addScaledVector(fr.n, side * (STREET_HALF + .45)); lamp(p.x, p.z, 0); }
// market stalls along the market stretch
const STALLS = [];
function stall(z, side, kind) {
  const fr = frame(z), p = fr.p.clone().addScaledVector(fr.n, side * (STREET_HALF - .95));
  const Hm = M(p.x, 0, p.z, (side < 0 ? Math.PI / 2 : -Math.PI / 2) + fr.phi); // local +z faces the street centre
  const L = 2.3, Dd = .95, th = .92;
  box('wood', Hm, 0, th, 0, L, .07, Dd, '#a98a68');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box('wood', Hm, sx * (L / 2 - .08), th / 2, sz * (Dd / 2 - .08), .07, th, .07, '#7d6248');
  box('wood', Hm, 0, .25, 0, L - .1, .04, Dd - .1, '#8a6e52');
  // crates tilted to the front, filled with produce
  const kinds = [['#8fc04a', '#7fb03c', '#a3cf5a'], ['#efe4c8', '#e6d8b5'], ['#e8c547', '#f0d35e'], ['#b8c25a', '#a7b54c'], ['#e98c33', '#f09a3f'], ['#3d6b2e', '#557f36']];
  for (let i = 0; i < 3; i++) {
    const cx = -L / 2 + .4 + i * (L - .8) / 2, cm = Hm.clone().multiply(M(cx, th + .14, .05, 0, .28));
    const kc = kinds[(kind + i) % kinds.length];
    box('wood', cm, 0, -.07, 0, .66, .05, .5, '#b59572');
    for (const s of [-1, 1]) { box('wood', cm, s * .32, 0, 0, .03, .18, .5, '#9c7d5c'); box('wood', cm, 0, 0, s * .24, .66, .18, .03, '#9c7d5c'); }
    for (let a = 0; a < 6; a++) for (let b = 0; b < 5; b++) { const r = .045 + rnd() * .012;
      add('produce', new THREE.SphereGeometry(r, 12, 9), cm.clone().multiply(M(-.26 + a * .104 + (rnd() - .5) * .02, -.02 + r + rnd() * .03, -.19 + b * .095 + (rnd() - .5) * .02, rnd() * 6, 0, 0, 1, .92, 1)), pick(kc)); }
  }
  // striped canopy on four poles, sloping to the front
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add('wood', new THREE.CylinderGeometry(.03, .03, sz > 0 ? 2.15 : 2.5, 8), Hm.clone().multiply(M(sx * (L / 2 + .05), (sz > 0 ? 2.15 : 2.5) / 2, sz * (Dd / 2 + .1))), '#6d553e');
  const cg = new THREE.PlaneGeometry(L + .4, Dd + .7, 16, 6), cp = cg.attributes.position;
  for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i); cp.setZ(i, -.08 * Math.cos(Math.PI * x / (L + .4)) - .02 * Math.cos(Math.PI * y / (Dd + .7))); }
  cg.computeVertexNormals(); cg.rotateX(-Math.PI / 2);
  add('canopy', cg, Hm.clone().multiply(M(0, 2.36, 0, 0, Math.atan2(.35, Dd + .2))));
  // crates, baskets and a barrel around the stall
  for (let i = 0; i < 2; i++) box('wood', Hm, (rnd() - .5) * 1.8, .2, -Dd / 2 - .35 + (rnd() - .5) * .2, .55, .4, .45, pick(['#a3835f', '#8d7152']), (rnd() - .5) * .4);
  if (rnd() < .6) { const bx = (rnd() < .5 ? -1 : 1) * (L / 2 + .45); add('wood', new THREE.CylinderGeometry(.3, .27, .8, 18), Hm.clone().multiply(M(bx, .4, .1)), '#7a5c40');
    for (const y of [.15, .65]) add('iron', new THREE.TorusGeometry(.295, .018, 6, 24).rotateX(Math.PI / 2), Hm.clone().multiply(M(bx, y, .1))); }
  STALLS.push(p);
}
seed = 73;
for (let z = 16, k = 0; z > -14; z -= 3.4 + rnd() * 1.2, k++) stall(z, k % 2 ? 1 : -1, k);
for (let z = 13.5, k = 3; z > -12; z -= 4.6 + rnd() * 1.4, k++) if (rnd() < .7) stall(z, k % 2 ? -1 : 1, k);
// planters with little trees
function tree(x, z, s = 1, potted = false) {
  const Hm = M(x, 0, z, rnd() * 6, 0, 0, s, s, s);
  if (potted) { add('stone', new THREE.CylinderGeometry(.42, .32, .6, 20), Hm.clone().multiply(M(0, .3, 0)), '#b98d70'); }
  add('wood', new THREE.CylinderGeometry(.08, .14, potted ? 1.6 : 3.2, 8), Hm.clone().multiply(M(0, potted ? 1 : 1.6, 0)), '#6b5a48');
  const cy = potted ? 2.0 : 4.6, n = potted ? 3 : 9, R = potted ? .55 : 1.5;
  for (let i = 0; i < n; i++) { const a = rnd() * 6.28, rr = i ? R * (.4 + rnd() * .5) : 0;
    add('leaf', blob(R * (.55 + rnd() * .3), 2, .22, rnd() * 9), Hm.clone().multiply(M(Math.cos(a) * rr, cy + (rnd() - .3) * R * .8, Math.sin(a) * rr)), pick(['#4d7434', '#5d8a3c', '#3f6230', '#6f9944'])); }
}
seed = 83;
for (const side of [-1, 1]) for (let z = 40 + side * 3; z > Z_PLAZA + 4; z -= 11 + rnd() * 6) { if (z < 19 && z > -15) continue; const fr = frame(z), p = fr.p.clone().addScaledVector(fr.n, side * (STREET_HALF + 1.4)); tree(p.x, p.z, .9 + rnd() * .2, true); }
for (const [dx, dz] of [[-14, -66], [14, -66], [-14, -91], [14, -91], [-11.5, -79], [11.5, -79]]) tree(PX + dx, dz, 1 + rnd() * .2);
// benches in the plaza
for (const [dx, dz, ry] of [[-7, -73, Math.PI / 2], [7, -73, -Math.PI / 2], [-7, -87, Math.PI / 2], [7, -87, -Math.PI / 2]]) {
  const Hm = M(PX + dx, 0, dz, ry);
  for (let k = 0; k < 3; k++) box('wood', Hm, 0, .46, -.15 + k * .16, 1.8, .05, .12, '#8a6a4c');
  for (let k = 0; k < 2; k++) box('wood', Hm, 0, .7 + k * .14, -.28, 1.8, .1, .04, '#8a6a4c', 0, -.2);
  for (const s of [-1, 1]) ubox('iron', Hm, s * .78, .3, 0, .06, .6, .5);
}
// plaza dressing: cafe terrace with striped umbrellas, flower beds round the trees, lamps, bollards
seed = 191;
T.umbrella = ctex(stripeTex('#f2ede1', '#2f5a3a', 8), true, false);
MAT.umbrella = std({map: T.umbrella, roughness: .85, side: THREE.DoubleSide});
function chair(Hm, x, z, ry) { const m = Hm.clone().multiply(M(x, 0, z, ry));
  box('paint', m, 0, .46, 0, .42, .035, .4, '#1f2a26'); box('paint', m, 0, .72, -.19, .42, .38, .03, '#1f2a26', 0, -.08);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) ubox('iron', m, sx * .18, .23, sz * .17, .025, .46, .025); }
for (const side of [-1, 1]) for (let z = Z_PLAZA - 5.5; z > HALL_Z + 6; z -= 4.4) {
  const x = PX + side * (PLAZA_HW - 3.2), Hm = M(x, 0, z);
  add('stone', new THREE.CylinderGeometry(.38, .38, .035, 28), Hm.clone().multiply(M(0, .75, 0)), '#ede9e1');
  add('iron', new THREE.CylinderGeometry(.035, .035, .72, 8), Hm.clone().multiply(M(0, .38, 0))); add('iron', new THREE.CylinderGeometry(.22, .25, .04, 16), Hm.clone().multiply(M(0, .02, 0)));
  const nc = 2 + Math.floor(rnd() * 2); for (let c = 0; c < nc; c++) { const a = c / nc * Math.PI * 2 + rnd(); chair(Hm, Math.sin(a) * .62, Math.cos(a) * .62, a + Math.PI); }
  add('produce', new THREE.CylinderGeometry(.04, .035, .12, 10), Hm.clone().multiply(M(.1, .83, -.05)), '#f4f1ea'); // cup
  if (side > 0 || rnd() < .5) { add('iron', new THREE.CylinderGeometry(.025, .025, 2.5, 8), Hm.clone().multiply(M(0, 1.25, 0)));
    add('umbrella', new THREE.ConeGeometry(1.45, .45, 16, 1, true), Hm.clone().multiply(M(0, 2.45, 0, rnd())));
    add('umbrella', new THREE.CylinderGeometry(1.45, 1.45, .14, 16, 1, true), Hm.clone().multiply(M(0, 2.16, 0))); }
}
function flowerBed(x, z, r) { const Hm = M(x, 0, z);
  add('stone', new THREE.LatheGeometry([new THREE.Vector2(r, 0), new THREE.Vector2(r + .18, 0), new THREE.Vector2(r + .18, .4), new THREE.Vector2(r, .42)], 40), Hm, '#d6cdbf');
  add('leaf', new THREE.CylinderGeometry(r, r, .3, 32), Hm.clone().multiply(M(0, .2, 0)), '#3d3226');
  const n = Math.floor(r * r * 16); for (let i = 0; i < n; i++) { const a = rnd() * 6.28, rr = Math.sqrt(rnd()) * (r - .15), px = Math.cos(a) * rr, pz = Math.sin(a) * rr;
    if (rr < .35) continue; add('leaf', blob(.13 + rnd() * .1, 1, .3, rnd() * 9), Hm.clone().multiply(M(px, .38 + rnd() * .1, pz)), pick(['#4f7a36', '#3d6430', '#6c9443', '#5b8a3c']));
    if (rnd() < .65) add('produce', new THREE.SphereGeometry(.045 + rnd() * .03, 8, 6), Hm.clone().multiply(M(px + (rnd() - .5) * .12, .55 + rnd() * .1, pz + (rnd() - .5) * .12)), pick(['#f6f1e6', '#f6f1e6', LIME, '#f2d36a', '#f3c1ae', '#ffffff'])); } }
for (const [dx, dz] of [[-14, -66], [14, -66], [-14, -91], [14, -91], [-11.5, -79], [11.5, -79]]) flowerBed(PX + dx, dz, 1.35);
for (const [dx, dz] of [[-9, -64], [9, -64], [-9, -95], [9, -95]]) lamp(PX + dx, dz, 0);
for (let i = -3; i <= 3; i++) { if (Math.abs(i) < 2) continue; const b = M(PX + i * 1.6, 0, Z_PLAZA - .4);
  add('iron', new THREE.CylinderGeometry(.09, .11, .8, 12), b.clone().multiply(M(0, .4, 0))); add('iron', new THREE.SphereGeometry(.1, 12, 8), b.clone().multiply(M(0, .82, 0))); }
// fountain
{
  const Hm = M(PX, 0, FOUNT_Z);
  const ring = [new THREE.Vector2(3.2, 0), new THREE.Vector2(3.45, 0), new THREE.Vector2(3.45, .55), new THREE.Vector2(3.6, .6), new THREE.Vector2(3.6, .72), new THREE.Vector2(3.1, .72), new THREE.Vector2(3.1, .1)];
  add('stone', new THREE.LatheGeometry(ring, 64), Hm, '#d6cdbf');
  const ped = [new THREE.Vector2(0, 0), new THREE.Vector2(.7, 0), new THREE.Vector2(.55, .3), new THREE.Vector2(.32, .5), new THREE.Vector2(.26, 1.6), new THREE.Vector2(.4, 1.75), new THREE.Vector2(1.25, 1.9), new THREE.Vector2(1.35, 2.05), new THREE.Vector2(1.2, 2.1), new THREE.Vector2(.3, 2.15), new THREE.Vector2(.18, 2.6), new THREE.Vector2(.3, 2.75), new THREE.Vector2(.12, 3.1), new THREE.Vector2(0, 3.15)];
  add('stone', new THREE.LatheGeometry(ped, 48), Hm, '#ddd5c8');
  add('water', new THREE.CircleGeometry(3.12, 64).rotateX(-Math.PI / 2), Hm.clone().multiply(M(0, .52, 0)));
  add('water', new THREE.CircleGeometry(1.2, 48).rotateX(-Math.PI / 2), Hm.clone().multiply(M(0, 2.06, 0)));
}
// cafe sign with the official Hotcoin symbol (hung on the first sunlit house in the market)
let signDisc;
async function buildSign() {
  const img = await loadImg('/hotcoin-tradfi/public/brand/symbol-official-white.png');
  const c = canvas(512, 512), g = c.getContext('2d');
  g.fillStyle = INK; g.beginPath(); g.arc(256, 256, 256, 0, 7); g.fill();
  g.drawImage(img, 256 - 150, 256 - 150, 300, 300);
  const m = std({map: ctex(c, true, false), roughness: .45, metalness: .1});
  const z = 9.6, fr = frame(z), p = fr.p.clone().addScaledVector(fr.n, FACE - .95);
  const grp = new THREE.Group(); grp.position.set(p.x, 4.35, p.z); grp.rotation.y = fr.phi;
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .05, 48).rotateX(Math.PI / 2).rotateY(Math.PI / 2), [MAT.iron, m, m]);
  disc.position.y = -.5; grp.add(disc);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, .05, .05), MAT.iron); arm.position.set(.45, 0, 0); grp.add(arm);
  for (const s of [-1, 1]) { const ch = new THREE.Mesh(new THREE.BoxGeometry(.015, .07, .015), MAT.iron); ch.position.set(0, -.04, 0); grp.add(ch); }
  grp.traverse((o) => { o.castShadow = o.receiveShadow = true; }); scene.add(grp); signDisc = grp;
}
// bunting across the street
{
  const flagCols = [INK, LIME, '#f4f0e6', GREEN, '#f4f0e6'];
  seed = 97;
  for (let z = 30, k = 0; z > Z_PLAZA + 2; z -= 7.5 + rnd() * 3, k++) {
    const fr = frame(z), y0 = 6.6 + rnd() * 1.3, y1 = 6.6 + rnd() * 1.3, sag = .9 + rnd() * .5;
    const A = fr.p.clone().addScaledVector(fr.n, -FACE + .05).setY(y0), B = fr.p.clone().addScaledVector(fr.n, FACE - .05).setY(y1);
    const pt = (u) => A.clone().lerp(B, u).add(V(0, -sag * 4 * u * (1 - u), 0));
    const N = 40; for (let i = 0; i < N; i++) { const a = pt(i / N), b = pt((i + 1) / N), mid = a.clone().add(b).multiplyScalar(.5), len = a.distanceTo(b);
      const g = new THREE.CylinderGeometry(.008, .008, len, 4); g.rotateZ(Math.PI / 2); const q = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), b.clone().sub(a).normalize());
      const m = new THREE.Matrix4().compose(mid, q, V(1, 1, 1)); add('iron', g, m); }
    const span = A.distanceTo(B), nf = Math.floor(span / .5);
    for (let i = 1; i < nf; i++) { const u = i / nf, p = pt(u), d = B.clone().sub(A).normalize();
      const fg = new THREE.BufferGeometry().setFromPoints([V(-.17, 0, 0), V(.17, 0, 0), V(0, -.42, 0)]); fg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, .5, 0], 2)); fg.computeVertexNormals();
      const yaw = Math.atan2(-d.z, d.x), m = new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * .25 - .05, yaw, (rnd() - .5) * .1, 'YXZ')), V(1, 1, 1));
      add('flag', fg, m, flagCols[(i + k) % flagCols.length]); }
  }
}

// ---------- ground: cobbles (instanced), grout, fields ----------
{
  const grout = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), std({color: '#5f574e', roughness: .95}));
  grout.position.set(0, -.005, -20); grout.receiveShadow = true; scene.add(grout);
  const fields = new THREE.Mesh(new THREE.CircleGeometry(3000, 64).rotateX(-Math.PI / 2), std({color: '#6d7448', roughness: 1}));
  fields.position.y = -.02; fields.receiveShadow = true; scene.add(fields);
  // distant low hills, softened by the haze
  seed = 121; const tl = [];
  for (let i = 0; i < 900; i++) { const a = rnd() * Math.PI * 2, r = 85 + Math.pow(rnd(), .7) * 230, x = Math.cos(a) * r, z = -20 + Math.sin(a) * r;
    if (Math.abs(x) < 42 && z > -118 && z < 78) continue;
    const g = blob(1, 1, .18, rnd() * 9), sc = 3 + rnd() * 4; g.scale(sc, sc * (1 + rnd() * .5), sc); g.translate(x, sc * .8, z);
    const col = C(pick(['#3f5a33', '#4b6a3a', '#56743f', '#3a5230'])), n = g.attributes.position.count, ca = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) { ca[k * 3] = col.r; ca[k * 3 + 1] = col.g; ca[k * 3 + 2] = col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(ca, 3)); tl.push(g.index ? g.toNonIndexed() : g); }
  const treeLine = new THREE.Mesh(mergeGeometries(tl), std({vertexColors: true, roughness: .9})); treeLine.castShadow = treeLine.receiveShadow = true; scene.add(treeLine);
  const cg = new THREE.SphereGeometry(1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2);
  const items = [];
  seed = 131;
  for (let z = Z_START + 8; z > Z_PLAZA - 1; z -= .135) { const fr = frame(z), off = (Math.round(z / .135) % 2) * .08;
    for (let x = -STREET_HALF + .08 + off; x < STREET_HALF - .06; x += .16) items.push([fr.p.clone().addScaledVector(fr.n, x), fr.phi]); }
  for (let z = Z_PLAZA - 1; z > HALL_Z + .5; z -= .15) for (let x = -PLAZA_HW; x < PLAZA_HW; x += .18) { const dx = x, dz = z - FOUNT_Z; if (dx * dx + dz * dz < 3.5 * 3.5) continue; items.push([V(PX + x + (Math.round(z / .15) % 2) * .09, 0, z), 0]); }
  const im = new THREE.InstancedMesh(cg, std({roughness: .62, bumpMap: T.plasterBump, bumpScale: 4}), items.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  items.forEach(([p, phi], i) => { const s = V(.068 + rnd() * .018, .022 + rnd() * .022, .056 + rnd() * .014);
    q.setFromEuler(new THREE.Euler((rnd() - .5) * .1, phi + (rnd() - .5) * .3, (rnd() - .5) * .1)); m4.compose(V(p.x + (rnd() - .5) * .02, 0, p.z + (rnd() - .5) * .02), q, s); im.setMatrixAt(i, m4);
    const v = rnd(); col.set(v < .1 ? '#8a7f72' : v < .2 ? '#c5b9a5' : '#a89c8b').offsetHSL(0, (rnd() - .5) * .04, (rnd() - .5) * .08); im.setColorAt(i, col); });
  im.castShadow = false; im.receiveShadow = true; scene.add(im);
}

// ---------- the coin (dark enamel, chrome rim, official symbol) ----------
const COIN_R = .62, COIN_T = .17;
const coin = new THREE.Group(), coinSpin = new THREE.Group(); coin.add(coinSpin); scene.add(coin);
async function buildCoin() {
  const img = await loadImg('/hotcoin-tradfi/public/brand/symbol-official-white.png');
  const c = canvas(1024, 1024), g = c.getContext('2d');
  g.fillStyle = '#12171a'; g.beginPath(); g.arc(512, 512, 512, 0, 7); g.fill();
  g.strokeStyle = '#c9d1cc'; g.lineWidth = 22; g.beginPath(); g.arc(512, 512, 460, 0, 7); g.stroke();
  for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; g.fillStyle = 'rgba(201,209,204,.55)'; g.beginPath(); g.arc(512 + Math.cos(a) * 418, 512 + Math.sin(a) * 418, 5, 0, 7); g.fill(); }
  g.drawImage(img, 512 - 300, 512 - 300, 600, 600);
  const face = phys({map: ctex(c, true, false), roughness: .28, metalness: .35, clearcoat: 1, clearcoatRoughness: .08});
  const rim = std({color: '#d4dad6', roughness: .22, metalness: 1});
  const geo = new THREE.CylinderGeometry(COIN_R, COIN_R, COIN_T, 96, 1);
  const m = new THREE.Mesh(geo, [rim, face, face]); m.rotation.z = Math.PI / 2; // axis along x, rolls along z
  m.castShadow = m.receiveShadow = true; coinSpin.add(m);
  const ridge = new THREE.Mesh(new THREE.TorusGeometry(COIN_R - .01, .022, 8, 96), rim); ridge.rotation.y = Math.PI / 2;
  for (const s of [-1, 1]) { const r = ridge.clone(); r.position.x = s * COIN_T / 2; r.castShadow = true; coinSpin.add(r); }
}

// ---------- the dot: sculpted body, one eye with lids, little feet. No mouth. ----------
const DOT_R = .42;
const dot = new THREE.Group(), dotYaw = new THREE.Group(), dotBody = new THREE.Group(); dot.add(dotYaw); dotYaw.add(dotBody); scene.add(dot);
const ED = V(0, .14, 1).normalize(); // eye axis in body space
const bodyMat = phys({color: GREEN, roughness: .46, clearcoat: .3, clearcoatRoughness: .32, sheen: .55, sheenColor: C('#e2ffb8'), sheenRoughness: .42});
{
  const g = new THREE.SphereGeometry(1, 160, 120), p = g.attributes.position, n = V(), gs = (x) => Math.exp(-x * x);
  for (let i = 0; i < p.count; i++) {
    n.set(p.getX(i), p.getY(i), p.getZ(i)).normalize();
    const a = n.angleTo(ED), above = n.y - ED.y;
    let r = 1;
    r *= 1 + .045 * Math.max(0, -n.y) - .02 * Math.max(0, n.y) * Math.max(0, n.y); // slightly pear shaped, heavier at the bottom
    r -= .05 * gs((a - .36) / .2); // eye socket
    r += .035 * gs((a - .7) / .14) * sm(cl((above + .05) / .3)); // brow ridge above the eye
    r += .02 * gs((a - .8) / .25) * sm(cl((-above - .1) / .4)); // soft cheeks under it
    if (n.y < -.9) r *= 1 - (-.9 - n.y) * .6; // flat-ish sole
    p.setXYZ(i, n.x * r, n.y * r * 1.03, n.z * r);
  }
  g.computeVertexNormals();
  const body = new THREE.Mesh(g, bodyMat); body.castShadow = body.receiveShadow = true; dotBody.add(body);
}
const eye = new THREE.Group(); eye.position.copy(ED).multiplyScalar(.64); eye.lookAt(ED.clone().multiplyScalar(2)); dotBody.add(eye);
const ER = .44;
const sclera = new THREE.Mesh(new THREE.SphereGeometry(ER, 96, 64), phys({color: '#f7f5ee', roughness: .32, clearcoat: 1, clearcoatRoughness: .04, sheen: .2, sheenColor: C('#ffffff')}));
sclera.castShadow = true; eye.add(sclera);
const irisG = new THREE.Group(); eye.add(irisG);
{
  const c = canvas(512, 256), g = c.getContext('2d'); seed = 7;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#040605'); gr.addColorStop(.40, '#040605'); gr.addColorStop(.43, '#163a1c'); gr.addColorStop(.62, '#2f6f2b');
  gr.addColorStop(.84, '#3f8a33'); gr.addColorStop(.93, '#1d4219'); gr.addColorStop(1, '#0b1a0d');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 420; i++) { const x = rnd() * 512, l = 40 + rnd() * 90; g.strokeStyle = rnd() < .5 ? 'rgba(160,220,110,.22)' : 'rgba(5,20,8,.28)'; g.lineWidth = 1 + rnd() * 2.5; g.beginPath(); g.moveTo(x, 108); g.lineTo(x + (rnd() - .5) * 8, 108 + l); g.stroke(); }
  const t = ctex(c, true, false); t.wrapS = THREE.RepeatWrapping;
  const cap = new THREE.SphereGeometry(ER + .004, 96, 24, 0, Math.PI * 2, 0, .64); cap.rotateX(Math.PI / 2);
  const iris = new THREE.Mesh(cap, phys({map: t, roughness: .25, clearcoat: 1, clearcoatRoughness: .02})); irisG.add(iris);
}
// lids: shells of the body material, a rounded rim on each edge; rotation about x opens and closes them
const lidU = new THREE.Group(), lidL = new THREE.Group(); eye.add(lidU, lidL);
{
  const LR = ER + .028;
  const u = new THREE.Mesh(new THREE.SphereGeometry(LR, 96, 32, 0, Math.PI * 2, 0, Math.PI / 2), bodyMat); u.castShadow = true; lidU.add(u);
  const l = new THREE.Mesh(new THREE.SphereGeometry(LR, 96, 32, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bodyMat); l.castShadow = true; lidL.add(l);
  for (const grp of [lidU, lidL]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(LR - .006, .03, 12, 96), bodyMat); rim.rotation.x = Math.PI / 2; grp.add(rim); }
}
const feet = [-1, 1].map((s) => { const f = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), phys({color: '#5f9a44', roughness: .5, sheen: .4, sheenColor: C('#d8ffb0')}));
  f.scale.set(.27, .17, .38); f.castShadow = f.receiveShadow = true; const piv = new THREE.Group(); piv.add(f); piv.position.set(s * .38, -.93, .1); dotBody.add(piv); return piv; });
dot.scale.setScalar(DOT_R);
function setEye(open, lookX, lookY, squint = 0) {
  lidU.rotation.x = lerp(1.32, -.9, open) + squint * .35; // positive closes downward over the front
  lidL.rotation.x = lerp(-.25, .9, Math.min(1, open * 1.4)) - squint * .45;
  irisG.rotation.set(-lookY * .45, lookX * .55, 0);
}

// ---------- doves (plaza) ----------
const doves = [];
{
  const dm = std({color: '#efede8', roughness: .7}), wingG = new THREE.BufferGeometry().setFromPoints([V(0, 0, -.08), V(0, 0, .1), V(.34, .0, -.02), V(0, 0, .1), V(.3, 0, .08), V(.34, 0, -.02)]);
  wingG.computeVertexNormals();
  seed = 151;
  for (let i = 0; i < 14; i++) { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), dm); b.scale.set(.1, .1, .22); g.add(b);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(.065, 12, 10), dm); hd.position.set(0, .07, .2); g.add(hd);
    const wl = new THREE.Mesh(wingG, new THREE.MeshStandardMaterial({color: '#e9e6df', roughness: .7, side: THREE.DoubleSide})), wr = wl.clone(); wr.scale.x = -1;
    g.add(wl, wr); g.traverse((o) => { o.castShadow = true; }); scene.add(g);
    doves.push({g, wl, wr, x: PX + (rnd() - .5) * 9, z: FOUNT_Z + 4.5 + rnd() * 6, ph: rnd() * 6.28, dir: rnd() * 6.28, sp: .8 + rnd() * .5, delay: rnd() * .5}); }
}

// ---------- dust motes in the low sun ----------
const motes = (() => {
  seed = 171; const n = 900, pos = new Float32Array(n * 3), base = [];
  for (let i = 0; i < n; i++) base.push([(rnd() - .5) * 9, .3 + rnd() * 6, Z_START - rnd() * (Z_START - HALL_Z), rnd() * 6.28]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const c = canvas(64, 64), x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64);
  const pts = new THREE.Points(g, new THREE.PointsMaterial({color: C('#ffd9a6').multiplyScalar(1.4), size: .035, map: ctex(c, true, false), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .6}));
  pts.frustumCulled = false; scene.add(pts); return {pts, base};
})();

// ---------- merge static buckets ----------
for (const [k, list] of Object.entries(BUCKET)) {
  const m = new THREE.Mesh(mergeGeometries(list), MAT[k]); m.castShadow = !['glass', 'glassLit', 'water', 'lamp'].includes(k); m.receiveShadow = true; scene.add(m);
}

// ================= animation =================
// dot path (feet point): hops out of the market, rides the coin down the street, launches over the fountain, lands in the logo
const T_RIDE = 7.4, T_LAUNCH = 13.9, T_END = 17.6;
const zKeys = mono([[0, 22], [3.2, 13.2], [7.0, 1.0], [T_RIDE, -.6], [9, -14], [11, -31], [12.8, -46.5], [T_LAUNCH, -56], [15.2, -74], [16.4, -86], [T_END, HALL_Z + .3], [20, HALL_Z + .3]]);
// on landing the dot shrinks to exactly the logo dot's radius, tucks its feet and closes its eye: the banner reads as the official logo
const dotScale = (t) => lerp(DOT_R, BANNER.dotR || DOT_R, ease(seg(t, T_LAUNCH + 1.2, T_END)));
function dotState(t) {
  const z = zKeys(t), fr = frame(z);
  let x = fr.p.x + .3 * Math.sin(t * .9), y = 0, sq = 1, yaw = Math.PI + fr.phi, run = 0, onCoin = false;
  if (t < T_RIDE - .35) { // hopping through the market
    const hp = .34, ph = (t / hp) % 1; y = .32 * Math.sin(Math.PI * ph); sq = 1 + .14 * Math.cos(2 * Math.PI * ph) * .5; run = t / hp; x = lerp(fr.p.x - .6, fr.p.x + .3, sm(seg(t, 2, 6)));
  } else if (t < T_LAUNCH) { // on top of the rolling coin
    const k = sm(seg(t, T_RIDE - .35, T_RIDE)); y = lerp(.6, 2 * COIN_R + .03, k) + .9 * bump(t, T_RIDE - .45, T_RIDE + .05); x = fr.p.x + .3 * Math.sin(t * .9); run = t * 7; onCoin = true;
  } else if (t < T_END) { // launch, arc over the fountain, up to the banner
    const k = seg(t, T_LAUNCH, T_END), d = BANNER_DOT || V(PX, 7, HALL_Z);
    const y0 = 2 * COIN_R, y1 = d.y - dotScale(T_END);
    y = lerp(y0, y1, ease(k)) + 4.2 * Math.sin(Math.PI * Math.min(1, k * 1.08)) * (1 - k * .4); x = lerp(fr.p.x, d.x, ease(k)); run = 0; sq = 1 + .1 * Math.sin(k * 20) * (1 - k);
  } else { const d = BANNER_DOT || V(PX, 7, HALL_Z); x = d.x; y = d.y - dotScale(T_END); yaw = 0; sq = 1 + .12 * Math.exp(-(t - T_END) * 5) * Math.sin((t - T_END) * 30); }
  if (t < 3.6) yaw += 2.5 * sm(seg(t, 2.0, 2.45)) * (1 - sm(seg(t, 3.05, 3.5)));
  if (t > T_LAUNCH) yaw = lerp(Math.PI, Math.PI * 2, sm(seg(t, T_LAUNCH + 2.6, T_END - .1)));
  return {p: V(x, y, z), sq, yaw, run, onCoin};
}
function coinState(t) {
  const enter = 6.2; // rolls in from behind the dot
  const z = t < T_RIDE ? lerp(14, zKeys(T_RIDE), seg(t, enter, T_RIDE)) : t < T_LAUNCH ? zKeys(t) : zKeys(T_LAUNCH) - 8 * (t - T_LAUNCH) + 2.5 * (t - T_LAUNCH) ** 2;
  const fr = frame(z), x = fr.p.x + (t < T_LAUNCH ? .3 * Math.sin(t * .9) : .3 * Math.sin(T_LAUNCH * .9) + (t - T_LAUNCH) * 1.2);
  const tip = t > T_LAUNCH + 1.4 ? sm(seg(t, T_LAUNCH + 1.4, T_LAUNCH + 2.4)) : 0;
  return {p: V(x, COIN_R * (1 - tip) + COIN_T / 2 * tip, z), roll: -(14 - z) / COIN_R, tip, vis: t > enter - .1, yaw: fr.phi};
}

// camera shots: {pos, look, fov, focus (point), ap (aperture radius, m)}
function shot(t) {
  const ds = dotState(t), dp = ds.p.clone().add(V(0, DOT_R * 1.05, 0));
  if (t < 3.2) { // A: crane down from the rooftops into the market
    const k = ease(seg(t, 0, 3.2)), a = V(cxF(44) + 7, 23, 44), b = V(cxF(18) + 1.6, 1.05, 19.2);
    const pos = a.clone().lerp(b, k); pos.y = lerp(23, 1.05, ease(seg(t, 0, 3.2)) ** .85);
    const look = V(cxF(-30), 6, -30).lerp(dp, sm(seg(t, 1.2, 3.2)));
    return {pos, look, fov: lerp(44, 34, k), focus: k < .6 ? V(cxF(-10), 4, -10).lerp(dp, sm(seg(t, 1.6, 3))) : dp, ap: lerp(.01, .035, k), sh: lerp(60, 26, k)};
  }
  if (t < T_RIDE - .1) { // B: low side tracking with a telephoto lens through the stalls
    const fr = frame(dp.z), pos = dp.clone().addScaledVector(fr.n, 1.7).add(V(0, .55, -4.6));
    return {pos, look: dp.clone().add(V(0, .1, 0)), fov: 26, focus: dp, ap: .045, sh: 22};
  }
  if (t < 12.9) { // C: dolly ahead of the coin, low and wide
    const fr = frame(dp.z - 3), pos = dp.clone().add(V(0, 0, -5.6 + .8 * sm(seg(t, 7.3, 12.9)))).addScaledVector(fr.n, -1.7).setY(.55);
    return {pos, look: dp.clone().add(V(0, -.55, 0)), fov: 36, focus: dp, ap: .05, sh: 30};
  }
  if (t < 16.3) { // D: plaza, low by the fountain, looking into the low sun as the dot flies over
    const k = seg(t, 12.9, 16.3), pos = dp.clone().add(V(lerp(1.8, .9, k), lerp(-1.2, -2.2, k), lerp(-3.4, -4.2, k))); // flies just ahead, looking back up at it
    pos.y = Math.max(.5, pos.y);
    return {pos, look: dp.clone().add(V(-.15, .2, 0)), fov: 40, focus: dp, ap: .035, sh: 30};
  }
  // E: the town hall, the dot lands as the logo's dot
  const d = BANNER_DOT || V(PX, 8, HALL_Z), k = ease(seg(t, 16.3, 20));
  const pos = V(PX + lerp(-5, -1.2, k), lerp(2.6, 4.2, k), HALL_Z + lerp(33, 26.5, k));
  return {pos, look: V(PX - .6, lerp(12.2, 10.2, k), HALL_Z), fov: 38, focus: d, ap: .02, sh: 34};
}

function update(t) {
  const ds = dotState(t);
  dot.position.copy(ds.p); dotYaw.rotation.y = ds.yaw; dot.scale.setScalar(dotScale(t));
  const tuck = sm(seg(t, T_END, T_END + .35)); feet.forEach((f) => { f.scale.setScalar(Math.max(.001, 1 - tuck)); });
  const sq = ds.sq; dotBody.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); dotBody.position.y = 1.0 * sq;
  dotBody.rotation.x = ds.onCoin ? .12 + .05 * Math.sin(t * 9) : (t < T_RIDE ? .08 : 0); dotBody.rotation.z = ds.onCoin ? .06 * Math.sin(t * 4.3) : 0;
  feet.forEach((f, i) => { const ph = ds.run * Math.PI * 2 + i * Math.PI; f.position.z = .1 + (ds.run ? .22 * Math.sin(ph) : 0); f.position.y = -.93 + (ds.run ? .1 * Math.max(0, Math.cos(ph)) : 0); });
  // eye: wide in flight, a blink every few seconds, looks around in the market, a happy squint at the end
  const blink = [1.4, 6.1, 10.3, 12.2, 18.3].reduce((a, b) => Math.max(a, bump(t, b, b + .2)), 0);
  const look = t < T_RIDE ? [.5 * Math.sin(t * 1.7), .15 * Math.sin(t * 1.1)] : t < T_LAUNCH ? [0, .15] : [0, .3];
  const wide = sm(seg(t, T_LAUNCH, T_LAUNCH + .3)) * (1 - sm(seg(t, T_END - .4, T_END)));
  const shut = sm(seg(t, 18.9, 19.25));
  setEye((1 - blink) * lerp(.92, 1, wide) * (1 - shut), look[0], look[1], sm(seg(t, T_END + .2, T_END + .8)) * .8 * (1 - shut));
  const cs = coinState(t); coin.visible = cs.vis; coin.position.copy(cs.p); coin.rotation.set(0, cs.yaw, 0); coinSpin.rotation.set(cs.roll, 0, cs.tip * Math.PI / 2 * .98);
  // doves burst up when the dot flies over the fountain
  doves.forEach((d, i) => {
    const k = Math.max(0, t - (T_LAUNCH + .5 + d.delay)), fly = k > 0;
    const x = d.x + Math.cos(d.dir) * (2.5 * k + 1.2 * k * k) * d.sp, z = d.z + Math.sin(d.dir) * (2.5 * k + 1.2 * k * k) * d.sp, y = fly ? 3.2 * k + 1.4 * k * k : 0;
    d.g.position.set(x, .12 + y, z); d.g.rotation.set(fly ? -.5 : 0, fly ? -d.dir + Math.PI / 2 : d.ph, 0);
    const flap = fly ? Math.sin(k * 26 + d.ph) * .9 : (Math.sin(t * 2 + d.ph) > .97 ? .3 : 0); d.wl.rotation.z = flap; d.wr.rotation.z = -flap;
    if (!fly) d.g.position.y = .12 + .03 * Math.abs(Math.sin(t * 3 + d.ph)) * (Math.sin(t * .7 + d.ph) > .5 ? 1 : 0);
  });
  // motes drift
  const pa = motes.pts.geometry.attributes.position.array;
  motes.base.forEach(([x, y, z, ph], i) => { const fr = frame(z); pa[i * 3] = fr.p.x + x + .3 * Math.sin(t * .3 + ph); pa[i * 3 + 1] = y + .25 * Math.sin(t * .23 + ph * 2); pa[i * 3 + 2] = z + .3 * Math.cos(t * .27 + ph); });
  motes.pts.geometry.attributes.position.needsUpdate = true;
  // clock reads twenty to seven (golden hour)
  hands[0].rotation.z = -((6 + 40 / 60 + t / 3600) / 12) * Math.PI * 2; hands[1].rotation.z = -((40 + t / 60) / 60) * Math.PI * 2;
}

// ================= rendering =================
const rtOpt = {type: THREE.HalfFloatType};
const comp = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, rtOpt)); comp.renderToScreen = false;
comp.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, W, H);
gtao.blendIntensity = .85;
gtao.updateGtaoMaterial({radius: .7, distanceExponent: 1.6, thickness: 1.5, scale: 1, samples: 16});
gtao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, radiusExponent: 1, rings: 2, samples: 12});
comp.addPass(gtao);
const accRT = new THREE.WebGLRenderTarget(W, H, {type: THREE.HalfFloatType, depthBuffer: false});
const accQuad = new FullScreenQuad(new THREE.ShaderMaterial({
  uniforms: {tSrc: {value: null}, w: {value: 1}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: 'uniform sampler2D tSrc; uniform float w; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tSrc, vUv).rgb * w, w); }',
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false}));
const post = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, rtOpt));
const src = new ShaderPass({uniforms: {tSrc: {value: null}}, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform sampler2D tSrc; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tSrc, vUv); }'}, 'none');
src.uniforms.tSrc.value = accRT.texture; post.addPass(src);
const shafts = new ShaderPass({uniforms: {tDiffuse: {value: null}, sunUv: {value: new THREE.Vector2(.5, .5)}, strength: {value: 0}, aspect: {value: ASPECT}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 sunUv; uniform float strength, aspect; varying vec2 vUv;
    void main(){ vec3 base = texture2D(tDiffuse, vUv).rgb; vec2 d = sunUv - vUv; vec2 st = d / 72.; vec2 uv = vUv; float decay = 1.; vec3 acc = vec3(0.);
      for (int i = 0; i < 72; i++) { uv += st; vec3 c = texture2D(tDiffuse, clamp(uv, .001, .999)).rgb; float l = dot(c, vec3(.2126, .7152, .0722));
        acc += c / max(l, 1e-4) * clamp(l - 2.2, 0., 6.) * decay; decay *= .975; }
      float fall = exp(-1.6 * length(d * vec2(aspect, 1.)));
      gl_FragColor = vec4(base + acc / 72. * strength * fall * vec3(1., .82, .58), 1.); }`});
post.addPass(shafts);
post.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), .22, .7, 3.0));
post.addPass(new OutputPass());
const grade = new ShaderPass({uniforms: {tDiffuse: {value: null}, seed: {value: 0}, aspect: {value: ASPECT}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float seed, aspect; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
      vec2 q = (vUv - .5) * vec2(aspect, 1.); float v = smoothstep(1.05, .25, length(q)); c *= mix(.78, 1., v);
      float l = dot(c, vec3(.299, .587, .114));
      c = mix(c, c * vec3(1.03, 1.0, .95), smoothstep(.45, 1., l)); c = mix(c * vec3(.97, 1.0, 1.02), c, smoothstep(0., .35, l));
      c += (h(vUv * 1000.) - .5) * .028;
      gl_FragColor = vec4(c, 1.); }`});
post.addPass(grade);

const _r = V(), _u = V(), _sd = V(), _p = V(), _q = V();
function applyCamera(s, ax, ay, jx, jy) {
  camera.fov = s.fov; camera.position.copy(s.pos); camera.up.set(0, 1, 0); camera.lookAt(s.look); camera.updateMatrixWorld();
  const F = Math.max(.3, s.focus.clone().sub(s.pos).dot(V(0, 0, -1).applyQuaternion(camera.quaternion)));
  _r.set(1, 0, 0).applyQuaternion(camera.quaternion); _u.set(0, 1, 0).applyQuaternion(camera.quaternion);
  camera.position.addScaledVector(_r, ax).addScaledVector(_u, ay); camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const e = camera.projectionMatrix.elements;
  e[8] += -e[0] * ax / F + 2 * jx / W; e[9] += -e[5] * ay / F + 2 * jy / H;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
function aimSun(center, size, jx, jy) {
  // jitter inside a small cone (area light) and snap the shadow frustum to texels so it never swims
  _sd.copy(SUN_DIR); const t1 = V(0, 1, 0).cross(SUN_DIR).normalize(), t2 = SUN_DIR.clone().cross(t1);
  _sd.addScaledVector(t1, jx * .022).addScaledVector(t2, jy * .022).normalize();
  const cam = sun.shadow.camera; cam.left = cam.bottom = -size; cam.right = cam.top = size; cam.near = 1; cam.far = 400; cam.updateProjectionMatrix();
  const texel = 2 * size / sun.shadow.mapSize.x, a = center.dot(t1), b = center.dot(t2), c3 = center.dot(SUN_DIR);
  _p.copy(t1).multiplyScalar(Math.round(a / texel) * texel).addScaledVector(t2, Math.round(b / texel) * texel).addScaledVector(SUN_DIR, c3);
  sun.target.position.copy(_p); sun.position.copy(_p).addScaledVector(_sd, 150); sun.target.updateMatrixWorld(); sun.updateMatrixWorld();
}
let frameNo = 0;
function renderFrame(t, spp = SPP) {
  renderer.setRenderTarget(accRT); renderer.setClearColor(0x000000, 0); renderer.clear();
  for (let i = 0; i < spp; i++) {
    const ts = t + ((i + .5) / spp - .5) * SHUTTER / FPS;
    update(ts);
    const s = shot(ts);
    const r = Math.sqrt(halton(i + 1, 2)) * s.ap, th = halton(i + 1, 3) * Math.PI * 2;
    applyCamera(s, r * Math.cos(th), r * Math.sin(th), halton(i + 1, 5) - .5, halton(i + 1, 7) - .5);
    const sr = Math.sqrt(halton(i + 1, 11)), sth = halton(i + 1, 13) * Math.PI * 2;
    aimSun(s.focus.clone().lerp(s.pos, .15), s.sh, sr * Math.cos(sth), sr * Math.sin(sth));
    renderer.shadowMap.needsUpdate = true;
    comp.render();
    accQuad.material.uniforms.tSrc.value = comp.readBuffer.texture; accQuad.material.uniforms.w.value = 1 / spp;
    renderer.setRenderTarget(accRT); renderer.autoClear = false; accQuad.render(renderer); renderer.autoClear = true; // autoClear would wipe the sum
  }
  renderer.setRenderTarget(null);
  grade.uniforms.seed.value = (frameNo++ % 97) * 1.37 + t;
  { const sp = camera.position.clone().addScaledVector(SUN_DIR, 4000).project(camera), fwd = V(0, 0, -1).applyQuaternion(camera.quaternion);
    shafts.uniforms.sunUv.value.set(sp.x * .5 + .5, sp.y * .5 + .5); shafts.uniforms.strength.value = 1.1 * sm((fwd.dot(SUN_DIR) - .15) / .55); }
  post.render();
}

await Promise.all([buildBanner(), buildSign(), buildCoin()]);
renderFrame(0, 1);
window.setT = (t) => { renderFrame(t); return true; };
window.DBG = {THREE, renderer, scene, sun, fill, camera, MAT, renderFrame, sky, gtao};
window.READY = {spp: SPP, w: W, h: H, banner: BANNER_DOT && BANNER_DOT.toArray().map((v) => +v.toFixed(2))};
