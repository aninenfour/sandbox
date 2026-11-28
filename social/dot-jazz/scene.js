// Hotcoin "Jazz for your Soul": the dot walks into a burning trading room, decides this is fine, finds the HOPIUM + COPIUM
// extinguisher, can't read the instructions (taped over) and plays it like a sax while everything burns.
// Meme formats referenced (situation only, no copied artwork or people): "this is fine", "Jazz for your Soul".
// Deterministic: window.setT(t). All geometry procedural. Coin logos: CoinGecko only (social/dot-club/coins via fetch-coins.mjs).
// Hotcoin mark: official logo PNG on the end card. Renderer: accumulated sub-frames (AA, DOF, soft shadows, motion blur) + GTAO.
// URL params: w, h, spp, fps
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {createDot} from '../dot-club/dot.js';

const P = new URLSearchParams(location.search);
const W = +P.get('w') || 1080, H = +P.get('h') || 1350, ASPECT = W / H;
const SPP = +P.get('spp') || 32, FPS = +P.get('fps') || 30, SHUTTER = .5;
const DUR = 18;
// beats of the story (seconds)
const T = {corridor: 0, door: 3.2, fine: 4.8, notice: 7.4, label: 8.8, shrug: 10.2, solo: 11.4, ghost: 12.4, title: 13.2, end: 15.4};

// ---------- helpers ----------
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => cl((t - a) / (b - a));
const sm = (v) => { v = cl(v); return v * v * (3 - 2 * v); };
const ease = (v) => { v = cl(v); return v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const lerp = (a, b, k) => a + (b - a) * k;
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c);
const noise = (t, s) => Math.sin(t * 1.3 + s) * .5 + Math.sin(t * 2.7 + s * 2.1) * .3 + Math.sin(t * 5.3 + s * 3.7) * .2;
function halton(i, b) { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
const ctex = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const GREEN = '#7EC25A', INK = '#0B0E11';
const std = (o) => new THREE.MeshStandardMaterial(o), phys = (o) => new THREE.MeshPhysicalMaterial(o);

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.domElement.style.position = 'absolute'; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(C('#2a201a'), .02); scene.background = C('#1a1410');
const camera = new THREE.PerspectiveCamera(36, ASPECT, .03, 120); scene.add(camera);

// ---------- textures ----------
function noiseTex(base, var_, n = 30000, s = 512) { const c = canvas(s, s), g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, s, s);
  for (let i = 0; i < n; i++) { const v = (rnd() - .5) * var_; g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; g.fillRect(rnd() * s, rnd() * s, 2, 2); } return c; }
function tileTex() { const s = 512, c = canvas(s, s), g = c.getContext('2d'); seed = 3; g.fillStyle = '#d9d2c6'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 205 + rnd() * 25; g.fillStyle = `rgb(${v},${v - 6},${v - 16})`; g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124);
    for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(120,110,95,${rnd() * .12})`; g.beginPath(); g.arc(i * 128 + rnd() * 128, j * 128 + rnd() * 128, 2 + rnd() * 8, 0, 7); g.fill(); } }
  const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function woodTex() { const c = canvas(256, 512), g = c.getContext('2d'); seed = 7; g.fillStyle = '#9a5a2e'; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 180; i++) { const x = rnd() * 256, a = .05 + rnd() * .15; g.strokeStyle = rnd() < .5 ? `rgba(60,25,8,${a})` : `rgba(220,150,90,${a})`; g.lineWidth = 1 + rnd() * 3; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 10, 170, x - 10, 340, x + 4, 512); g.stroke(); }
  for (let y = 128; y < 512; y += 128) { g.fillStyle = 'rgba(30,12,4,.7)'; g.fillRect(0, y, 256, 3); } const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function paintingTex() { const c = canvas(512, 384), g = c.getContext('2d'); seed = 19; g.fillStyle = '#2c4a3a'; g.fillRect(0, 0, 512, 384); // an original abstract canvas
  for (let i = 0; i < 26; i++) { g.fillStyle = ['#7fa37a', '#c9b25a', '#355e6e', '#e2dccb', '#8a4b2e', '#4f7f5f'][i % 6]; g.globalAlpha = .55 + rnd() * .4; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 384, 20 + rnd() * 90, 10 + rnd() * 50, rnd() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1; g.strokeStyle = '#1b2a22'; g.lineWidth = 6; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(rnd() * 512, rnd() * 384); g.quadraticCurveTo(rnd() * 512, rnd() * 384, rnd() * 512, rnd() * 384); g.stroke(); } return ctex(c); }
function chartTex(sd) { const c = canvas(512, 320), g = c.getContext('2d'); seed = sd; g.fillStyle = '#07090b'; g.fillRect(0, 0, 512, 320); // red candles only
  g.strokeStyle = 'rgba(255,255,255,.06)'; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * 53); g.lineTo(512, i * 53); g.stroke(); }
  let p = 50; for (let i = 0; i < 22; i++) { const o = p, c2 = p + 4 + rnd() * 18, x = 14 + i * 22.5; g.fillStyle = g.strokeStyle = rnd() < .85 ? '#E5484D' : '#17A86B'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 6, o - 6 - rnd() * 8); g.lineTo(x + 6, c2 + 6 + rnd() * 8); g.stroke(); g.fillRect(x, Math.min(o, c2), 12, Math.abs(c2 - o)); p = c2 - rnd() * 6; }
  return ctex(c); }
seed = 5;
const TILE = tileTex(), WOOD = woodTex();

// ---------- corridor (z 14 -> 0) and burning trading room (z 0 -> -10) ----------
const CW = 1.75, CH = 3.0, RW = 4.0, RH = 3.2, RZ = -10;
const wallMat = std({color: '#e7e3dc', roughness: .85, bumpMap: ctex(noiseTex('#808080', .4), false), bumpScale: .6});
const floorMat = std({map: TILE, roughness: .22, metalness: .05}); TILE.repeat.set(5, 20);
{
  const f = new THREE.Mesh(new THREE.PlaneGeometry(12, 30).rotateX(-Math.PI / 2), floorMat); f.position.set(0, 0, 3); f.receiveShadow = true; scene.add(f);
  const ceilMat = std({color: '#d8d4cc', roughness: .9});
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(14, CH), wallMat); w.rotation.y = -s * Math.PI / 2; w.position.set(s * CW, CH / 2, 7); w.receiveShadow = true; scene.add(w); }
  const cc = new THREE.Mesh(new THREE.PlaneGeometry(CW * 2, 14).rotateX(Math.PI / 2), ceilMat); cc.position.set(0, CH, 7); scene.add(cc);
  // wood-panelled pillars and a framed painting (the corridor of the photo meme, rebuilt)
  for (let z = 12; z > 0.5; z -= 3.4) for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.18, CH, .7), std({map: WOOD, roughness: .45, metalness: .05})); p.position.set(s * (CW - .08), CH / 2, z); p.castShadow = p.receiveShadow = true; scene.add(p);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(.03, CH, .02), std({color: '#b8b8b2', metalness: .9, roughness: .2})); trim.position.set(s * (CW - .175), CH / 2, z + .36); scene.add(trim); }
  const frame = new THREE.Mesh(new THREE.BoxGeometry(.06, .95, 1.25), std({color: '#2b2622', roughness: .5})); frame.position.set(-CW + .04, 1.65, 6.2); scene.add(frame);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .82), std({map: paintingTex(), roughness: .6})); art.rotation.y = Math.PI / 2; art.position.set(-CW + .075, 1.65, 6.2); scene.add(art);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.03, .12, 14), std({color: '#3a3330', roughness: .6})); b.position.set(s * (CW - .015), .06, 7); scene.add(b); }
  for (let z = 12.5; z > 0; z -= 2.6) { const l = new THREE.Mesh(new THREE.BoxGeometry(.9, .03, .9), new THREE.MeshBasicMaterial({color: C('#fff4e6').multiplyScalar(2.2)})); l.position.set(0, CH - .02, z); scene.add(l); }
  // door wall between corridor and room
  const dw = 1.7, dh = 2.35;
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(RW - dw / 2, RH, .2), wallMat); m.position.set(s * (dw / 2 + (RW - dw / 2) / 2), RH / 2, 0); m.castShadow = true; scene.add(m); }
  const lint = new THREE.Mesh(new THREE.BoxGeometry(dw, RH - dh, .2), wallMat); lint.position.set(0, dh + (RH - dh) / 2, 0); scene.add(lint);
  // room walls, ceiling, desks with red charts
  const rwMat = std({color: '#c9c4bb', roughness: .9, bumpMap: ctex(noiseTex('#808080', .5), false), bumpScale: .8});
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(10, RH), rwMat); w.rotation.y = -s * Math.PI / 2; w.position.set(s * RW, RH / 2, -5); w.receiveShadow = true; scene.add(w); }
  const bw = new THREE.Mesh(new THREE.PlaneGeometry(RW * 2, RH), rwMat); bw.position.set(0, RH / 2, RZ); bw.receiveShadow = true; scene.add(bw);
  const rc = new THREE.Mesh(new THREE.PlaneGeometry(RW * 2, 10).rotateX(Math.PI / 2), std({color: '#3a322c', roughness: .95})); rc.position.set(0, RH, -5); scene.add(rc);
}
const deskMat = std({color: '#e9e5de', roughness: .5}), darkMat = std({color: '#1c1f22', roughness: .4, metalness: .3});
function desk(x, z, ry, monitors = 2, sd = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.8, .05, .8), deskMat); top.position.y = .74; g.add(top);
  for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.05, .72, .7), darkMat); l.position.set(sx * .85, .36, 0); g.add(l); }
  for (let i = 0; i < monitors; i++) { const mx = (i - (monitors - 1) / 2) * .62;
    const m = new THREE.Mesh(new THREE.BoxGeometry(.58, .36, .03), darkMat); m.position.set(mx, 1.1, -.25); g.add(m);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(.54, .32), new THREE.MeshBasicMaterial({map: chartTex(sd * 7 + i), color: C('#ffffff').multiplyScalar(1.4)})); sc.position.set(mx, 1.1, -.23); g.add(sc);
    const st = new THREE.Mesh(new THREE.BoxGeometry(.04, .2, .04), darkMat); st.position.set(mx, .86, -.27); g.add(st); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g;
}
desk(-2.6, -7.5, .25, 2, 1); desk(2.6, -7.8, -.2, 2, 2); desk(-2.8, -2.6, .1, 1, 3);
// the hero's desk, facing the camera; monitors face away from camera (screens toward the dot)
const heroDesk = desk(0, -4.2, Math.PI, 0, 4);
const mug = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(.07, .065, .15, 32, 1, true), phys({color: '#f4f2ec', roughness: .3, clearcoat: .6, side: THREE.DoubleSide})); b.position.y = .075; mug.add(b);
  const bot = new THREE.Mesh(new THREE.CircleGeometry(.065, 32).rotateX(-Math.PI / 2), phys({color: '#f4f2ec'})); bot.position.y = .002; mug.add(bot);
  const cof = new THREE.Mesh(new THREE.CircleGeometry(.066, 32).rotateX(-Math.PI / 2), std({color: '#3a2214', roughness: .2})); cof.position.y = .12; mug.add(cof);
  const h = new THREE.Mesh(new THREE.TorusGeometry(.045, .012, 10, 24), phys({color: '#f4f2ec'})); h.position.set(.08, .08, 0); mug.add(h);
  mug.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(mug); }
// chair
const chair = new THREE.Group(); { const s = new THREE.Mesh(new THREE.BoxGeometry(.55, .07, .5), darkMat); s.position.y = .47; chair.add(s); const bk = new THREE.Mesh(new THREE.BoxGeometry(.55, .6, .06), darkMat); bk.position.set(0, .8, -.25); chair.add(bk);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .45, 8), darkMat); p.position.y = .22; chair.add(p); chair.position.set(0, 0, -4.95); chair.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(chair); }

// ---------- the extinguisher: HOPIUM + COPIUM, instructions taped over ----------
function labelTex() { const c = canvas(1024, 512), g = c.getContext('2d');
  g.fillStyle = '#d42a24'; g.fillRect(0, 0, 1024, 512);
  // front label wraps the centre (u .25 is the front of a cylinder rotated to face +x... set by mesh rotation)
  const fx = 256 - 150; g.fillStyle = '#f4f1e8'; g.fillRect(fx, 40, 300, 430);
  g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 78px "Inter Tight", Arial'; g.fillText('HOPIUM', 256, 140);
  g.font = '700 34px "JetBrains Mono", monospace'; g.fillText('+', 256, 190); g.font = '900 78px "Inter Tight", Arial'; g.fillText('COPIUM', 256, 268);
  g.fillStyle = '#d42a24'; g.fillRect(fx + 20, 292, 260, 6);
  // instruction panel, taped over
  g.fillStyle = '#ffffff'; g.fillRect(fx + 20, 310, 260, 150); g.fillStyle = '#333'; g.font = '700 22px "Inter Tight", Arial'; g.fillText('HOW TO USE', 256, 336);
  for (let i = 0; i < 5; i++) { g.fillStyle = '#9a9a9a'; g.fillRect(fx + 40, 350 + i * 20, 220 - (i % 2) * 40, 8); }
  g.save(); g.translate(256, 400); for (const [r, y] of [[-.12, -18], [.08, 10], [-.04, 36]]) { g.rotate(r); g.fillStyle = 'rgba(160,160,150,.95)'; g.fillRect(-150, y - 16, 300, 30); g.rotate(-r); } g.restore();
  g.save(); g.translate(300, 405); g.rotate(.12); g.fillStyle = '#f2d84b'; g.fillRect(-60, -48, 120, 100); g.fillStyle = '#222'; g.font = '700 26px "Caveat", "Comic Sans MS", cursive'; g.fillText('good', 0, -6); g.fillText('luck', 0, 26); g.restore();
  return ctex(c); }
const ext = new THREE.Group(); // origin at the bottom of the cylinder
{
  const R = .17, Hc = .95;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, Hc, 64, 1, true), phys({map: labelTex(), roughness: .35, clearcoat: 1, clearcoatRoughness: .1}));
  body.position.y = Hc / 2; body.rotation.y = -Math.PI / 2; ext.add(body); // label faces +z of the group
  const red = phys({color: '#c8231e', roughness: .3, clearcoat: 1, clearcoatRoughness: .1});
  const dome = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), red); dome.position.y = Hc; dome.scale.y = .6; ext.add(dome);
  const base = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), red); base.scale.y = .25; ext.add(base);
  const valve = new THREE.Mesh(new THREE.CylinderGeometry(.045, .055, .14, 24), darkMat); valve.position.y = Hc + .14; ext.add(valve);
  const lever = new THREE.Mesh(new THREE.BoxGeometry(.04, .025, .28), darkMat); lever.position.set(0, Hc + .23, .06); lever.rotation.x = -.2; ext.add(lever);
  const gauge = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .02, 24).rotateX(Math.PI / 2), std({color: '#f4f4f0', roughness: .3})); gauge.position.set(.06, Hc + .14, .05); ext.add(gauge);
  ext.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  ext.userData = {R, Hc};
}
scene.add(ext);
const hoseMat = std({color: '#16181a', roughness: .5});
let hose = new THREE.Mesh(new THREE.BufferGeometry(), hoseMat); hose.castShadow = true; scene.add(hose);
const horn = new THREE.Mesh(new THREE.CylinderGeometry(.05, .014, .3, 24, 1, true), std({color: '#101214', roughness: .35, side: THREE.DoubleSide})); horn.castShadow = true; scene.add(horn);
const bracket = new THREE.Mesh(new THREE.BoxGeometry(.06, .24, .2), darkMat); bracket.position.set(RW - .03, 1.15, -3.2); scene.add(bracket);
const sign = new THREE.Mesh(new THREE.PlaneGeometry(.38, .2), std({map: (() => { const c = canvas(256, 128), g = c.getContext('2d'); g.fillStyle = '#c8231e'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#fff'; g.font = '800 30px "Inter Tight", Arial'; g.textAlign = 'center'; g.fillText('FIRE', 128, 56); g.fillText('EXTINGUISHER', 128, 96); return ctex(c); })(), roughness: .5}));
sign.rotation.y = -Math.PI / 2; sign.position.set(RW - .01, 2.05, -3.2); scene.add(sign);

// ---------- burning coin balls (BTC, ETH) with chill half-lidded eyes ----------
const COIN = {bitcoin: '#F7931A', ethereum: '#627EEA'};
const coinBalls = [];
async function buildCoins() {
  for (const [id, col, x, z] of [['bitcoin', '#F7931A', -2.15, -5.6], ['ethereum', '#627EEA', 2.2, -6.1]]) {
    let img = null; try { img = await loadImg(`/social/dot-club/coins/${id}.png`); } catch (e) { console.warn('coin logo missing, run social/dot-club/fetch-coins.mjs'); }
    const c = canvas(1024, 512), g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, 1024, 512); if (img) g.drawImage(img, 256 - 100, 292 - 100, 200, 200);
    const sh = g.createLinearGradient(0, 0, 0, 512); sh.addColorStop(0, 'rgba(0,0,0,.25)'); sh.addColorStop(.4, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, 0, 1024, 512); // soot on top
    const r = .55, b = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), phys({map: ctex(c), roughness: .45, clearcoat: .3}));
    b.scale.setScalar(r); b.position.set(x, r, z); b.rotation.y = Math.atan2(-x, 3 - z); b.castShadow = b.receiveShadow = true; scene.add(b);
    for (const sd of [-1, 1]) { const d = V(sd * .3, .34, .9).normalize();
      const e = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), phys({color: '#eef0ec', roughness: .25, clearcoat: 1})); e.scale.setScalar(.2); e.position.copy(d).multiplyScalar(.93); b.add(e);
      const pu = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), phys({color: '#07090a', roughness: .15, clearcoat: 1})); pu.scale.setScalar(.1); pu.position.copy(d).multiplyScalar(1.05); b.add(pu);
      const lid = new THREE.Mesh(new THREE.SphereGeometry(1.02, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), phys({color: col, roughness: .4})); lid.scale.setScalar(.215); lid.position.copy(e.position); lid.lookAt(e.position.clone().add(V(0, 1, 0))); lid.rotation.x += .75; b.add(lid); }
    coinBalls.push({b, x, z, r});
  }
}

// ---------- fire: camera-facing flame cards (procedural noise shader), flickering lights, smoke ----------
const flameMat = (sd) => new THREE.ShaderMaterial({
  uniforms: {time: {value: 0}, sd: {value: sd}, amt: {value: 1}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform float time, sd, amt; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * n(p); p *= 2.03; a *= .5; } return s; }
    void main(){ vec2 uv = vUv; float y = uv.y; vec2 p = vec2((uv.x - .5) * 2., y);
      float q = fbm(vec2(p.x * 1.6 + sd, y * 2.2 - time * 1.8));
      float r = fbm(vec2(p.x * 3.5 - sd, y * 4. - time * 3.2));
      float w = mix(.95, .05, pow(y, .8)) * (.7 + .6 * q);
      float d = abs(p.x + .5 * (q - .5) * y) / max(w, .001);
      float m = smoothstep(1., .3, d) * smoothstep(0., .06, y) * smoothstep(.95, .45 + .35 * r, y + .3 * (q - .4));
      float heat = smoothstep(.75, 0., d) * (1. - y * .9) * (.6 + .6 * r);
      vec3 col = mix(vec3(.9, .12, .02), vec3(1.6, .55, .08), smoothstep(.1, .5, heat));
      col = mix(col, vec3(2.2, 1.5, .6), smoothstep(.55, .95, heat));
      gl_FragColor = vec4(col * m * amt, 1.); }`,
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide});
const flames = [];
function flame(x, y, z, w, h, t0 = 0, grow = 1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), flameMat(rnd() * 20)); m.userData.noAO = true; m.frustumCulled = false; scene.add(m); flames.push({m, x, y, z, w, h, t0, grow, ph: rnd() * 9}); }
seed = 41;
// fires in the room (grow over time), around the walls, on the side desks, along the ceiling, on the coins
for (let i = 0; i < 14; i++) flame(-3.6 + rnd() * 7.2, 0, -9.6 + rnd() * .6, .9 + rnd() * .8, 1.2 + rnd() * 1.4, 0, 1.5);
for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -1.4 - i * 1.5 - rnd() * .6; if (s > 0 && z > -4.6 && z < -1.9) continue; flame(s * (3.55 + rnd() * .3), 0, z, .8 + rnd() * .6, 1 + rnd() * 1.3, 0, 1.4); }
for (let i = 0; i < 12; i++) { const x = (rnd() - .5) * 7, z = -1.2 - rnd() * 8.4; if (Math.abs(x) < 1.3 && z > -6.2 && z < -2.6) continue; if (x > 2.6 && z > -4.6 && z < -1.9) continue; flame(x, 0, z, .5 + rnd() * .5, .6 + rnd() * .8, 0, 1.6); }
for (const [x, z] of [[-2.6, -7.5], [2.6, -7.8], [-2.8, -2.6]]) for (let i = 0; i < 3; i++) flame(x + (rnd() - .5) * 1.4, .76, z + (rnd() - .5) * .5, .5 + rnd() * .4, .7 + rnd() * .6, 0, 1.3);
for (let i = 0; i < 10; i++) flame(-3.5 + rnd() * 7, RH - .45, -2 - rnd() * 7.5, 1 + rnd() * .8, .55 + rnd() * .3, 4.5, 1.6);
const coinFlames = [];
const fireLights = [[-2.2, .9, -6], [2.2, .9, -6.6], [0, 1.4, -8.6], [-3, 1, -2.8], [3, 1, -3.4]].map(([x, y, z], i) => { const l = new THREE.PointLight(C('#ff8a3a'), 0, 9, 1.6); l.position.set(x, y, z); scene.add(l); return {l, ph: i * 1.7}; });
// smoke under the ceiling: dark soft cards
const smokeMat = new THREE.ShaderMaterial({uniforms: {time: {value: 0}, amt: {value: 0}},
  vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vW = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform float time, amt; varying vec2 vUv; varying vec3 vW;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * n(p); p *= 2.; a *= .5; } return s; }
    void main(){ float f = fbm(vW.xz * .6 + vec2(time * .12, -time * .05)); float a = smoothstep(.35, .8, f) * amt * smoothstep(0., .2, vUv.y) * smoothstep(1., .7, vUv.y) * smoothstep(0., .15, vUv.x) * smoothstep(1., .85, vUv.x);
      gl_FragColor = vec4(vec3(.06, .05, .045), a * .9); }`, transparent: true, depthWrite: false, side: THREE.DoubleSide});
const smoke = new THREE.Mesh(new THREE.PlaneGeometry(RW * 2, 10).rotateX(Math.PI / 2), smokeMat); smoke.position.set(0, RH - .35, -5); smoke.userData.noAO = true; scene.add(smoke);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight(C('#fff1e0'), C('#3a2a20'), .55); scene.add(hemi);
const corridorKey = new THREE.SpotLight(C('#fff3e2'), 14, 14, .9, .8, 2); corridorKey.castShadow = true; corridorKey.shadow.mapSize.set(2048, 2048); corridorKey.shadow.bias = -.0004; corridorKey.shadow.normalBias = .02; scene.add(corridorKey, corridorKey.target);
const roomKey = new THREE.SpotLight(C('#ffb070'), 60, 14, .8, .9, 2); roomKey.position.set(-1.2, RH - .2, -1.6); roomKey.target.position.set(0, .6, -4.8); roomKey.castShadow = true; roomKey.shadow.mapSize.set(2048, 2048); roomKey.shadow.bias = -.0004; roomKey.shadow.normalBias = .02; scene.add(roomKey, roomKey.target);
const face = new THREE.SpotLight(C('#ffd2a0'), 10, 6, .5, 1, 2); scene.add(face, face.target);

// ---------- the dot ----------
const DOT_R = .5;
const dot = createDot(THREE, {style: 'board'}); dot.root.scale.setScalar(DOT_R); scene.add(dot.root);
dot.feet.forEach((f) => { f.visible = false; });

// ---------- story: dot pose, gloves, extinguisher, camera ----------
const EXT_WALL = V(RW - .2, .7, -3.2);
function story(t) {
  const s = {pos: V(), yaw: 0, sq: 1, nod: 0, roll: 0, eye: [.6, 0, 0, .2], brow: [-.5, 0], gloves: [null, null], ext: {pos: EXT_WALL.clone(), rot: new THREE.Euler(0, -Math.PI / 2, 0)}, held: false, mug: null, cam: null, fireK: 0};
  s.fireK = .55 + .45 * sm(seg(t, T.door, T.fine)) + .9 * sm(seg(t, T.solo, T.end - .5)); // fire grows harder during the solo
  if (t < T.door) { // gliding down the corridor toward the room (-z) with little hops, deadpan; camera backs away in front of it
    const k = seg(t, 0, T.door), hop = Math.abs(Math.sin(t * Math.PI * 2.2));
    s.pos.set(.05 * Math.sin(t * 2.2), .06 * hop, lerp(9.5, 1.8, k)); s.sq = 1 - .06 * (1 - hop); s.yaw = Math.PI; s.roll = .06 * Math.sin(t * Math.PI * 2.2);
    s.eye = [.55, .2 * Math.sin(t), -.1, .25];
    s.cam = {pos: V(.3, .8, s.pos.z - 3.1), look: V(0, .62, s.pos.z), fov: 34, focus: V(0, .5, s.pos.z - .45), ap: .03};
  } else if (t < T.fine) { // stops in the doorway, sees the fire; over-the-shoulder into the room
    s.pos.set(-.25, 0, 1.0); s.yaw = Math.PI + .15; s.eye = [lerp(.55, .9, sm(seg(t, T.door, T.door + .4))), 0, .1, 0]; s.brow = [lerp(-.5, .6, sm(seg(t, T.door, T.door + .4))), 0];
    s.cam = {pos: V(.55, 1.15, 2.7), look: V(-.1, .85, -5.5), fov: 38, focus: V(0, .8, -5.6), ap: .03};
  } else if (t < T.notice) { // this is fine: sitting at the desk in the middle of the fire, mug in glove
    s.pos.set(0, .5, -4.95); s.yaw = 0; const b = Math.sin(t * 1.6);
    s.eye = [.55 - .45 * Math.max(0, Math.sin(Math.PI * seg(t, 6.0, 6.35))), .05, -.1, .3]; s.brow = [-.2, .05 * b];
    s.mug = V(.36, .76, -4.55); s.gloves[1] = {pos: V(.85, .6, .7), rot: new THREE.Euler(0, 0, -.6), curl: .9};
    if (t > 6.4) { const k = sm(seg(t, 6.4, 6.9)) * (1 - sm(seg(t, 7.0, 7.3))); s.mug.y += .22 * k; s.gloves[1].pos.y += .45 * k; s.mug.x -= .12 * k; s.gloves[1].pos.x -= .25 * k; }
    s.cam = {pos: V(0, 1.12, -.6), look: V(0, 1.0, -5.4), fov: 44, focus: V(0, 1, -4.6), ap: .02};
  } else if (t < T.label) { // notices the extinguisher on the wall to its right
    s.pos.set(0, .5, -4.95); const k = ease(seg(t, T.notice, T.notice + .5)); s.yaw = -1.0 * k; s.eye = [lerp(.55, .85, k), .5 * k, .05, 0]; s.brow = [lerp(-.2, .7, k), 0];
    s.mug = V(.36, .76, -4.55);
    s.cam = {pos: V(-1.35, 1.5, -6.9), look: V(2.0, .85, -3.7), fov: 42, focus: V(3.6, 1.1, -3.25), ap: .018};
  } else if (t < T.shrug) { // insert: the instructions are taped over
    s.pos.set(1.4, 0, -4.6); s.yaw = -1.2; s.eye = [.5, 0, 0, .5]; s.brow = [-.8, .3];
    const lbl = EXT_WALL.clone().add(V(-.17, .47, 0));
    s.cam = {pos: lbl.clone().add(V(-1.65, .05, .22 + .04 * Math.sin(t))), look: lbl.clone().add(V(0, -.02, 0)), fov: 30, focus: lbl.clone().add(V(-.17, 0, 0)), ap: .006};
  } else if (t < T.solo) { // holds it up, squints at the taped-over instructions, shrugs
    s.pos.set(1.9, 0, -3.6); s.yaw = -.35; const sh = sm(seg(t, T.shrug + .5, T.shrug + .75)) * (1 - sm(seg(t, T.solo - .2, T.solo)));
    s.eye = [.32 + .3 * sh, -.15, -.2, .75 * (1 - sh)]; s.brow = [-.9 + 1.5 * sh, .5 * (1 - sh)]; s.roll = .12 * sh;
    s.held = true; s.ext = {pos: V(1.9 + .42, .1 + .1 * sh, -3.6 + .45), rot: new THREE.Euler(-.1, -.55, .1)};
    s.gloves = [{pos: V(.45, .5 + .9 * sh, 1.0), rot: new THREE.Euler(.2, 0, .5 + .5 * sh), curl: .7 - .5 * sh}, {pos: V(1.25, .45 + .9 * sh, .95), rot: new THREE.Euler(.2, 0, -.5 - .5 * sh), curl: .7 - .5 * sh}];
    s.cam = {pos: V(.75, .95, -1.25), look: V(1.85, .7, -3.4), fov: 38, focus: V(1.85, .62, -3.0), ap: .02};
  } else { // the solo: leans back, extinguisher held across the body like a sax, horn at the face, eye shut, fire roaring
    const b = (t - T.solo) * 1.6; s.pos.set(0, 0, -3.6); s.yaw = .3 + .08 * Math.sin(b); s.held = true;
    s.roll = -.14 + .1 * Math.sin(b * 2); s.nod = -.38 - .1 * Math.sin(b * 2 + .5); s.sq = 1 - .04 * Math.abs(Math.sin(b * 2));
    s.eye = [.0, 0, 0, 0]; s.brow = [1.0 + .3 * Math.sin(b * 2), .15];
    s.ext = {pos: V(.55, .08, -3.0), rot: new THREE.Euler(.15, -.6, .5 + .06 * Math.sin(b * 2))};
    s.gloves = [{pos: V(.55, .95, 1.25), rot: new THREE.Euler(-.3, .3, -1.1), curl: .75 + .2 * Math.sin(b * 6)}, {pos: V(1.35, .35, 1.15), rot: new THREE.Euler(-.2, .2, -1.3), curl: .7 + .25 * Math.sin(b * 6 + 1)}];
    const k = seg(t, T.solo, T.end);
    s.cam = {pos: V(lerp(-1.75, -1.5, k), lerp(.42, .5, k), lerp(-.45, -.75, k)), look: V(-.22, .76, -3.45), fov: lerp(46, 42, k), focus: V(.2, .7, -3.2), ap: .02};
  }
  return s;
}
function applyStory(t) {
  const s = story(t);
  dot.root.position.copy(s.pos); dot.yaw.rotation.set(0, s.yaw, 0);
  dot.body.rotation.set(s.nod, 0, s.roll); dot.body.scale.set(1 / Math.sqrt(s.sq), s.sq, 1 / Math.sqrt(s.sq)); dot.body.position.y = s.sq;
  dot.setEye(...s.eye); dot.setBrow(...s.brow);
  for (const i of [0, 1]) { const g = s.gloves[i]; if (g) dot.setGlove(i, g.pos, g.rot, g.curl, 1); else dot.setGlove(i, V(0, -5, 0), new THREE.Euler(), 0, 0); }
  // extinguisher: on the wall bracket, or held (in world space, relative to the dot in the solo)
  ext.position.copy(s.ext.pos); ext.rotation.copy(s.ext.rot); ext.updateMatrixWorld(true);
  const top = V(0, ext.userData.Hc + .16, 0).applyMatrix4(ext.matrixWorld);
  let nozzle, ndir;
  dot.root.updateMatrixWorld(true);
  if (t >= T.solo) { // horn pressed under the eye where a mouth would be (meme stickers may break the no-mouth rule)
    const mouth = V(0, -.6, .84).applyMatrix4(dot.body.matrixWorld); nozzle = mouth; ndir = V(.3, -.5, 1).transformDirection(dot.body.matrixWorld).negate(); }
  else { nozzle = V(.26, ext.userData.Hc * .5, -.04).applyMatrix4(ext.matrixWorld); ndir = V(0, -1, 0); }
  const mid = top.clone().lerp(nozzle, .5).add(V(0, -.25, 0));
  hose.geometry.dispose(); hose.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([top, top.clone().add(V(0, .08, 0)), mid, nozzle.clone().addScaledVector(ndir, .3), nozzle.clone().addScaledVector(ndir, .15)]), 40, .022, 10);
  horn.position.copy(nozzle.clone().addScaledVector(ndir, .02)); horn.quaternion.setFromUnitVectors(V(0, 1, 0), ndir.clone().negate());
  mug.visible = !!s.mug; if (s.mug) mug.position.copy(s.mug);
  // fire
  flames.forEach((f, i) => { const g = cl(s.fireK * f.grow * (f.t0 ? sm(seg(t, f.t0, f.t0 + 2)) : 1), 0, 2.4), fl = 1 + .12 * Math.sin(t * 9 + f.ph) + .08 * Math.sin(t * 17 + f.ph * 2);
    f.m.visible = g > .02; f.m.position.set(f.x, f.y, f.z); f.m.scale.set(f.w * (.7 + .3 * g), f.h * g * fl, 1); f.m.material.uniforms.time.value = t + f.ph; f.m.material.uniforms.amt.value = .5;
    f.m.quaternion.copy(camera.quaternion); });
  fireLights.forEach((L) => { L.l.intensity = 5 * s.fireK * (1 + .3 * Math.sin(t * 11 + L.ph) + .2 * Math.sin(t * 23 + L.ph * 3)); });
  smokeMat.uniforms.time.value = t; smokeMat.uniforms.amt.value = .35 + .4 * s.fireK;
  coinBalls.forEach((c, i) => { c.b.position.y = c.r * (1 + .02 * Math.sin(t * 3 + i)); });
  // lights follow the action
  const inCorr = t < T.door;
  corridorKey.intensity = inCorr ? 14 : 0; corridorKey.position.set(.5, CH - .1, s.pos.z + 2.4); corridorKey.target.position.copy(s.pos); corridorKey.target.updateMatrixWorld();
  face.position.copy(s.cam.pos).add(V(.4, .6, 0)); face.target.position.copy(s.pos).add(V(0, .5, 0)); face.target.updateMatrixWorld(); face.intensity = t > T.fine ? 8 : 4;
  scene.fog.density = inCorr ? .025 : .055 + .03 * s.fireK; scene.fog.color.set(inCorr ? '#2a221c' : '#3a2416');
  return s;
}

// ---------- 2D overlay: meme captions and the end card ----------
const ov = canvas(W, H); ov.style.cssText = 'position:absolute;left:0;top:0'; document.body.appendChild(ov);
const og = ov.getContext('2d');
let LOGO;
function caption(text, x, y, size, alpha, align = 'center', serif = false) {
  og.globalAlpha = alpha; og.textAlign = align; og.textBaseline = 'alphabetic';
  og.font = serif ? `700 ${size}px Georgia, "Times New Roman", serif` : `800 ${size}px "Inter Tight", Arial, sans-serif`;
  og.lineJoin = 'round'; og.lineWidth = size * .14; og.strokeStyle = serif ? '#ffffff' : '#000000'; og.strokeText(text, x, y);
  og.fillStyle = serif ? '#111111' : '#ffffff'; og.fillText(text, x, y); og.globalAlpha = 1;
}
function drawOverlay(t) {
  og.clearRect(0, 0, W, H);
  const fine = sm(seg(t, T.fine + .35, T.fine + .6)) * (1 - sm(seg(t, T.notice - .2, T.notice)));
  if (fine > 0) caption('This is fine.', W / 2, H * .14, 92, fine);
  const tt = sm(seg(t, T.title, T.title + .5)) * (1 - sm(seg(t, T.end - .3, T.end)));
  if (tt > 0) { caption('Jazz for', W * .36, H * .8, 128, tt, 'center', true); caption('your Soul', W * .62, H * .9, 128, tt, 'center', true); }
  if (t > T.end) { // smoke to ink, the dot lands as the logo dot
    const a = sm(seg(t, T.end, T.end + .5)); og.globalAlpha = a; og.fillStyle = INK; og.fillRect(0, 0, W, H);
    const LW = W * .72, LH = LW * 328 / 2005, LX = (W - LW) / 2, LY = (H - LH) / 2, dx = LX + LW * 258.5 / 2005, dy = LY + LH * 261 / 328, dr = LW * 59 / 2005;
    const k = ease(seg(t, T.end + .2, T.end + 1.2)), cx = lerp(W * .5, dx, k), cy = lerp(H * 1.1, dy, k) - Math.sin(Math.PI * k) * H * .25;
    og.globalAlpha = sm(seg(t, T.end + .9, T.end + 1.4)); if (LOGO) og.drawImage(LOGO, LX, LY, LW, LH);
    og.globalAlpha = a; og.fillStyle = GREEN; og.beginPath(); og.arc(cx, cy, dr * lerp(2.2, 1, k), 0, 7); og.fill(); og.globalAlpha = 1;
  }
}

// ================= rendering =================
const rtOpt = {type: THREE.HalfFloatType};
const comp = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, rtOpt)); comp.renderToScreen = false;
comp.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, W, H); gtao.blendIntensity = .85;
gtao.updateGtaoMaterial({radius: .4, distanceExponent: 1.6, thickness: 1, scale: 1, samples: 16});
{ const ovv = gtao.overrideVisibility.bind(gtao); gtao.overrideVisibility = function () { ovv(); scene.traverse((o) => { if (o.userData.noAO) o.visible = false; }); }; }
comp.addPass(gtao);
const accRT = new THREE.WebGLRenderTarget(W, H, {type: THREE.HalfFloatType, depthBuffer: false});
const ghostRT = new THREE.WebGLRenderTarget(Math.round(W / 2), Math.round(H / 2), {type: THREE.HalfFloatType});
const accQuad = new FullScreenQuad(new THREE.ShaderMaterial({uniforms: {tSrc: {value: null}, w: {value: 1}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: 'uniform sampler2D tSrc; uniform float w; varying vec2 vUv; void main(){ vec3 c = texture2D(tSrc, vUv).rgb; bool ok = c.r >= 0. && c.g >= 0. && c.b >= 0. && c.r < 6e4 && c.g < 6e4 && c.b < 6e4; c = ok ? min(c, vec3(64.)) : vec3(0.); gl_FragColor = vec4(c * w, w); }',
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false}));
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const post = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, rtOpt));
const src = new ShaderPass({uniforms: {tSrc: {value: null}}, vertexShader: VS, fragmentShader: 'uniform sampler2D tSrc; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tSrc, vUv); }'}, 'none');
src.uniforms.tSrc.value = accRT.texture; post.addPass(src);
post.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), .35, .55, 1.5));
post.addPass(new OutputPass());
// grade + the "Jazz for your Soul" double exposure: a big soft close-up of the dot's face, screened over the lower left
const grade = new ShaderPass({uniforms: {tDiffuse: {value: null}, tGhost: {value: ghostRT.texture}, ghost: {value: 0}, seed: {value: 0}, aspect: {value: ASPECT}},
  vertexShader: VS,
  fragmentShader: `uniform sampler2D tDiffuse, tGhost; uniform float ghost, seed, aspect; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
      if (ghost > 0.) { vec3 g = texture2D(tGhost, vUv).rgb; bool ok = g.r >= 0. && g.g >= 0. && g.b >= 0. && g.r < 6e4 && g.g < 6e4 && g.b < 6e4; g = ok ? g : vec3(0.); g = g / (1. + g); g = pow(g, vec3(1. / 2.2));
        vec2 q = (vUv - vec2(.3, .32)) * vec2(aspect, 1.); float m = smoothstep(.5, .1, length(q));
        c = mix(c, g * 1.1, clamp(ghost * m * 1.6, 0., .62)); } // soft double exposure, like the photo
      vec2 q = (vUv - .5) * vec2(aspect, 1.); c *= mix(.7, 1., smoothstep(1.05, .25, length(q)));
      c += (h(vUv * 1000.) - .5) * .03;
      gl_FragColor = vec4(c, 1.); }`});
grade.uniforms.tGhost.value = ghostRT.texture; post.addPass(grade);

const _r = V(), _u = V();
function applyCamera(s, ax, ay, jx, jy) {
  camera.fov = s.fov; camera.position.copy(s.pos); camera.up.set(0, 1, 0); camera.lookAt(s.look); camera.updateMatrixWorld();
  const F = Math.max(.15, s.focus.clone().sub(s.pos).dot(V(0, 0, -1).applyQuaternion(camera.quaternion)));
  _r.set(1, 0, 0).applyQuaternion(camera.quaternion); _u.set(0, 1, 0).applyQuaternion(camera.quaternion);
  camera.position.addScaledVector(_r, ax).addScaledVector(_u, ay); camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const e = camera.projectionMatrix.elements; e[8] += -e[0] * ax / F + 2 * jx / W; e[9] += -e[5] * ay / F + 2 * jy / H;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
const hw = (t, a) => V(noise(t * .8, 1) * a, noise(t * .8, 9) * a * .7, noise(t * .6, 17) * a * .4);
let frameNo = 0;
function renderFrame(t, spp = SPP) {
  drawOverlay(t);
  if (t > T.end + .6) { renderer.setRenderTarget(null); renderer.setClearColor(INK); renderer.clear(); return; }
  renderer.setRenderTarget(accRT); renderer.setClearColor(0x000000, 0); renderer.clear();
  for (let i = 0; i < spp; i++) {
    const ts = t + ((i + .5) / spp - .5) * SHUTTER / FPS;
    const s0 = story(ts); const cam = {...s0.cam, pos: s0.cam.pos.clone().add(hw(ts, .025))};
    const r = Math.sqrt(halton(i + 1, 2)) * cam.ap, th = halton(i + 1, 3) * Math.PI * 2;
    applyCamera(cam, r * Math.cos(th), r * Math.sin(th), halton(i + 1, 5) - .5, halton(i + 1, 7) - .5);
    applyStory(ts);
    const jx = (halton(i + 1, 11) - .5) * .4, jz = (halton(i + 1, 13) - .5) * .4; roomKey.position.set(-1.2 + jx, RH - .2, -1.6 + jz);
    renderer.shadowMap.needsUpdate = true;
    comp.render();
    accQuad.material.uniforms.tSrc.value = comp.readBuffer.texture; accQuad.material.uniforms.w.value = 1 / spp;
    renderer.setRenderTarget(accRT); renderer.autoClear = false; accQuad.render(renderer); renderer.autoClear = true;
  }
  // ghost close-up for the double exposure (solo only): eye shut, blissful, lit by the fire
  const ga = t > T.ghost ? sm(seg(t, T.ghost, T.ghost + .6)) * (.55 + .25 * Math.sin((t - T.ghost) * 2.4)) * (1 - sm(seg(t, T.end - .4, T.end))) : 0;
  grade.uniforms.ghost.value = ga;
  if (ga > 0) { applyStory(t); const e = dot.eye.getWorldPosition(V()); const save = {fov: camera.fov};
    const fwd = V(0, .06, 1).normalize().transformDirection(dot.body.matrixWorld), side = V().crossVectors(fwd, V(0, 1, 0)).normalize(); camera.fov = 34; camera.position.copy(e).addScaledVector(fwd, 1.3).addScaledVector(side, .38).add(V(0, -.05, 0)); camera.lookAt(e.clone().add(V(0, -.1, 0))); camera.updateProjectionMatrix();
    flames.forEach((f) => { f.m.quaternion.copy(camera.quaternion); });
    renderer.setRenderTarget(ghostRT); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera); camera.fov = save.fov; }
  renderer.setRenderTarget(null);
  grade.uniforms.seed.value = (frameNo++ % 97) * 1.37 + t;
  post.render();
}

await buildCoins();
// coin flames: fire on top of the burning coins
coinBalls.forEach((c) => { for (let i = 0; i < 3; i++) flame(c.x + (rnd() - .5) * .3, c.r * 1.6, c.z + (rnd() - .5) * .2, .55, .9, 0, 1.2); });
LOGO = await loadImg('/hotcoin-tradfi/public/brand/logo-official-white.png');
await document.fonts.ready;
renderFrame(0, 1);
window.setT = (t) => { renderFrame(t); return true; };
window.DBG = {renderer, ghostRT, grade, renderFrame, camera, post};
window.READY = {spp: SPP, w: W, h: H, dur: DUR, beats: T};
