// Hotcoin "Jazz for your Soul": the dot glides into a burning trading room, the burning coins point at the HOPIUM + COPIUM
// extinguisher begging for help, it turns it around to read "how to use" (taped over), and plays it like a sax while it all burns.
// Meme format referenced (situation only, no copied artwork or people): "Jazz for your Soul".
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
const DUR = 24.0;
// beats of the story (seconds)
// solo = the music hit (BOOM): hard cut from aiming at the fire to playing it like a sax
const T = {corridor: 0, door: 3.0, walk: 4.4, point: 5.6, notice: 7.0, grab: 8.4, turn: 9.2, nod: 10.4, aim: 11.4, solo: 12.6, s2: 15.2, s3: 18.2, ghost: 13.6, title: 16.4, end: 21.6}; // a longer solo in three shots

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
const mug = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(.07, .065, .15, 32, 1, true), phys({color: '#f4f2ec', roughness: .3, clearcoat: .6, side: THREE.DoubleSide})); b.position.y = .075; mug.add(b);
  const bot = new THREE.Mesh(new THREE.CircleGeometry(.065, 32).rotateX(-Math.PI / 2), phys({color: '#f4f2ec'})); bot.position.y = .002; mug.add(bot);
  const cof = new THREE.Mesh(new THREE.CircleGeometry(.066, 32).rotateX(-Math.PI / 2), std({color: '#3a2214', roughness: .2})); cof.position.y = .12; mug.add(cof);
  const h = new THREE.Mesh(new THREE.TorusGeometry(.045, .012, 10, 24), phys({color: '#f4f2ec'})); h.position.set(.08, .08, 0); mug.add(h);
  mug.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(mug); mug.visible = false; }
// chair
const chair = new THREE.Group(); { const s = new THREE.Mesh(new THREE.BoxGeometry(.55, .07, .5), darkMat); s.position.y = .47; chair.add(s); const bk = new THREE.Mesh(new THREE.BoxGeometry(.55, .6, .06), darkMat); bk.position.set(0, .8, -.25); chair.add(bk);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .45, 8), darkMat); p.position.y = .22; chair.add(p); chair.position.set(0, 0, -4.95); chair.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }

// ---------- the extinguisher: HOPIUM + COPIUM, instructions taped over ----------
function labelTex() { const c = canvas(1024, 512), g = c.getContext('2d');
  g.fillStyle = '#d42a24'; g.fillRect(0, 0, 1024, 512);
  // front (u .25 faces +z of the extinguisher group): HOPIUM + COPIUM
  g.fillStyle = '#f4f1e8'; g.fillRect(256 - 150, 60, 300, 330);
  g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 78px "Inter Tight", Arial'; g.fillText('HOPIUM', 256, 170);
  g.font = '700 34px "JetBrains Mono", monospace'; g.fillText('+', 256, 222); g.font = '900 78px "Inter Tight", Arial'; g.fillText('COPIUM', 256, 305);
  g.fillStyle = '#d42a24'; g.fillRect(256 - 130, 340, 260, 8);
  // back (u .75): HOW TO USE, taped over, with a note
  const bx = 768; g.fillStyle = '#ffffff'; g.fillRect(bx - 150, 60, 300, 360); g.fillStyle = '#222'; g.font = '800 40px "Inter Tight", Arial'; g.fillText('HOW TO USE', bx, 120);
  for (let i = 0; i < 9; i++) { g.fillStyle = '#9a9a9a'; g.fillRect(bx - 120, 150 + i * 26, 240 - (i % 3) * 40, 10); }
  g.save(); g.translate(bx, 270); for (const [r, y] of [[-.1, -70], [.07, -22], [-.05, 26], [.09, 74]]) { g.rotate(r); g.fillStyle = 'rgba(150,150,140,.96)'; g.fillRect(-170, y - 22, 340, 42); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-170, y - 22, 340, 6); g.rotate(-r); } g.restore();
  g.save(); g.translate(bx + 30, 300); g.rotate(.12); g.fillStyle = '#f2d84b'; g.fillRect(-85, -70, 170, 140); g.fillStyle = '#222'; g.font = '700 44px "Comic Sans MS", cursive'; g.fillText('good', 0, -8); g.fillText('luck', 0, 42); g.restore();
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
const EXT_Z = -5.6;
const bracket = new THREE.Mesh(new THREE.BoxGeometry(.06, .24, .2), darkMat); bracket.position.set(RW - .03, 1.15, EXT_Z); scene.add(bracket);
const sign = new THREE.Mesh(new THREE.PlaneGeometry(.38, .2), std({map: (() => { const c = canvas(256, 128), g = c.getContext('2d'); g.fillStyle = '#c8231e'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#fff'; g.font = '800 30px "Inter Tight", Arial'; g.textAlign = 'center'; g.fillText('FIRE', 128, 56); g.fillText('EXTINGUISHER', 128, 96); return ctex(c); })(), roughness: .5}));
sign.rotation.y = -Math.PI / 2; sign.position.set(RW - .01, 2.05, EXT_Z); scene.add(sign);
// solo props: a short nozzle at the end of the hose and a little pucker where it goes in (meme exception to the no-mouth rule)
const nozzleM = new THREE.Mesh(new THREE.CylinderGeometry(.016, .02, .12, 16), std({color: '#0d0f10', roughness: .3})); nozzleM.castShadow = true; scene.add(nozzleM);
const pucker = new THREE.Mesh(new THREE.TorusGeometry(.038, .016, 12, 32), phys({color: '#3F7A2A', roughness: .35, clearcoat: .8})); pucker.castShadow = true; scene.add(pucker);

// ---------- burning coins: wide worried eyes on the dot, one glove points at the extinguisher, the other waves for help ----------
const coinBalls = [];
const COINS = [['bitcoin', '#F7931A', -1.35, -2.3], ['solana', '#7B3FE4', -2.45, -3.9], ['ethereum', '#627EEA', -1.05, -5.4], ['ripple', '#F2F2EE', .55, -7.0], ['dogecoin', '#C2A633', -2.7, -7.3]];
function pointingGlove(src, point) { const ud = src.userData; src.userData = {}; const h = src.clone(); src.userData = ud;
  const hand = h.children[0], piv = hand.children.filter((c) => c.isGroup); // [finger0 (index), finger1, finger2, thumb]
  h.userData.piv = piv;
  if (point) { piv.slice(1, 3).forEach((p) => { p.rotation.x = -1.5; p.children.filter((c) => c.isGroup).forEach((k) => { k.rotation.x = -1.4; }); }); piv[3].rotation.x = -.9; }
  scene.add(h); return h; }
async function buildCoins() {
  for (const [id, col, x, z] of COINS) {
    let img = null; try { img = await loadImg(`/social/dot-club/coins/${id}.png`); } catch (e) { console.warn('coin logo missing, run social/dot-club/fetch-coins.mjs'); }
    const c = canvas(1024, 512), g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, 1024, 512);
    const L = 250, lx = 256 - L / 2, ly = 298 - L / 2; // big logo on the belly, below the eyes
    if (img && id === 'ripple') { // white ball: keep only the mark from the official logo, drawn black (its dark disc is dropped)
      const t = canvas(L, L), tg = t.getContext('2d'); tg.drawImage(img, 0, 0, L, L); const im = tg.getImageData(0, 0, L, L), px = im.data;
      for (let k = 0; k < px.length; k += 4) { const lum = (px[k] + px[k + 1] + px[k + 2]) / 3; px[k + 3] = lum < 110 ? px[k + 3] : 0; px[k] = px[k + 1] = px[k + 2] = 18; }
      tg.putImageData(im, 0, 0); for (const [ox, oy] of [[0, 0], [-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, 2], [-2, 2], [2, -2]]) g.drawImage(t, lx + ox, ly + oy); // slightly bolder strokes
    } else if (img && id === 'ethereum') { // the official diamond, recoloured white so it reads on the blue ball
      const t = canvas(L, L), tg = t.getContext('2d'); tg.drawImage(img, 0, 0, L, L); const im = tg.getImageData(0, 0, L, L), px = im.data;
      for (let k = 0; k < px.length; k += 4) { const lum = (px[k] + px[k + 1] + px[k + 2]) / 3; px[k] = px[k + 1] = px[k + 2] = 245 - (lum > 120 ? 40 : 0); }
      tg.putImageData(im, 0, 0); g.drawImage(t, lx, ly);
    } else if (img) g.drawImage(img, lx, ly, L, L);
    const sh = g.createLinearGradient(0, 0, 0, 512); sh.addColorStop(0, 'rgba(0,0,0,.35)'); sh.addColorStop(.4, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, 0, 1024, 512); // soot on top
    const r = .5, b = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), phys({map: ctex(c), roughness: .45, clearcoat: .3}));
    b.scale.setScalar(r); b.position.set(x, r, z); b.castShadow = b.receiveShadow = true; scene.add(b);
    const eyes = [];
    for (const sd of [-1, 1]) { const d = V(sd * .27, .56, .78).normalize();
      const e = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), phys({color: id === 'ripple' ? '#ffffff' : '#eef0ec', roughness: .25, clearcoat: 1})); e.scale.setScalar(.2); e.position.copy(d).multiplyScalar(.93); b.add(e);
      const pu = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), phys({color: '#07090a', roughness: .15, clearcoat: 1})); pu.scale.setScalar(.085); b.add(pu);
      const lid = new THREE.Mesh(new THREE.SphereGeometry(1.02, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), phys({color: col, roughness: .4})); lid.scale.setScalar(.225); lid.position.copy(e.position); lid.lookAt(e.position.clone().add(V(0, 1, 0))); lid.rotation.x -= .35 + sd * .12; b.add(lid); // worried, a little uneven
      eyes.push({e, pu, d}); }
    const point = pointingGlove(dot.gloves[1], true), wave = pointingGlove(dot.gloves[0], false);
    coinBalls.push({b, x, z, r, eyes, point, wave, ph: coinBalls.length * 1.3});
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
      vec2 w = vec2(fbm(vec2(p.x * 2. + sd, y * 3. - time * 2.6)), fbm(vec2(p.x * 2. + sd + 7.3, y * 3. - time * 2.6)));
      float nz = fbm(vec2(p.x * 3.2 + w.x * 1.6, y * 4.2 - time * 3.6 + w.y * 1.2));
      float tongues = fbm(vec2(p.x * 7. + sd * 2., y * 2.5 - time * 4.5));
      float shape = (1. - y) * 1.2 - abs(p.x + .35 * (w.x - .5) * y) * (1.25 + y * 1.8);
      float f = shape + (nz - .5) * 1.25 * (.3 + y) + (tongues - .5) * .5 * y + .08;
      float m = smoothstep(0., .3, f) * smoothstep(0., .04, y);
      float heat = smoothstep(.05, 1.05, f) * (1. - .35 * y);
      vec3 col = vec3(.42, .04, .005);
      col = mix(col, vec3(1.35, .3, .03), smoothstep(.08, .4, heat));
      col = mix(col, vec3(2.4, 1.05, .22), smoothstep(.38, .72, heat));
      col = mix(col, vec3(3.1, 2.3, 1.2), smoothstep(.72, 1., heat));
      gl_FragColor = vec4(col * m * amt, 1.); }`,
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide});
const flames = [];
function flame(x, y, z, w, h, t0 = 0, grow = 1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), flameMat(rnd() * 20)); m.userData.noAO = true; m.frustumCulled = false; scene.add(m); flames.push({m, x, y, z, w, h, t0, grow, ph: rnd() * 9}); }
seed = 41;
// fires in the room (grow over time), around the walls, on the side desks, along the ceiling, on the coins
for (let i = 0; i < 14; i++) flame(-3.6 + rnd() * 7.2, 0, -9.6 + rnd() * .6, .9 + rnd() * .8, 1.2 + rnd() * 1.4, 0, 1.5);
for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -1.4 - i * 1.5 - rnd() * .6; if (s > 0 && z > -7.2 && z < -4.0) continue; flame(s * (3.55 + rnd() * .3), 0, z, .8 + rnd() * .6, 1 + rnd() * 1.3, 0, 1.4); }
for (let i = 0; i < 16; i++) { const x = (rnd() - .5) * 7, z = -1.2 - rnd() * 8.4; if (x > -.4 && z > -6.8 && z < -.3) continue; if (COINS.some(([, , cx, cz]) => Math.hypot(cx - x, cz - z) < 1.0)) continue; flame(x, 0, z, .5 + rnd() * .5, .6 + rnd() * .8, 0, 1.6); }
for (const [x, z] of [[-2.6, -7.5], [2.6, -7.8], [-2.8, -2.6]]) for (let i = 0; i < 3; i++) flame(x + (rnd() - .5) * 1.4, .76, z + (rnd() - .5) * .5, .5 + rnd() * .4, .7 + rnd() * .6, 0, 1.3);
for (let i = 0; i < 10; i++) flame(-3.5 + rnd() * 7, RH - .45, -2 - rnd() * 7.5, 1 + rnd() * .8, .55 + rnd() * .3, 4.5, 1.6);
const coinFlames = [];
for (let i = 0; i < 18; i++) { const x = (rnd() - .5) * 7, z = -1.0 - rnd() * 8.6; if (Math.hypot(x - 1.3, z + 4.0) < 1.5) continue; if (Math.hypot(x, z + 1.95) < 1.3 || Math.hypot(x - 2.5, z + .8) < 1.3 || x > 2.4) continue; flame(x, 0, z, .6 + rnd() * .6, .9 + rnd() * 1.1, 12.9 + rnd() * 6.5, 1.3); } // new fires catch during the solo
const embers = (() => { const n = 420, pos = new Float32Array(n * 3), base = []; for (let i = 0; i < n; i++) { const f = flames[Math.floor(rnd() * flames.length)]; base.push([f.x + (rnd() - .5) * f.w * .6, f.y + .1, f.z + (rnd() - .5) * .3, rnd() * 3, .6 + rnd() * 1.4, rnd() * 6]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const c = canvas(32, 32), x = c.getContext('2d'), r = x.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 32, 32);
  const pts = new THREE.Points(g, new THREE.PointsMaterial({color: new THREE.Color(3.2, 1.4, .35), size: .03, map: ctex(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}));
  pts.frustumCulled = false; scene.add(pts); return {pts, base}; })();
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
const roomKey = new THREE.SpotLight(C('#ffb070'), 60, 14, .8, .9, 2); roomKey.position.set(-1.2, RH - .2, -1.6); roomKey.target.position.set(.8, .6, -4.6); roomKey.castShadow = true; roomKey.shadow.mapSize.set(2048, 2048); roomKey.shadow.bias = -.0004; roomKey.shadow.normalBias = .02; scene.add(roomKey, roomKey.target);
const face = new THREE.SpotLight(C('#ffd2a0'), 10, 6, .5, 1, 2); scene.add(face, face.target);

// ---------- the dot ----------
const DOT_R = .5;
const dot = createDot(THREE, {style: 'board'}); dot.root.scale.setScalar(DOT_R); scene.add(dot.root);
dot.feet.forEach((f) => { f.visible = false; });

// ---------- story: dot pose, gloves, extinguisher, camera ----------
const EXT_WALL = V(RW - .2, .7, EXT_Z);
const CUTS = [T.door, T.walk, T.point, T.notice, T.grab, T.nod, T.aim, T.solo, T.s2, T.s3];
const DS = V(1.3, 0, -4.0); // where the solo happens (mid-room, so the panic is all around him)
const FIRE_T = V(1.6, .9, -9.5); // the coins point here: the wall of fire
const AIM_T = V(.55, 1.0, -7.0); // he aims down the room at the burning XRP and the wall of fire behind it
const AP = V(1.15, 0, -2.6); // where he stands to aim
function story(t) {
  const s = {aim: false, pos: V(), yaw: 0, sq: 1, nod: 0, roll: 0, eye: [.6, 0, 0, .2], brow: [-.5, 0], gloves: [null, null], ext: {pos: EXT_WALL.clone(), rot: new THREE.Euler(0, -Math.PI / 2, 0)}, held: false, solo: false, cam: null, fireK: 0, look: null};
  s.fireK = .7 + .3 * sm(seg(t, T.door, T.walk)) + .55 * sm(seg(t, T.solo - .02, T.solo + .12)) + 1.25 * sm(seg(t, T.solo + .3, T.end - .8)); // flares on the hit, then burns harder and harder through the solo
  const glideTo = (a, b, k) => { const hop = Math.abs(Math.sin(t * Math.PI * 2.2)); s.pos.copy(a).lerp(b, k); s.pos.y = .05 * hop; s.sq = 1 - .05 * (1 - hop); s.roll = .05 * Math.sin(t * Math.PI * 2.2); };
  if (t < T.door) { // gliding down the corridor toward the room with little hops, deadpan; the camera backs away ahead of it
    glideTo(V(0, 0, 9.5), V(0, 0, 1.8), seg(t, 0, T.door)); s.yaw = Math.PI; s.eye = [.55, .2 * Math.sin(t), -.1, .25];
    s.cam = {pos: V(.3, .8, s.pos.z - 3.1), look: V(0, .62, s.pos.z), fov: 34, focus: V(0, .5, s.pos.z - .45), ap: .03};
  } else if (t < T.walk) { // the doorway: the room is on fire, every coin is burning
    glideTo(V(0, 0, 1.8), V(-.1, 0, .9), ease(seg(t, T.door, T.door + .5))); s.yaw = Math.PI + .1;
    const k = sm(seg(t, T.door + .2, T.door + .5)); s.eye = [lerp(.55, .85, k), 0, .1, 0]; s.brow = [lerp(-.5, .5, k), 0];
    s.cam = {pos: V(.6, 1.15, 2.7), look: V(-.6, .7, -5), fov: 40, focus: V(-1.3, .6, -3.5), ap: .03};
  } else if (t < T.point) { // gliding in past the burning coins
    glideTo(V(-.1, 0, .9), V(.7, 0, -3.3), ease(seg(t, T.walk, T.point))); s.yaw = Math.PI - .25; s.eye = [.6, -.4, 0, .2]; s.brow = [-.3, 0];
    s.cam = {pos: s.pos.clone().add(V(-.8, .95, 2.1)), look: s.pos.clone().add(V(-.3, .45, -2.5)), fov: 44, focus: s.pos.clone().add(V(0, .5, 0)), ap: .03}; // following past the burning coins
  } else if (t < T.notice) { // all the coins point at the extinguisher; the dot looks at them, then at the wall
    s.pos.set(.85, 0, -3.6); const k = ease(seg(t, T.point + .7, T.point + 1.1)); s.yaw = lerp(-1.86, 2.17, k); // from the coins on its left, round past the camera, to the extinguisher
    s.eye = [lerp(.6, .85, k), lerp(-.6, .5, k), 0, lerp(.2, 0, k)]; s.brow = [lerp(-.2, .6, k), 0];
    s.cam = {pos: V(3.45, 1.05, -5.0), look: V(-1.0, .55, -4.0), fov: 52, focus: V(.85, .6, -3.6), ap: .015}; // reverse shot from the extinguisher: every coin points at us
  } else if (t < T.grab) { // glides to the wall, over the shoulder: HOPIUM + COPIUM
    glideTo(V(.85, 0, -3.6), V(2.85, 0, -5.4), ease(seg(t, T.notice, T.notice + 1.0))); s.yaw = Math.PI / 2 + .15; s.eye = [.8, 0, .05, 0]; s.brow = [.4, 0];
    s.cam = {pos: V(.55, 1.25, -2.9), look: EXT_WALL.clone().add(V(0, .4, 0)), fov: 36, focus: EXT_WALL.clone().add(V(0, .4, 0)), ap: .012};
  } else if (t < T.nod) { // takes it off the wall, reads the front, turns it around: "how to use" is taped over
    s.pos.set(2.85, 0, -5.4); s.yaw = Math.PI / 2; s.held = true;
    const lift = ease(seg(t, T.grab, T.grab + .4)), spin = ease(seg(t, T.turn, T.turn + .6));
    const held = s.pos.clone().add(V(.62, .32, .02));
    s.ext = {pos: EXT_WALL.clone().lerp(held, lift), rot: new THREE.Euler(0, -Math.PI / 2 + Math.PI * spin, 0)};
    s.gloves = [{pos: V(1.05, .95, -.42), rot: new THREE.Euler(0, Math.PI / 2, .3), curl: .7}, {pos: V(1.05, .95, .46), rot: new THREE.Euler(0, Math.PI / 2, -.3), curl: .7}];
    s.gloves.forEach((g) => { g.pos.x = lerp(1.6, 1.05, lift); });
    s.eye = [lerp(.8, .4, spin), 0, -.1, lerp(0, .7, spin)]; s.brow = [lerp(.4, -.9, spin), .4 * spin];
    s.cam = {pos: s.pos.clone().add(V(-.8, 1.95, .55)), look: held.clone().add(V(0, .4, 0)), fov: 30, focus: held.clone().add(V(-.17, .45, 0)), ap: .008}; // high over the shoulder
  } else if (t < T.aim) { // looks back at the coins: they nod hard, thumbs up, point at the fire: yes, use it!
    s.pos.set(2.85, 0, -5.4); const k = ease(seg(t, T.nod, T.nod + .35)); s.yaw = lerp(Math.PI / 2, -Math.PI / 2 - .25, k); s.held = true;
    s.ext = {pos: s.pos.clone().add(V(lerp(.62, -.1, k), .3, lerp(.02, -.55, k))), rot: new THREE.Euler(0, Math.PI / 2 + Math.PI * k, 0)};
    s.gloves = [{pos: V(lerp(1.05, -.55, k), .95, lerp(-.42, -1.05, k)), rot: new THREE.Euler(0, 0, .3), curl: .7}, {pos: V(lerp(1.05, .35, k), .95, lerp(.46, -1.15, k)), rot: new THREE.Euler(0, 0, -.3), curl: .7}];
    s.eye = [.85, -.2, .1, 0]; s.brow = [.8, -.3];
    s.cam = {pos: V(.15, .85, -2.88), look: V(-1.75, .62, -4.65), fov: 56, focus: V(-1.75, .6, -4.65), ap: .02}; // his point of view: the coins nod, thumbs up, point at the fire
  } else if (t < T.solo) { // he aims it at the fire, determined; the camera pushes in; the music builds
    const k = ease(seg(t, T.aim, T.solo)), tr = .012 * Math.sin(t * 37);
    s.pos.copy(AP); s.yaw = Math.PI + .08; s.held = true; s.aim = true; s.sq = 1 - .03 * k;
    s.ext = {pos: AP.clone().add(V(-.45, .05, .12)), rot: new THREE.Euler(0, Math.PI, .1)};
    s.gloves = [{pos: V(-.85, 1.15, .2), rot: new THREE.Euler(0, Math.PI, -.2), curl: .8}, {pos: V(-.35 + tr, 2.15, -.45), rot: new THREE.Euler(-1.45, 0, 0), curl: .85}]; // horn up on the shoulder, sighting down it
    s.eye = [.5, 0, -.05, .65]; s.brow = [-1.0, -.35];
    s.cam = {pos: AP.clone().add(V(lerp(.55, .45, k), lerp(1.3, 1.22, k), lerp(2.75, 2.25, k))), look: V(.8, .72, -6.2), fov: lerp(42, 37, k), focus: AIM_T, ap: .016}; // behind him, down the room: horn up, burning XRP + fire ahead; slow push-in
  } else { // the solo: extinguisher across the body like a sax, nozzle in the mouth, leaning back, eye shut, fire roaring
    const b = (t - T.solo) * 1.6; s.pos.copy(DS); s.yaw = -.25 + .08 * Math.sin(b); s.held = true; s.solo = true; const punch = Math.exp(-(t - T.solo) * 7);
    s.roll = -.12 + .09 * Math.sin(b * 2); s.nod = -.32 - .1 * Math.sin(b * 2 + .5); s.sq = 1 - .04 * Math.abs(Math.sin(b * 2));
    s.eye = [.0, 0, 0, 0]; s.brow = [1.0 + .3 * Math.sin(b * 2), .15];
    s.ext = {pos: DS.clone().add(V(.36, .02, .62)), rot: new THREE.Euler(.38, -.7, .42 + .05 * Math.sin(b * 2))};
    s.gloves = [{pos: V(.3, .85, 1.6), rot: new THREE.Euler(-.4, -.3, -1.0), curl: .75 + .2 * Math.sin(b * 6)}, {pos: V(.62, .3, 1.75), rot: new THREE.Euler(-.3, -.3, -1.3), curl: .6 + .3 * Math.sin(b * 6 + 1)}];
    if (t < T.s2) { // 1: the punch-in on the hit
      const k = seg(t, T.solo, T.s2);
      s.cam = {pos: DS.clone().add(V(lerp(-1.3, -1.15, k), lerp(.5, .55, k), lerp(2.05, 1.85, k))), look: DS.clone().add(V(-.18, .66, .2)), fov: lerp(44, 40, k) - 7 * punch, focus: DS.clone().add(V(.05, .55, .45)), ap: .018};
    } else if (t < T.s3) { // 2: wide and low: he plays on while the coins run around in panic and the room burns
      const k = ease(seg(t, T.s2, T.s3));
      s.cam = {pos: DS.clone().add(V(lerp(-1.25, -1.05, k), lerp(.62, .68, k), lerp(3.25, 2.85, k))), look: V(.75, .9, -5.6), fov: 54, focus: DS.clone().add(V(0, .55, .4)), ap: .012};
    } else { // 3: low hero angle, slow orbit, eye shut, lost in it
      const k = ease(seg(t, T.s3, T.end)), a = lerp(-1.0, -.55, k);
      s.cam = {pos: DS.clone().add(V(Math.sin(a) * 2.35, .36, Math.cos(a) * 2.35 + .2)), look: DS.clone().add(V(.18, .72, .2)), fov: 42, focus: DS.clone().add(V(0, .55, .45)), ap: .016};
    }
    s.roll *= 1.3; s.nod -= .06 * Math.max(0, Math.sin(b * 4)); // more into it as the solo goes on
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
  nozzleM.visible = pucker.visible = false; horn.visible = true; horn.scale.setScalar(1);
  if (s.solo) { // the horn's wide end is held over the mouth area like a mouthpiece: it covers it, nothing goes in
    const nL = V(0, -.5, .87).normalize(), mouth = nL.clone().multiplyScalar(1.0).applyMatrix4(dot.body.matrixWorld), n = nL.clone().transformDirection(dot.body.matrixWorld);
    const HS = 1.35, back = mouth.clone().addScaledVector(n, .3 * HS); // narrow end of the horn, where the hose attaches
    horn.scale.setScalar(HS); horn.position.copy(mouth.clone().addScaledVector(n, .15 * HS - .005)); horn.quaternion.setFromUnitVectors(V(0, 1, 0), n.clone().negate());
    const out2 = back.clone().addScaledVector(n, .18).add(V(0, -.12, 0)), mid = top.clone().lerp(out2, .5).addScaledVector(n, .2).add(V(0, .05, 0));
    hose.geometry.dispose(); hose.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([top, top.clone().add(V(0, .1, 0)), mid, out2, back]), 48, .022, 10);
  } else if (s.aim) {
    const hand = dot.gloves[1].getWorldPosition(V()); ndir = AIM_T.clone().sub(hand).normalize(); nozzle = hand.clone().addScaledVector(ndir, .05);
    const mid = top.clone().lerp(nozzle, .5).add(V(0, -.25, 0));
    hose.geometry.dispose(); hose.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([top, top.clone().add(V(0, .08, 0)), mid, nozzle.clone().addScaledVector(ndir, -.12)]), 40, .022, 10);
    horn.position.copy(nozzle.clone().addScaledVector(ndir, .2)); horn.quaternion.setFromUnitVectors(V(0, 1, 0), ndir.clone().negate()); horn.scale.setScalar(1.5);
  } else {
    nozzle = V(.26, ext.userData.Hc * .5, -.04).applyMatrix4(ext.matrixWorld); ndir = V(0, -1, 0).applyQuaternion(ext.quaternion);
    const mid = top.clone().lerp(nozzle, .5).add(V(0, -.15, 0)).add(V(.2, 0, 0).applyQuaternion(ext.quaternion));
    hose.geometry.dispose(); hose.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([top, top.clone().add(V(0, .08, 0)), mid, nozzle.clone().addScaledVector(ndir, -.05)]), 40, .022, 10);
    horn.position.copy(nozzle.clone().addScaledVector(ndir, .12)); horn.quaternion.setFromUnitVectors(V(0, 1, 0), ndir.clone().negate());
  }
  // fire
  flames.forEach((f, i) => { const g = cl(s.fireK * f.grow * (f.t0 ? sm(seg(t, f.t0, f.t0 + 2)) : 1), 0, 3.2), fl = 1 + .12 * Math.sin(t * 9 + f.ph) + .08 * Math.sin(t * 17 + f.ph * 2);
    f.m.visible = g > .02; if (!f.coin) f.m.position.set(f.x, f.y, f.z); f.m.scale.set(f.w * (.7 + .3 * g), f.h * g * fl, 1); f.m.material.uniforms.time.value = t + f.ph; f.m.material.uniforms.amt.value = .5;
    f.m.quaternion.copy(camera.quaternion); });
  fireLights.forEach((L) => { L.l.intensity = 5 * s.fireK * (1 + .3 * Math.sin(t * 11 + L.ph) + .2 * Math.sin(t * 23 + L.ph * 3)); });
  smokeMat.uniforms.time.value = t; smokeMat.uniforms.amt.value = .35 + .4 * s.fireK;
  { const pa = embers.pts.geometry.attributes.position.array; embers.base.forEach(([x, y, z, ph, sp, sw], i) => { const life = 2.2, a = ((t * sp * .45 + ph) % life) / life;
      pa[i * 3] = x + .25 * Math.sin(t * 1.7 + sw) * a; pa[i * 3 + 1] = y + a * 2.4 * Math.min(s.fireK, 2.2); pa[i * 3 + 2] = z + .2 * Math.cos(t * 1.3 + sw) * a; }); embers.pts.geometry.attributes.position.needsUpdate = true; }
  // coins: face the dot, pupils on it, one glove points at the extinguisher (from the moment they see the dot), the other waves
  const dotC = s.pos.clone().add(V(0, .5, 0)), extC = EXT_WALL.clone().add(V(0, .45, 0));
  coinBalls.forEach((c, i) => {
    const panic = Math.sin(t * 7 + c.ph);
    const ask = sm(seg(t, T.nod + .2 + i * .05, T.nod + .4 + i * .05)) * (1 - sm(seg(t, T.aim - .15, T.aim))), nodA = ask * .38 * Math.max(0, Math.sin((t - T.nod) * 11 + c.ph));
    c.b.rotation.order = 'YXZ'; c.b.position.set(c.x, c.r * (1 + .03 * Math.abs(panic)), c.z); c.b.rotation.set(nodA, Math.atan2(dotC.x - c.x, dotC.z - c.z) + .25 * Math.sin(t * 1.3 + c.ph) * (1 - ask), .06 * panic * (1 - ask));
    const run = sm(seg(t, T.solo + .25 + i * .12, T.solo + 1.1 + i * .12));
    if (run > 0) { // panic: laps around the room, hopping, leaning into the run
      const ts = t - T.solo, w = (1.25 + .22 * i) * (i % 2 ? 1 : -1), ph = i * 1.3, rx = 1.6 + .3 * (i % 2), rz = 1.8 + .35 * (i % 3);
      const px = -1.3 + rx * Math.cos(w * ts + ph), pz = -6.0 + rz * Math.sin(w * ts + ph), vx = -rx * w * Math.sin(w * ts + ph), vz = rz * w * Math.cos(w * ts + ph);
      const hop = .22 * Math.abs(Math.sin(t * 9.5 + c.ph));
      c.b.position.set(lerp(c.x, px, run), c.r + hop * run, lerp(c.z, pz, run));
      c.b.rotation.set(.28 * run, lerp(c.b.rotation.y, Math.atan2(vx, vz), run), .12 * Math.sin(t * 9.5 + c.ph) * run);
    }
    c.b.updateMatrixWorld(true);
    flames.forEach((f) => { if (f.coin === c) { f.m.position.set(c.b.position.x + f.dx, c.b.position.y + c.r * .55, c.b.position.z + f.dz); } });
    const tgt = c.b.worldToLocal(dotC.clone());
    c.eyes.forEach((ey) => { let dir = tgt.clone().sub(ey.e.position).normalize(); const ang = dir.angleTo(ey.d); if (ang > .75) dir = ey.d.clone().lerp(dir, .75 / ang).normalize(); ey.pu.position.copy(ey.e.position).addScaledVector(dir, .135); });
    const ctr = c.b.position.clone(), up = sm(seg(t, T.door + .1 + i * .12, T.door + .5 + i * .12));
    const after = sm(seg(t, T.solo + .1, T.solo + .4)), tgtP = extC.clone().lerp(FIRE_T, ask).lerp(dotC, after);
    const toExt = tgtP.clone().sub(ctr).normalize(), side = V().crossVectors(V(0, 1, 0), toExt).normalize();
    const pp = ctr.clone().addScaledVector(toExt, c.r * 1.25).add(V(0, c.r * .35, 0)).addScaledVector(side, -.08);
    c.point.position.copy(pp); c.point.quaternion.setFromUnitVectors(V(0, 1, 0), toExt.clone().add(V(0, .12 * Math.sin(t * 9 + c.ph), 0)).normalize()); c.point.scale.setScalar(.3 * up); c.point.visible = up > .02;
    const wp = ctr.clone().addScaledVector(toExt, -c.r * .6).add(V(0, c.r * 1.55, 0)).addScaledVector(side, .25);
    c.wave.position.copy(wp); c.wave.rotation.set(0, Math.atan2(dotC.x - c.x, dotC.z - c.z), .55 * Math.sin(t * 9 + c.ph) * (1 - ask)); c.wave.scale.setScalar(.28 * up); c.wave.visible = up > .02;
    if (run > 0) { // both gloves flail over the head while running
      const fwd = V(Math.sin(c.b.rotation.y), 0, Math.cos(c.b.rotation.y)), sd = V().crossVectors(V(0, 1, 0), fwd).normalize();
      c.point.position.copy(ctr).addScaledVector(sd, .42).add(V(0, c.r * 1.35 + .12 * Math.sin(t * 15 + c.ph), 0)); c.point.rotation.set(0, c.b.rotation.y, -.6 + .9 * Math.sin(t * 15 + c.ph)); c.point.scale.setScalar(.3);
      c.wave.position.copy(ctr).addScaledVector(sd, -.42).add(V(0, c.r * 1.35 + .12 * Math.sin(t * 15 + c.ph + 2), 0)); c.wave.rotation.set(0, c.b.rotation.y, .6 + .9 * Math.sin(t * 15 + c.ph + 2)); c.wave.scale.setScalar(.28);
    }
    { const pv = c.wave.userData.piv; pv.slice(0, 3).forEach((p) => { p.rotation.x = -1.5 * ask; p.children.filter((k) => k.isGroup).forEach((k) => { k.rotation.x = -1.4 * ask; }); }); pv[3].rotation.x = 0; pv[3].rotation.z = .9 - .9 * ask; } // thumbs up while they ask
  });
  // lights follow the action
  const inCorr = t < T.door;
  corridorKey.intensity = inCorr ? 14 : 0; corridorKey.position.set(.5, CH - .1, s.pos.z + 2.4); corridorKey.target.position.copy(s.pos); corridorKey.target.updateMatrixWorld();
  face.position.copy(s.cam.pos).add(V(.4, .6, 0)); face.target.position.copy(s.pos).add(V(0, .5, 0)); face.target.updateMatrixWorld(); face.intensity = t > T.door ? 8 : 4;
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
const grade = new ShaderPass({uniforms: {tDiffuse: {value: null}, tGhost: {value: ghostRT.texture}, ghost: {value: 0}, ghostC: {value: new THREE.Vector2(.3, .32)}, seed: {value: 0}, aspect: {value: ASPECT}},
  vertexShader: VS,
  fragmentShader: `uniform sampler2D tDiffuse, tGhost; uniform float ghost, seed, aspect; uniform vec2 ghostC; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
      if (ghost > 0.) { vec3 g = texture2D(tGhost, vUv).rgb; bool ok = g.r >= 0. && g.g >= 0. && g.b >= 0. && g.r < 6e4 && g.g < 6e4 && g.b < 6e4; g = ok ? g : vec3(0.); g = g / (1. + g); g = pow(g, vec3(1. / 2.2));
        vec2 q = (vUv - ghostC) * vec2(aspect, 1.); float m = smoothstep(.5, .1, length(q));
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
    let ts = t + ((i + .5) / spp - .5) * SHUTTER / FPS;
    for (const c of CUTS) { if (t < c && ts >= c) ts = c - 1e-4; else if (t >= c && ts < c) ts = c; } // motion blur never crosses a hard cut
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
  const GH = [[13.6, 14.7, .3, .32], [15.9, 16.9, .66, .66], [17.6, 18.7, .36, .62], [19.4, 21.3, .62, .34]]; // [in, out, centre x, centre y]
  let ga = 0; for (const [a, b, cx, cy] of GH) { const w = Math.sin(Math.PI * seg(t, a, b)); if (w > ga) { ga = w; grade.uniforms.ghostC.value.set(cx, cy); } }
  ga *= .9; grade.uniforms.ghost.value = ga;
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
coinBalls.forEach((c) => { for (let i = 0; i < 3; i++) { const dx = (rnd() - .5) * .3, dz = (rnd() - .5) * .2; flame(c.x + dx, c.r * 1.6, c.z + dz, .55, .9, 0, 1.2); Object.assign(flames[flames.length - 1], {coin: c, dx, dz}); } });
LOGO = await loadImg('/hotcoin-tradfi/public/brand/logo-official-white.png');
await document.fonts.ready;
renderFrame(0, 1);
window.setT = (t) => { renderFrame(t); return true; };
window.DBG = {renderer, ghostRT, grade, renderFrame, camera, post, THREE, applyStory, story, dot, horn, DS, AIM_T};
window.READY = {spp: SPP, w: W, h: H, dur: DUR, beats: T};
