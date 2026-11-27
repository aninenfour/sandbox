// Hotcoin "Dot Club": homage to a deadpan club-dance meme, starring the Hotcoin dot. Deterministic: window.setT(t).
// Mood reference only (dark blue hazy club, crowd of balls, hands up, 133 BPM). Character, world, choreography and music
// are original; nothing is copied from the reference video. All geometry is procedural.
// Hotcoin mark: end card uses hotcoin-tradfi/public/brand/logo-official-white.png (green dot centre 258,261 r58 of 2005x328).
// Look: each frame averages SPP jittered sub-frames (AA, true depth of field, soft shadows, 180 deg shutter motion blur)
// with GTAO per sub-frame, volumetric beams, bloom, neutral tone mapping, grade and grain.
// URL params: w, h, spp (default 32), fps (default 30)
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {createDot} from './dot.js';

const P = new URLSearchParams(location.search);
const W = +P.get('w') || 1080, H = +P.get('h') || 1350, ASPECT = W / H;
const SPP = +P.get('spp') || 32, FPS = +P.get('fps') || 30, SHUTTER = 0.5;
const STYLE = P.get('style') ?? 'board', CROWD_EYES = P.get('crowdEyes') !== '0', MOOD = +(P.get('mood') ?? 2); // look D is the default; switches kept for comparisons

// ---------- timing (132.02 BPM, measured from the meme's track; video t = 0 is the first kick) ----------
const BPM = +P.get('bpm') || 132.02, BEAT = 60 / BPM, BAR = 4 * BEAT;
const T0 = .326; // first kick of the meme track (measured), so the beat grid matches the music exactly
const T_MED = T0 + 7 * BEAT, T_WIDE = T0 + 16 * BEAT, T_GREEN = T0 + 24 * BEAT, T_CARD = T0 + 28 * BEAT, DUR = T_CARD + 2.4; // 3.51 hands, 7.6, 11.23 green, 13.05 logo, 15.45 end
// ---------- helpers ----------
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => cl((t - a) / (b - a));
const sm = (v) => { v = cl(v); return v * v * (3 - 2 * v); };
const ease = (v) => { v = cl(v); return v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const eo = (v) => 1 - Math.pow(1 - cl(v), 3);
const back = (v) => { v = cl(v); const c = 1.9; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c);
const noise = (t, s) => Math.sin(t * 1.3 + s) * .5 + Math.sin(t * 2.7 + s * 2.1) * .3 + Math.sin(t * 5.3 + s * 3.7) * .2; // smooth handheld wobble
function halton(i, b) { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
const GREEN = '#7EC25A', LIME = '#B8F26A', INK = '#0B0E11';

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = MOOD === 2 ? 1.1 : 1.0;
renderer.domElement.style.position = 'absolute'; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const FOG_BLUE = new THREE.Color().setRGB(.035, .085, .14), FOG_GREEN = new THREE.Color().setRGB(.05, .13, .03);
if (MOOD === 2) FOG_BLUE.setRGB(.028, .095, .125);
scene.fog = new THREE.FogExp2(FOG_BLUE.clone(), MOOD === 2 ? .078 : .055);
scene.background = FOG_BLUE.clone();
const camera = new THREE.PerspectiveCamera(34, ASPECT, .05, 200); scene.add(camera);

// ---------- room: concrete warehouse with fluorescent strips and an LED dot row ----------
function concreteTex() {
  const s = 512, c = canvas(s, s), g = c.getContext('2d'); seed = 5;
  g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 300; i++) { const x = rnd() * s, y = rnd() * s, r = 8 + rnd() * 70, v = 100 + rnd() * 60, gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${v},${v},${v},.45)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 40000; i++) { const v = 90 + rnd() * 90; g.fillStyle = `rgba(${v},${v},${v},.3)`; g.fillRect(rnd() * s, rnd() * s, 1.5, 1.5); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t;
}
const CT = concreteTex();
const floorTex = CT.clone(); floorTex.repeat.set(10, 10); floorTex.needsUpdate = true;
const wallTex = CT.clone(); wallTex.repeat.set(8, 2.5); wallTex.needsUpdate = true;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(44, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({color: '#3a4248', roughness: .62, metalness: .05, roughnessMap: floorTex, bumpMap: floorTex, bumpScale: .6}));
floor.position.z = -4; floor.receiveShadow = true; scene.add(floor);
const wallMat = new THREE.MeshStandardMaterial({color: '#4a5560', roughness: .9, map: wallTex, bumpMap: wallTex, bumpScale: 1.2});
const ROOM = {x: 16, zb: -13, zf: 14, h: 7.5};
{ const bw = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.x * 2, ROOM.h), wallMat); bw.position.set(0, ROOM.h / 2, ROOM.zb); bw.receiveShadow = true; scene.add(bw);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.zf - ROOM.zb, ROOM.h), wallMat); sw.rotation.y = -s * Math.PI / 2; sw.position.set(s * ROOM.x, ROOM.h / 2, (ROOM.zf + ROOM.zb) / 2); sw.receiveShadow = true; scene.add(sw); }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.x * 2, ROOM.zf - ROOM.zb).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({color: '#1c2228', roughness: .95})); ceil.position.set(0, ROOM.h, (ROOM.zf + ROOM.zb) / 2); scene.add(ceil);
  // structural beams and pillars
  const steel = new THREE.MeshStandardMaterial({color: '#2b3238', roughness: .55, metalness: .6});
  for (let z = ROOM.zb + 3; z < ROOM.zf; z += 6) { const b = new THREE.Mesh(new THREE.BoxGeometry(ROOM.x * 2, .5, .3), steel); b.position.set(0, ROOM.h - .25, z); b.castShadow = true; scene.add(b); }
  for (const x of [-9, 9]) for (const z of [-10, -4]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.5, ROOM.h, .5), steel); p.position.set(x, ROOM.h / 2, z); p.castShadow = p.receiveShadow = true; scene.add(p); }
  // wall panel seams
  const seam = new THREE.MeshStandardMaterial({color: '#20262b', roughness: .8});
  for (let x = -ROOM.x + 2.5; x < ROOM.x; x += 2.5) { const m = new THREE.Mesh(new THREE.BoxGeometry(.04, ROOM.h, .04), seam); m.position.set(x, ROOM.h / 2, ROOM.zb + .02); scene.add(m); }
}
// fluorescent strips (the hard top light of the reference mood) and a lime LED dot row on the back wall
const tubeMat = new THREE.MeshBasicMaterial({color: new THREE.Color('#d8ecff').multiplyScalar(6)});
const tubes = [];
for (let z = ROOM.zb + 1.5; z < 6; z += 3) for (const x of [-6, -2, 2, 6]) { const m = new THREE.Mesh(new THREE.BoxGeometry(2.4, .08, .2), tubeMat); m.position.set(x + (z % 2) * .4, ROOM.h - .7, z); scene.add(m); tubes.push(m);
  const hous = new THREE.Mesh(new THREE.BoxGeometry(2.6, .12, .34), new THREE.MeshStandardMaterial({color: '#20262b', roughness: .5, metalness: .5})); hous.position.copy(m.position).add(V(0, .1, 0)); scene.add(hous); }
const ledMat = new THREE.MeshBasicMaterial({color: new THREE.Color(LIME).multiplyScalar(3)});
for (let i = 0; i < 44; i++) { if (i % 6 === 5) continue; const m = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 10), ledMat); m.position.set(-13 + i * .6, 3.3, ROOM.zb + .07); scene.add(m); }

// ---------- lights ----------
const hemi = new THREE.HemisphereLight(C('#2f5f8a'), C('#0a0f14'), 1.1); scene.add(hemi);
const topLights = [];
for (const [x, z] of [[-2, -1.5], [2.5, -4.5], [-5, -7], [5, 1.5], [0, -10]]) {
  const l = new THREE.SpotLight(C('#cfe4ff'), 120, 18, .75, .7, 2); l.position.set(x, ROOM.h - .8, z); l.target.position.set(x * .8, 0, z); l.castShadow = true;
  l.shadow.mapSize.set(x === -2 ? 2048 : 1024, x === -2 ? 2048 : 1024); l.shadow.bias = -.0004; l.shadow.normalBias = .02;
  scene.add(l, l.target); topLights.push(l);
}
const rim = new THREE.SpotLight(C('#7fb6ff'), 420, 30, .5, .6, 2); rim.position.set(1.5, 6.2, -11); rim.target.position.set(0, 1, 0); rim.castShadow = true; rim.shadow.mapSize.set(4096, 4096); rim.shadow.bias = -.00005; rim.shadow.normalBias = .003; scene.add(rim, rim.target);
const key = new THREE.SpotLight(C('#fff1e0'), 35, 12, .45, .9, 2); key.position.set(2.2, 3.4, 4.2); key.target.position.set(0, .7, 0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0004; key.shadow.normalBias = .02; scene.add(key, key.target);
const greenFlood = new THREE.PointLight(C(GREEN), 0, 14, 1.6); greenFlood.position.set(0, 3, 2); scene.add(greenFlood);
// moving-head beams: a spot light plus a visible additive cone in the haze
const beamMat = (col) => new THREE.ShaderMaterial({uniforms: {color: {value: new THREE.Color(col)}, amt: {value: 1}},
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.); vV = normalize(-mv.xyz); vY = uv.y; gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'uniform vec3 color; uniform float amt; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), 2.5); gl_FragColor = vec4(color * f * pow(vY, 1.6) * amt, 1.); }',
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide});
const beams = [];
const shafts = [];
if (MOOD === 2) for (const tb of tubes) { const len = 6.6, geo = new THREE.ConeGeometry(1.5, len, 32, 1, true); geo.translate(0, -len / 2, 0);
  const m = new THREE.Mesh(geo, beamMat('#cfe4ff')); m.material.uniforms.color.value.multiplyScalar(.028); m.userData.noAO = true; m.position.copy(tb.position); scene.add(m); shafts.push(m); }
for (const [x, z, col] of [[-6, -9, LIME], [6, -9, '#cfe4ff'], [-3, -11, '#cfe4ff'], [3, -11, LIME]]) {
  const sl = new THREE.SpotLight(C(col), 160, 26, .12, .5, 2); sl.position.set(x, ROOM.h - .3, z); scene.add(sl, sl.target);
  const len = 16, geo = new THREE.ConeGeometry(Math.tan(.12) * len, len, 40, 1, true); geo.translate(0, -len / 2, 0);
  const cone = new THREE.Mesh(geo, beamMat(col)); cone.userData.noAO = true; cone.frustumCulled = false; cone.position.copy(sl.position); scene.add(cone);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, .45, 20), new THREE.MeshStandardMaterial({color: '#1c2126', metalness: .6, roughness: .4})); head.position.copy(sl.position).add(V(0, .2, 0)); scene.add(head);
  beams.push({sl, cone, col: C(col), x, z, ph: rnd() * 6});
}

// ---------- the hero dot ----------
const DOT_R = .5;
const dot = createDot(THREE, {style: STYLE}); dot.root.scale.setScalar(DOT_R); scene.add(dot.root);
dot.feet.forEach((f) => { f.visible = false; }); // no legs: the dot sits on the floor like the logo dot

// ---------- crowd: crypto coin balls (brand colour, CoinGecko logo on the belly, sleepy eyes) ----------
// Logos: social/dot-club/coins/ from fetch-coins.mjs (CoinGecko image field only). No exchange tokens, no green coins.
const COIN_COLS = {bitcoin: '#F7931A', ethereum: '#627EEA', solana: '#7B3FE4', ripple: '#23292F', dogecoin: '#C2A633', cardano: '#0033AD', 'the-open-network': '#0098EA',
  'avalanche-2': '#E84142', chainlink: '#2A5ADA', litecoin: '#A6A9AA', tron: '#EB0029', sui: '#4DA2FF', polkadot: '#E6007A', 'shiba-inu': '#F2A43A'};
const COIN_IMG = {};
{ let meta = null; try { meta = await (await fetch('/social/dot-club/coins/coins.json')).json(); } catch (e) { console.warn('coin logos missing: run node social/dot-club/fetch-coins.mjs'); }
  if (meta) await Promise.all(Object.entries(meta.coins).map(async ([id, c]) => { COIN_IMG[id] = await loadImg('/social/dot-club/coins/' + c.file); })); }
function coinTex(id) { // equirect ball texture: brand colour, logo centred on the front (u = .25) just below the equator
  const c = canvas(1024, 512), g = c.getContext('2d'), col = COIN_COLS[id] || '#56606a';
  g.fillStyle = col; g.fillRect(0, 0, 1024, 512);
  const sh = g.createLinearGradient(0, 0, 0, 512); sh.addColorStop(0, 'rgba(255,255,255,.10)'); sh.addColorStop(.5, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = sh; g.fillRect(0, 0, 1024, 512);
  const img = COIN_IMG[id]; if (img) { const w = 205, h = 205; g.save(); g.translate(256, 292); g.scale(1, 1); g.drawImage(img, -w / 2, -h / 2, w, h); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const COIN_IDS = Object.keys(COIN_COLS).filter((k) => COIN_IMG[k]).length ? Object.keys(COIN_COLS).filter((k) => COIN_IMG[k]) : Object.keys(COIN_COLS);
const coinTexCache = {}; const getCoinTex = (id) => coinTexCache[id] ||= coinTex(id);
const CROWD_COLS = ['#1d2630', '#2a3542', '#c9d2d8', '#e8ecee', '#2f4a33', '#3f6b3a', '#56606a', '#11161b', '#9aa7b0'];
const crowd = [];
{
  seed = 23;
  const ballGeo = new THREE.SphereGeometry(1, 64, 48), footGeo = new THREE.SphereGeometry(1, 24, 16);
  const eyeGeo = new THREE.SphereGeometry(1, 32, 24), lidGeo = new THREE.SphereGeometry(1.02, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const scleraMat = new THREE.MeshPhysicalMaterial({color: '#eef0ec', roughness: .25, clearcoat: 1}), pupilMat = new THREE.MeshPhysicalMaterial({color: '#07090a', roughness: .15, clearcoat: 1});
  for (let i = 0; i < 90; i++) {
    const x = (rnd() - .5) * 17, z = 5.5 - rnd() * 15;
    if (Math.hypot(x, z) < 1.5 || (z > 1.1 && Math.abs(x - .12 * z) < 1.25)) continue; // camera lane
    if (crowd.some((c) => Math.hypot(c.x - x, c.z - z) < 1.05)) continue;
    const r = .42 + rnd() * .2, coinId = COIN_IDS[crowd.length % COIN_IDS.length], col = COIN_COLS[coinId];
    const mat = new THREE.MeshPhysicalMaterial({map: getCoinTex(coinId), roughness: .45 + rnd() * .1, clearcoat: .35, clearcoatRoughness: .35, sheen: .25, sheenColor: C('#ffffff')}); // satin: no glitter when out of focus
    const lidMat = new THREE.MeshPhysicalMaterial({color: col, roughness: .35, clearcoat: .7, clearcoatRoughness: .15});
    const g = new THREE.Group(), b = new THREE.Mesh(ballGeo, mat); b.scale.set(r, r * 1.03, r); b.position.y = r; b.castShadow = b.receiveShadow = true; g.add(b);
    g.position.set(x, 0, z); g.rotation.y = Math.PI + (rnd() - .5) * 1.2; scene.add(g);
    const eyes = [];
    const yawCam = Math.atan2(-x, 7 - z) + (rnd() - .5) * .7, yawDot = Math.atan2(-x, -z);
    if (CROWD_EYES) { // two eyes; sleepy while dancing, then wide / wtf / side-eye at the dot
      g.rotation.y = yawCam;
      for (const sd of [-1, 1]) { const d = V(sd * .3, .34, .9).normalize();
        const e = new THREE.Mesh(eyeGeo, scleraMat); e.scale.setScalar(.2); e.position.copy(d).multiplyScalar(.93); b.add(e);
        const pu = new THREE.Mesh(eyeGeo, pupilMat); pu.scale.setScalar(.1); b.add(pu);
        const lid = new THREE.Mesh(lidGeo, lidMat); lid.scale.setScalar(.215); lid.position.copy(e.position); lid.lookAt(e.position.clone().add(V(0, 1, 0))); b.add(lid);
        eyes.push({e, pu, lid, d, q0: lid.quaternion.clone(), sleepy: .55 + rnd() * .35}); }
    }
    const hands = rnd() < .45 ? [-1, 1].map((s) => { const src = dot.gloves[s < 0 ? 0 : 1], ud = src.userData; src.userData = {}; const h = src.clone(); src.userData = ud; h.scale.setScalar(r * .75); scene.add(h); return h; }) : null;
    // reaction: dancers keep grooving with hands up; the rest turn to stare at the dot (double-take, staggered)
    const react = hands ? 'dance' : (z > 1.6 ? 'side' : pick(['wow', 'wow', 'wtf']));
    crowd.push({g, b, r, x, z, ph: rnd() * Math.PI * 2, amp: .6 + rnd() * .6, hands, lag: rnd() * .25, eyes, yawCam, yawDot, react, tTurn: 4.6 + rnd() * 3.2, wtfSide: rnd() < .5 ? 0 : 1});
  }
}

const fgBalls = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshStandardMaterial({color: ['#1a2a33', '#14202a', '#22323d'][i], roughness: .75}));
  m.scale.setScalar(.42); m.castShadow = false; scene.add(m); return {m, t0: [4.9, 7.4, 9.4][i], dur: [1.6, 1.5, 1.8][i], dir: [1, -1, 1][i], h: [-.78, -.85, -.8][i]}; });

// ---------- end card overlay (2D, exact official logo) ----------
const ov = canvas(W, H); ov.style.cssText = 'position:absolute;left:0;top:0'; document.body.appendChild(ov);
const og = ov.getContext('2d');
let LOGO; const LW = W * .72, LH = LW * 328 / 2005, LX = (W - LW) / 2, LY = (H - LH) / 2;
const LDOT = {x: LX + LW * 258.5 / 2005, y: LY + LH * 261 / 328, r: LW * 59 / 2005};
function drawCard(t) {
  og.clearRect(0, 0, W, H);
  if (t < T_CARD - .25) return;
  const fill = sm(seg(t, T_CARD - .25, T_CARD)); // the dot has filled the frame with green: take over with a flat brand green
  const k = ease(seg(t, T_CARD + .05, T_CARD + 1.0)); // green shrinks into the logo dot
  const R0 = Math.hypot(W, H) * .62, cx = lerp(W / 2, LDOT.x, k), cy = lerp(H * .47, LDOT.y, k), r = lerp(R0, LDOT.r, k);
  og.globalAlpha = 1;
  if (k > 0) { og.fillStyle = INK; og.globalAlpha = fill; og.fillRect(0, 0, W, H); }
  og.globalAlpha = fill;
  const glow = og.createRadialGradient(cx, cy, r * .9, cx, cy, r * 2.4); glow.addColorStop(0, 'rgba(126,194,90,.35)'); glow.addColorStop(1, 'rgba(126,194,90,0)');
  if (k > .2) { og.globalAlpha = fill * (1 - sm(seg(t, T_CARD + 1.1, T_CARD + 1.8))); og.fillStyle = glow; og.fillRect(0, 0, W, H); og.globalAlpha = fill; }
  og.fillStyle = GREEN; og.beginPath(); og.arc(cx, cy, r, 0, Math.PI * 2); og.fill();
  const wm = sm(seg(t, T_CARD + .75, T_CARD + 1.3));
  if (wm > 0 && LOGO) { og.globalAlpha = wm; og.drawImage(LOGO, LX, LY, LW, LH); }
  og.globalAlpha = 1;
}

// ---------- choreography: a slow unveil, then the whole body feels every beat ----------
const B = (t) => (t - T0) / BEAT;
const fr = (x) => x - Math.floor(x);
function dance(t) {
  const b = B(t), f = fr(b), onB = .5 + .5 * Math.cos(2 * Math.PI * b);
  const kick = t > T0 - .02 ? Math.exp(-f * 5.5) : 0;                         // hit on each kick, decays through the beat
  const rock = Math.sign(Math.cos(Math.PI * b)) * Math.pow(Math.abs(Math.cos(Math.PI * b)), .55); // lean arrives on the beat, alternating sides
  const feel = .35 * sm(seg(t, 0, 2.4)) + .65 * sm(seg(t, T_MED - .8, T_MED + 1.6)); // head-nods first, whole body once the hands are up
  const big = 1 + .35 * sm(seg(t, T_WIDE - 1, T_WIDE + 1));
  const s = {};
  s.sway = .2 * rock * feel * big;                       // roll side to side on every beat
  s.shift = .07 * rock * feel * big;                     // weight shift with the roll
  s.nod = (.17 * kick - .04) * feel + .03;               // nod forward on the kick
  s.sq = 1 - .085 * kick * feel;                         // squash on the kick
  s.yaw = (.12 * Math.sin(Math.PI * b / 2) + .05 * noise(t, 3)) * feel;
  s.roll = .05 * Math.sin(Math.PI * b / 2) * feel;
  // eye: shut and vibing at first, opens to a deadpan half-lid as the hands come up, squeezes on kicks,
  // one slow look at the camera, wide when the green hits, shut again before the logo
  const open0 = lerp(.04, .6, sm(seg(t, 2.3, T_MED + .4)));
  const squeeze = .12 * kick * sm(seg(t, T_MED, T_MED + 1));
  const blink = Math.sin(Math.PI * seg(t, T0 + 19 * BEAT, T0 + 19 * BEAT + .3));
  const wake = sm(seg(t, T_GREEN, T_GREEN + .25)), shut = sm(seg(t, T_CARD - 1.5 * BEAT, T_CARD - .5 * BEAT));
  const glance = sm(seg(t, T0 + 13 * BEAT, T0 + 14 * BEAT)) * (1 - sm(seg(t, T0 + 17 * BEAT, T0 + 18 * BEAT)));
  s.eye = [lerp(Math.max(0, open0 - squeeze) * (1 - blink), 1, wake) * (1 - shut), lerp(.25 * Math.sin(t * .45), 0, Math.max(glance, wake)), lerp(-.25, .05, Math.max(glance, wake)), lerp(.25, 0, wake) * (1 - shut)];
  s.brow = [lerp(-.7 + .25 * kick * feel, 1.2, wake), .2 * rock * feel * (1 - wake)];
  // gloves: float up into frame around 3.5 s (like the reference), then ride the groove; bigger overhead waves in the wide
  const up = ease(seg(t, T_MED - .5, T_MED + 1.1));
  const exit = ease(seg(t, T_GREEN + 2 * BEAT, T_GREEN + 3.5 * BEAT));
  s.hand = [0, 1].map((i) => {
    const sd = i ? 1 : -1, wB = big - 1;
    let x = sd * (1.12 - .1 * wB) + (.28 + .5 * wB) * rock, y = 2.15 + .3 * wB + .12 * onB, z = .35;
    let rz = sd * -.2 - (.35 + .3 * wB) * rock, rx = -.12 + .1 * kick, curl = .22 + .12 * Math.sin(Math.PI * b + i);
    if (t > T_GREEN) { const k = sm(seg(t, T_GREEN, T_GREEN + BEAT)); y += .25 * k; x += sd * .35 * k; rz = lerp(rz, sd * -.5, k); curl = lerp(curl, 0, k); }
    y += 2.5 * exit; x += sd * 1.5 * exit;
    return {pos: V(x, y - 2.4 * (1 - up), z), rot: new THREE.Euler(rx, 0, rz), curl, scale: cl(up * 1.6, 0, 1)};
  });
  return s;
}
const _dotW = V(), _q = new THREE.Quaternion(), _X = V(1, 0, 0);
function applyDance(t) {
  const s = dance(t);
  dot.root.position.set(s.shift, 0, 0);
  dot.yaw.rotation.set(0, s.yaw, 0);
  dot.body.rotation.set(s.nod + s.roll, 0, s.sway); dot.body.scale.set(1 / Math.sqrt(s.sq), s.sq, 1 / Math.sqrt(s.sq)); dot.body.position.y = 1 * s.sq;
  dot.setEye(...s.eye);
  if (dot.setBrow) dot.setBrow(...s.brow);
  s.hand.forEach((h, i) => dot.setGlove(i, h.pos, h.rot, h.curl, h.scale));
  _dotW.set(s.shift, .5, 0);
  // crowd: dancers groove with hands up; the others do a double-take and stare at the dot
  crowd.forEach((c) => {
    const bb = B(t - c.lag * BEAT), onb = .5 + .5 * Math.cos(2 * Math.PI * bb);
    const turn = c.react === 'dance' ? 0 : back(seg(t, c.tTurn, c.tTurn + .45)), stare = c.react === 'dance' ? 0 : sm(seg(t, c.tTurn - .1, c.tTurn + .2));
    const amp = c.amp * (1 - .8 * stare);
    c.b.position.y = c.r * (1 - .05 * onb * amp); c.b.scale.set(c.r * (1 + .03 * onb * amp), c.r * 1.03 * (1 - .05 * onb * amp), c.r);
    const faceYaw = c.react === 'side' ? lerp(c.yawCam, c.yawDot, .25) : c.yawDot;
    c.g.rotation.y = lerp(c.yawCam, faceYaw, turn);
    c.g.rotation.z = .1 * amp * Math.sin(Math.PI * bb + c.ph) + (c.react === 'wtf' ? .16 * stare * (c.wtfSide ? 1 : -1) : 0);
    c.g.position.y = 0; c.g.updateMatrixWorld(true);
    const target = c.b.worldToLocal(_dotW.clone());
    c.eyes.forEach((ey, j) => {
      let dir = target.clone().sub(ey.e.position).normalize();
      const ang = dir.angleTo(ey.d); if (ang > .75) dir = ey.d.clone().lerp(dir, .75 / ang).normalize();
      const idle = ey.d.clone().add(V(.12 * Math.sin(t * .7 + c.ph), -.08, 0)).normalize();
      const look = idle.clone().lerp(dir, stare).normalize();
      ey.pu.position.copy(ey.e.position).addScaledVector(look, .115);
      ey.pu.scale.setScalar(lerp(.1, c.react === 'wow' ? .085 : .095, stare));
      let lidA = ey.sleepy - .25 * onb * (c.react === 'dance' ? 1 : 0);
      const wide = c.react === 'wow' ? -.35 : c.react === 'wtf' ? (j === c.wtfSide ? -.35 : .95) : .7; // side-eye stays half-lidded
      lidA = lerp(lidA, wide, stare);
      ey.lid.quaternion.copy(ey.q0).multiply(_q.setFromAxisAngle(_X, lidA));
    });
    if (c.hands) { const up = sm(seg(t, T_MED + .3 + c.lag, T_MED + .9 + c.lag)) * (t > T_WIDE - .2 ? 1 : .75);
      c.hands.forEach((h, j) => { const sd = j ? 1 : -1, w = Math.sin(Math.PI * bb + c.ph);
        const local = V(sd * c.r * 1.25 + c.r * .4 * w, c.r * (1.7 + 1.0 * up) + c.r * .15 * onb, 0).applyAxisAngle(V(0, 1, 0), c.g.rotation.y);
        h.position.copy(c.g.position).add(local); h.rotation.set(0, c.g.rotation.y, sd * -.2 - .5 * w); h.scale.setScalar(c.r * .75 * cl(up * 1.3)); h.visible = up > .02; }); }
  });
  // club light: pulses on every kick, alternating a cooler and a greener flash (the reference's throbbing light)
  const b = B(t), kick = t > T0 - .02 ? Math.exp(-fr(b) * 4) : 0, alt = Math.floor(b) % 2 === 0;
  const g = sm(seg(t, T_GREEN - .05, T_GREEN + .15));
  beams.forEach((bm, i) => {
    const tgt = V(bm.x * .9 + Math.sin(t * .9 + bm.ph) * 4, 0, bm.z + 9 + Math.cos(t * .7 + bm.ph) * 3).lerp(V(0, 0, 0), g);
    bm.sl.target.position.copy(tgt); bm.sl.target.updateMatrixWorld();
    const dir = tgt.clone().sub(bm.sl.position).normalize(); bm.cone.quaternion.setFromUnitVectors(V(0, -1, 0), dir);
    const col = bm.col.clone().lerp(C(i % 2 ? GREEN : LIME), g); bm.sl.color.copy(col); bm.cone.material.uniforms.color.value.copy(col).multiplyScalar(lerp(.07 + .05 * kick, .12, g));
    bm.sl.intensity = lerp(140 + 60 * kick, 120, g);
  });
  const strobe = t > T_GREEN ? Math.exp(-((t - T_GREEN) % BEAT) * 14) * (t < T_GREEN + 2 * BEAT ? .6 : .2) : 0;
  topLights.forEach((l) => { l.color.set('#cfe4ff').lerp(C(LIME), g); l.intensity = 120 * (.75 + .55 * kick) * (1 + 1.2 * strobe * g); });
  key.color.set(alt ? '#cfe2ff' : '#d4ffd8').lerp(C(LIME), g); key.intensity = 30 * (.8 + .7 * kick);
  tubeMat.color.set('#d8ecff').lerp(C(LIME), g).multiplyScalar(6 * (.8 + .35 * kick) * (1 + strobe));
  rim.color.set(alt ? '#7fb6ff' : '#7fe0c0').lerp(C(GREEN), g); rim.intensity = 420 * (.8 + .4 * kick);
  hemi.color.set('#2f5f8a').lerp(C('#3f7a2a'), g);
  greenFlood.intensity = 18 * g * (1 + .5 * strobe);
  scene.fog.color.copy(FOG_BLUE).lerp(FOG_GREEN, g); scene.background.copy(scene.fog.color);
}

// ---------- camera shots ----------
function eyeWorld() { dot.root.updateMatrixWorld(true); return dot.eye.getWorldPosition(V()); }
const camK = { // distance from the dot, orbit angle, height angle, look height, fov, aperture (continuous, no cuts)
  d: mono([[0, 1.32], [2.2, 1.5], [3.6, 1.95], [5.2, 2.7], [7.2, 3.8], [9.2, 5.2], [T_GREEN, 6.4]]),
  az: mono([[0, .06], [3.6, -.02], [5.2, -.16], [7.2, -.06], [9.2, .08], [T_GREEN, .13]]),
  el: mono([[0, .02], [3.6, .07], [5.2, .1], [7.2, .12], [9.2, .14], [T_GREEN, .16]]),
  ly: mono([[0, 0], [3.4, 0], [6.4, 1], [T_GREEN, 1]]),
  fov: mono([[0, 30], [3.6, 33], [6, 36], [T_GREEN, 38]]),
  ap: mono([[0, .01], [3, .02], [5.2, .045], [T_GREEN, .055]]),
};
function mono(keys) { const n = keys.length, xs = keys.map((k) => k[0]), ys = keys.map((k) => k[1]), d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  return (t) => { if (t <= xs[0]) return ys[0]; if (t >= xs[n - 1]) return ys[n - 1]; let i = 0; while (t > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], s = (t - xs[i]) / h, s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * ys[i] + (s3 - 2 * s2 + s) * h * m[i] + (-2 * s3 + 3 * s2) * ys[i + 1] + (s3 - s2) * h * m[i + 1]; }; }
function basePull(t) {
  const c = V(0, .5, 0), d = camK.d(t), az = camK.az(t), el = camK.el(t);
  const hwA = lerp(.018, .07, seg(t, 0, 8));
  const hw = V(noise(t * .8, 1) * hwA, noise(t * .8, 9) * hwA * .7, noise(t * .6, 17) * hwA * .5);
  const e = eyeWorld(), k = camK.ly(t);
  const look = e.clone().add(V(0, .06, 0)).lerp(V(0, .88, -.3), k); // close-ups frame eye + brow
  const pos = look.clone().add(V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(d)).add(hw);
  pos.y = Math.max(.35, pos.y);
  return {pos, look, fov: camK.fov(t), focus: k < .5 ? e : c.clone().add(V(0, 0, .45)), ap: camK.ap(t)};
}
function shot(t) {
  if (t < T_GREEN) return basePull(t);
  // the green hits: push into the dot until it fills the frame
  const a = basePull(T_GREEN), k = ease(seg(t, T_GREEN, T_CARD)), c = V(0, .5, 0);
  const pos = a.pos.clone().lerp(V(.02, .55, .78), Math.pow(k, 1.1));
  return {pos, look: a.look.clone().lerp(c, k), fov: lerp(a.fov, 40, k), focus: c.clone().add(V(0, 0, .5)), ap: lerp(a.ap, .01, k)};
}
function placeForeground(t) { // heads drifting across the lens during the pull-back
  const b = basePull(t), fwd = b.look.clone().sub(b.pos).normalize(), right = V().crossVectors(fwd, V(0, 1, 0)).normalize();
  fgBalls.forEach((g) => { const k = seg(t, g.t0, g.t0 + g.dur); g.m.visible = k > 0 && k < 1;
    g.m.position.copy(b.pos).addScaledVector(fwd, .95).addScaledVector(right, g.dir * lerp(-1.25, 1.25, k)).add(V(0, g.h, 0)); });
}

// ================= rendering (accumulated sub-frames) =================
const rtOpt = {type: THREE.HalfFloatType};
const comp = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, rtOpt)); comp.renderToScreen = false;
comp.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, W, H);
gtao.blendIntensity = .9;
gtao.updateGtaoMaterial({radius: .45, distanceExponent: 1.6, thickness: 1, scale: 1, samples: 16});
gtao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, radiusExponent: 1, rings: 2, samples: 12});
{ const ovv = gtao.overrideVisibility.bind(gtao); gtao.overrideVisibility = function () { ovv(); scene.traverse((o) => { if (o.userData.noAO) o.visible = false; }); }; }
comp.addPass(gtao);
const accRT = new THREE.WebGLRenderTarget(W, H, {type: THREE.HalfFloatType, depthBuffer: false});
const accQuad = new FullScreenQuad(new THREE.ShaderMaterial({
  uniforms: {tSrc: {value: null}, w: {value: 1}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: 'uniform sampler2D tSrc; uniform float w; varying vec2 vUv; void main(){ vec3 c = texture2D(tSrc, vUv).rgb; bool ok = c.r >= 0. && c.g >= 0. && c.b >= 0. && c.r < 6e4 && c.g < 6e4 && c.b < 6e4; c = ok ? min(c, vec3(64.)) : vec3(0.); gl_FragColor = vec4(c * w, w); }', // invalid samples caused black bloom blocks
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false}));
const post = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, rtOpt));
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const src = new ShaderPass({uniforms: {tSrc: {value: null}}, vertexShader: VS, fragmentShader: 'uniform sampler2D tSrc; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tSrc, vUv); }'}, 'none');
src.uniforms.tSrc.value = accRT.texture; post.addPass(src);
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), .55, .75, 1.1); post.addPass(bloom);
post.addPass(new OutputPass());
const grade = new ShaderPass({uniforms: {tDiffuse: {value: null}, seed: {value: 0}, aspect: {value: ASPECT}, green: {value: 0}},
  vertexShader: VS,
  fragmentShader: `#define TEAL vec3(${MOOD === 2 ? '.9, 1.02, 1.03' : '1., 1., 1.'})
    uniform sampler2D tDiffuse; uniform float seed, aspect, green; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
    void main(){ vec2 q = (vUv - .5) * vec2(aspect, 1.);
      vec2 ca = (vUv - .5) * .0025; vec3 c = vec3(texture2D(tDiffuse, vUv + ca).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - ca).b);
      float l = dot(c, vec3(.299, .587, .114));
      c = mix(c * vec3(.92, 1.0, 1.08) * TEAL, c, smoothstep(.0, .45, l)); // cool shadows
      c *= mix(.62, 1., smoothstep(1.1, .2, length(q)));
      c += (h(vUv * 1000.) - .5) * .035;
      gl_FragColor = vec4(c, 1.); }`});
post.addPass(grade);

const _r = V(), _u = V();
function applyCamera(s, ax, ay, jx, jy) {
  camera.fov = s.fov; camera.position.copy(s.pos); camera.up.set(0, 1, 0); camera.lookAt(s.look); camera.updateMatrixWorld();
  const F = Math.max(.15, s.focus.clone().sub(s.pos).dot(V(0, 0, -1).applyQuaternion(camera.quaternion)));
  _r.set(1, 0, 0).applyQuaternion(camera.quaternion); _u.set(0, 1, 0).applyQuaternion(camera.quaternion);
  camera.position.addScaledVector(_r, ax).addScaledVector(_u, ay); camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const e = camera.projectionMatrix.elements;
  e[8] += -e[0] * ax / F + 2 * jx / W; e[9] += -e[5] * ay / F + 2 * jy / H;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
let frameNo = 0;
function renderFrame(t, spp = SPP) {
  drawCard(t);
  if (t > T_CARD + .1) { renderer.setRenderTarget(null); renderer.setClearColor(INK); renderer.clear(); return; } // card covers the frame
  renderer.setRenderTarget(accRT); renderer.setClearColor(0x000000, 0); renderer.clear();
  for (let i = 0; i < spp; i++) {
    const ts = t + ((i + .5) / spp - .5) * SHUTTER / FPS;
    applyDance(ts); placeForeground(ts);
    const s = shot(ts);
    const r = Math.sqrt(halton(i + 1, 2)) * s.ap, th = halton(i + 1, 3) * Math.PI * 2;
    applyCamera(s, r * Math.cos(th), r * Math.sin(th), halton(i + 1, 5) - .5, halton(i + 1, 7) - .5);
    // soft shadows: jitter the shadowing lights a little each sub-frame
    const jx = (halton(i + 1, 11) - .5) * .5, jz = (halton(i + 1, 13) - .5) * .5;
    rim.position.set(1.5 + jx, 6.2, -11 + jz); topLights[0].position.set(-2 + jx, ROOM.h - .8, -1.5 + jz);
    renderer.shadowMap.needsUpdate = true;
    comp.render();
    accQuad.material.uniforms.tSrc.value = comp.readBuffer.texture; accQuad.material.uniforms.w.value = 1 / spp;
    renderer.setRenderTarget(accRT); renderer.autoClear = false; accQuad.render(renderer); renderer.autoClear = true;
  }
  renderer.setRenderTarget(null);
  grade.uniforms.seed.value = (frameNo++ % 97) * 1.37 + t;
  bloom.strength = lerp(.55, .7, sm(seg(t, T_GREEN, T_GREEN + .3)));
  post.render();
}

LOGO = await loadImg('/hotcoin-tradfi/public/brand/logo-official-white.png');
renderFrame(0, 1);
window.setT = (t) => { renderFrame(t); return true; };
window.DBG = {THREE, renderer, scene, camera, dot, renderFrame, shot, dance};
window.READY = {spp: SPP, w: W, h: H, dur: DUR, bpm: BPM, cuts: [T_MED, T_WIDE, T_GREEN, T_CARD].map((v) => +v.toFixed(3))};
