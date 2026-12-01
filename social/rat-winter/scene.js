// Hotcoin winter dot dance: our green dot in a Santa hat and plain white/ink/lime sneakers, doing the rat shuffle from the
// user's reference reel on a snowy hilltop over a blue-hour city with New Year fireworks. Rendered on the GPU; deterministic: window.setT(t) renders t.
// Everything is procedural (no outside models, photos or textures). Hotcoin mark from the official file only:
//   rooftop billboard: hotcoin-tradfi/public/brand/logo-official-white.png
// Moves follow a dancing-rat reel the user supplied; the character, outfit and scene are our own (no copied character,
// no branded sneakers). Look: each frame averages SPP jittered sub-frames (AA, depth of field, soft key-light shadows,
// motion blur) with GTAO, then bloom, neutral tone mapping and a light grade, like social/dot-town.
// URL params: w, h, spp (default 32), fps (default 30)
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {createDot} from '/social/dot-club/dot.js';

const P = new URLSearchParams(location.search);
const W = +P.get('w') || 1080, H = +P.get('h') || 1350, ASPECT = W / H;
const SPP = +P.get('spp') || 32, FPS = +P.get('fps') || 30, SHUTTER = 0.5;

// ---------- helpers ----------
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (v) => { v = cl(v); return v * v * (3 - 2 * v); };
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const C = (c) => new THREE.Color(c);
function halton(i, b) { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function ctex(c, srgb = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
const noise2 = (x, y) => Math.sin(x * 1.7 + Math.sin(y * 1.3)) * Math.cos(y * 1.9 + Math.sin(x * .7)) * .5 + Math.sin(x * 3.1 + y * 2.3) * .25;

// ---------- palette ----------
const LIME = '#B8F26A', INK = '#0B0E11';
const FUR = '#f4f1ea', SKIN = '#efa3a6', NOSE = '#e07f8c', HAT = '#c8202c';
const KEY_DIR = V(.55, .62, .56).normalize(); // warm street-lamp key from front right
const MOON_DIR = V(-.5, .55, -.67).normalize(); // cool moon rim from back left

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, ASPECT, 0.05, 2000);
scene.add(camera);
const FOG = C('#1f3644');
scene.fog = new THREE.FogExp2(FOG, 0.024);

// sky: blue-hour gradient with a warm city glow on the horizon
const SKY_VS = 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const SKY_FS = `varying vec3 vD; void main(){ float y = vD.y;
  vec3 zen = vec3(.004, .010, .016), mid = vec3(.020, .045, .060), hor = vec3(.075, .115, .135), glow = vec3(.22, .2, .16);
  vec3 c = mix(hor, mid, smoothstep(0., .22, y)); c = mix(c, zen, smoothstep(.2, .75, y));
  c += glow * exp(-max(y, 0.) * 14.) * .35; gl_FragColor = vec4(c, 1.); }`;
const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), new THREE.ShaderMaterial({vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false, fog: false}));
scene.add(sky);
{ const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene();
  es.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), sky.material));
  // snow bounce below and a warm lamp patch on the key side
  es.add(new THREE.Mesh(new THREE.SphereGeometry(90, 32, 16, 0, Math.PI * 2, Math.PI * .55, Math.PI * .45), new THREE.MeshBasicMaterial({color: C('#7d8aa8'), side: THREE.BackSide})));
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(14, 16, 8), new THREE.MeshBasicMaterial({color: C('#ffcf96').multiplyScalar(4)})); lamp.position.copy(KEY_DIR).multiplyScalar(80); es.add(lamp);
  scene.environment = pm.fromScene(es, 0.03).texture; scene.environmentIntensity = 0.32; }

const key = new THREE.DirectionalLight(C('#c4d6ff'), 1.5);
key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0002; key.shadow.normalBias = 0.012;
scene.add(key, key.target);
const moon = new THREE.DirectionalLight(C('#7fd8ff'), 3.4); moon.position.copy(MOON_DIR).multiplyScalar(50); scene.add(moon);
scene.add(new THREE.HemisphereLight(C('#2d4e60'), C('#9fb3c2'), .35));
const eyeLight = new THREE.PointLight(C('#eaf4ff'), .7, 9, 2); camera.add(eyeLight); eyeLight.position.set(.4, .5, 0);

// ---------- fur (shell texturing): a solid base plus N offset shells that keep fewer strands toward the tips ----------
const furTex = (() => { const s = 512, c = canvas(s, s), g = c.getContext('2d'), im = g.createImageData(s, s); seed = 5;
  for (let i = 0; i < s * s; i++) { const v = Math.floor(Math.pow(rnd(), .8) * 255); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; })();
function fur(geo, col, {len = .02, n = 16, rep = [200, 100], rough = .82, droop = .35} = {}) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({color: C(col).multiplyScalar(.72), roughness: rough, sheen: 1, sheenColor: C(col), sheenRoughness: .45}));
  base.castShadow = base.receiveShadow = true; g.add(base);
  for (let i = 1; i <= n; i++) {
    const f = i / n, m = new THREE.MeshStandardMaterial({color: C(col), roughness: rough});
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, {uF: {value: f}, uLen: {value: len}, uDroop: {value: droop}, tFur: {value: furTex}, uRep: {value: new THREE.Vector2(...rep)}});
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uF, uLen, uDroop; varying vec2 vFurUv;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(objectNormal) * uLen * uF; transformed.y -= uLen * uDroop * uF * uF; vFurUv = uv;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uF; uniform sampler2D tFur; uniform vec2 uRep; varying vec2 vFurUv;')
        .replace('#include <color_fragment>', '#include <color_fragment>\nif (texture2D(tFur, vFurUv * uRep).r < uF * .97 + .03) discard; diffuseColor.rgb *= mix(.62, 1.04, uF);');
    };
    m.customProgramCacheKey = () => 'furshell';
    const s = new THREE.Mesh(geo, m); s.receiveShadow = true; g.add(s);
  }
  return g;
}
function taperTube(path, segs, r0, taper, radial = 20) { // TubeGeometry whose ring i is scaled by taper(i / segs)
  const geo = new THREE.TubeGeometry(path, segs, r0, radial, false), pos = geo.attributes.position, p = V(), v = V();
  for (let i = 0; i <= segs; i++) { path.getPointAt(i / segs, p); const k = taper(i / segs);
    for (let j = 0; j <= radial; j++) { const idx = i * (radial + 1) + j; v.fromBufferAttribute(pos, idx).sub(p).multiplyScalar(k).add(p); pos.setXYZ(idx, v.x, v.y, v.z); } }
  geo.computeVertexNormals(); return geo;
}

// ---------- materials ----------
const MAT = {
  skin: new THREE.MeshPhysicalMaterial({color: C(SKIN), roughness: .55, sheen: .6, sheenColor: C('#ffd0d4'), clearcoat: .15}),
  nose: new THREE.MeshPhysicalMaterial({color: C(NOSE), roughness: .3, clearcoat: .6, clearcoatRoughness: .25}),
  eye: new THREE.MeshPhysicalMaterial({color: C('#050407'), roughness: .08, clearcoat: 1, clearcoatRoughness: .03}),
  tooth: new THREE.MeshPhysicalMaterial({color: C('#fbf3dc'), roughness: .25, clearcoat: .5}),
  whisker: new THREE.MeshStandardMaterial({color: C('#ffffff'), roughness: .4}),
  hat: new THREE.MeshPhysicalMaterial({color: C(HAT), roughness: .75, sheen: 1, sheenColor: C('#ff6b6b'), sheenRoughness: .35}),
  soleW: new THREE.MeshPhysicalMaterial({color: C('#f6f4ef'), roughness: .5, clearcoat: .2}),
  lime: new THREE.MeshPhysicalMaterial({color: C(LIME), roughness: .45, clearcoat: .3}),
  ink: new THREE.MeshPhysicalMaterial({color: C('#15191d'), roughness: .38, clearcoat: .5, clearcoatRoughness: .2}),
  lace: new THREE.MeshStandardMaterial({color: C('#fbfbf8'), roughness: .7}),
};
// knit scarf: vertical ribs in a bump map, lime with ink end stripes
const knit = (() => { const c = canvas(256, 256), g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) for (let y = 0; y < 256; y += 12) { const gr = g.createRadialGradient(x + 8, y + 6, 1, x + 8, y + 6, 9); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#3a3a3a'); g.fillStyle = gr; g.beginPath(); g.ellipse(x + 8, y + 6, 6.5, 7.5, 0, 0, Math.PI * 2); g.fill(); }
  const t = ctex(c, false); return t; })();
const scarfMat = new THREE.MeshPhysicalMaterial({color: C(LIME), roughness: .9, bumpMap: knit, bumpScale: 2.2, sheen: .8, sheenColor: C('#e8ffc4')});
const scarfEnd = (() => { const c = canvas(64, 256), g = c.getContext('2d'); g.fillStyle = LIME; g.fillRect(0, 0, 64, 256);
  g.fillStyle = INK; g.fillRect(0, 168, 64, 18); g.fillRect(0, 200, 64, 18); return ctex(c); })();
const scarfEndMat = new THREE.MeshPhysicalMaterial({map: scarfEnd, roughness: .9, bumpMap: knit, bumpScale: 2.2, sheen: .8, sheenColor: C('#e8ffc4')});
scarfEndMat.map.wrapS = scarfEndMat.map.wrapT = THREE.ClampToEdgeWrapping;

// ================= the hero: the Hotcoin dot (board style, from social/dot-club/dot.js) with floating sneakers =================
// No legs, no arms: the sneakers float under the body and do the reference shuffle on their own. The eye carries the acting:
// cool half-lidded "alpha" first, then the squinting "he's enjoying it" grin.
const DOT_R = .42, lerp = (a, b, k) => a + (b - a) * k;
const D = createDot(THREE, {style: 'board'});
D.feet.forEach((f) => { f.visible = false; }); // gloves stay: white cartoon gloves floating free of the body, as in Dot Club
const hero = D.root; scene.add(hero); hero.scale.setScalar(DOT_R);
const BODY_Y = 1.8; // body centre in unit space: floats above the sneakers
D.body.position.y = BODY_Y;
// ---------- sneakers: realistic high-top basketball shoe in a red / white / black colourway ----------
// Sculpted upper (superellipsoid pulled into a shoe last), cupsole with a red outsole, painted leather panels with stitching,
// perforated toe box, padded collar, tongue, crossing laces and eyelets. No swoosh or Jumpman (we never fake a brand mark):
// the ankle badge is the official Hotcoin symbol (hotcoin-tradfi/public/brand/symbol-official-white.png).
const SL = .29; // shoe length (m)
const shoeTop = (zn) => zn < -.3 ? lerp(.215, .205, sm((zn + 1) / .7)) : zn < .42 ? lerp(.205, .092, sm((zn + .3) / .72)) : lerp(.092, .052, Math.pow((zn - .42) / .58, 1.6));
const shoeW = (zn) => .084 + .024 * sm((zn + 1) / 1.4) - .012 * sm((zn - .6) / .4);
const SOLE_H = .024;
const shoeTex = (() => { // colour + bump canvases, u = heel->toe, v = sole->top of the upper
  const Wc = 2048, Hc = 1024, col = canvas(Wc, Hc), bmp = canvas(Wc, Hc), g = col.getContext('2d'), b = bmp.getContext('2d'); seed = 88;
  const X = (u) => u * Wc, Y = (v) => (1 - v) * Hc;
  g.fillStyle = '#f2efe7'; g.fillRect(0, 0, Wc, Hc); b.fillStyle = '#808080'; b.fillRect(0, 0, Wc, Hc);
  for (let i = 0; i < 90000; i++) { const x = rnd() * Wc, y = rnd() * Hc, v = 100 + rnd() * 60; b.fillStyle = `rgb(${v},${v},${v})`; b.fillRect(x, y, 2 + rnd() * 3, 2 + rnd() * 3); } // leather grain
  const panel = (fill, path) => { g.fillStyle = fill; g.beginPath(); path(g); g.fill(); b.fillStyle = 'rgba(160,160,160,.6)'; b.beginPath(); path(b); b.fill(); };
  const stitch = (path, colr = 'rgba(40,40,40,.55)') => { for (const [ctx, c] of [[g, colr], [b, '#3a3a3a']]) { ctx.save(); ctx.setLineDash([14, 10]); ctx.lineWidth = 4; ctx.strokeStyle = c; ctx.beginPath(); path(ctx); ctx.stroke(); ctx.restore(); } };
  const RED = '#c3121e', BLK = '#121315';
  // heel counter (red) with a swept top edge
  const heel = (c) => { c.moveTo(0, Y(0)); c.lineTo(X(.27), Y(0)); c.bezierCurveTo(X(.25), Y(.35), X(.2), Y(.62), X(.06), Y(.7)); c.lineTo(0, Y(.72)); c.closePath(); };
  panel(RED, heel); stitch((c) => { c.moveTo(X(.255), Y(.02)); c.bezierCurveTo(X(.235), Y(.34), X(.19), Y(.58), X(.06), Y(.66)); });
  // toe cap (red)
  const toe = (c) => { c.moveTo(Wc, Y(0)); c.lineTo(X(.77), Y(0)); c.bezierCurveTo(X(.75), Y(.45), X(.8), Y(.86), X(.88), Y(.93)); c.bezierCurveTo(X(.93), Y(.96), X(.96), Y(1), Wc, Y(1)); c.closePath(); };
  panel(RED, toe); stitch((c) => { c.moveTo(X(.785), Y(.02)); c.bezierCurveTo(X(.765), Y(.44), X(.81), Y(.84), X(.89), Y(.91)); });
  // eyelet stay (red band along the throat)
  const eye = (c) => { c.moveTo(X(.34), Y(.925)); c.lineTo(X(.8), Y(.925)); c.lineTo(X(.78), Y(.86)); c.bezierCurveTo(X(.62), Y(.8), X(.46), Y(.76), X(.36), Y(.74)); c.closePath(); };
  panel(RED, eye); stitch((c) => { c.moveTo(X(.37), Y(.765)); c.bezierCurveTo(X(.47), Y(.785), X(.62), Y(.815), X(.775), Y(.875)); });
  // ankle collar (black)
  const collar = (c) => { c.moveTo(0, Y(1)); c.lineTo(X(.4), Y(1)); c.lineTo(X(.38), Y(.8)); c.bezierCurveTo(X(.3), Y(.74), X(.15), Y(.72), 0, Y(.76)); c.closePath(); };
  panel(BLK, collar); stitch((c) => { c.moveTo(X(.375), Y(.82)); c.bezierCurveTo(X(.3), Y(.765), X(.15), Y(.75), 0, Y(.785)); }, 'rgba(200,200,200,.35)');
  // quarter panel seam and a stitched mid-panel line (white leather), mudguard line low on the side
  stitch((c) => { c.moveTo(X(.3), Y(.05)); c.bezierCurveTo(X(.36), Y(.3), X(.38), Y(.55), X(.36), Y(.74)); });
  stitch((c) => { c.moveTo(X(.28), Y(.16)); c.bezierCurveTo(X(.45), Y(.17), X(.6), Y(.17), X(.74), Y(.15)); });
  // perforations on the toe box
  for (let x = .6; x < .9; x += .011) for (let y = .94; y < .995; y += .018) { const px = X(x + ((y * 33 | 0) % 2) * .006), py = Y(y);
    g.fillStyle = 'rgba(30,30,30,.55)'; g.beginPath(); g.arc(px, py, 3.2, 0, 7); g.fill(); b.fillStyle = '#202020'; b.beginPath(); b.arc(px, py, 3.2, 0, 7); b.fill(); }
  // soft creases across the toe flex line
  for (let i = 0; i < 6; i++) { const x = X(.62 + i * .015); b.strokeStyle = 'rgba(60,60,60,.35)'; b.lineWidth = 3; b.beginPath(); b.moveTo(x, Y(.98)); b.quadraticCurveTo(x + 10, Y(.7), x - 6, Y(.45)); b.stroke(); }
  const ct = new THREE.CanvasTexture(col); ct.colorSpace = THREE.SRGBColorSpace; ct.anisotropy = 16;
  const bt = new THREE.CanvasTexture(bmp); bt.anisotropy = 16;
  // official Hotcoin symbol on the black collar (both sides), drawn when it loads
  const img = new Image(); img.onload = () => { const h = Hc * .14, w = h * img.width / img.height; g.globalAlpha = .92; g.drawImage(img, X(.14) - w / 2, Y(.885) - h / 2, w, h); g.globalAlpha = 1; ct.needsUpdate = true; };
  img.src = '/hotcoin-tradfi/public/brand/symbol-official-white.png';
  return {ct, bt};
})();
const upperMat = new THREE.MeshPhysicalMaterial({map: shoeTex.ct, bumpMap: shoeTex.bt, bumpScale: 1.4, roughness: .42, clearcoat: .55, clearcoatRoughness: .32, sheen: .25, sheenColor: C('#ffffff')});
const upperGeo = (() => {
  const g = new THREE.SphereGeometry(1, 128, 96), p = g.attributes.position, uv = g.attributes.uv, q = (c, n) => Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
  for (let i = 0; i < p.count; i++) {
    const zn = q(p.getZ(i), 3.2), y01 = (q(p.getY(i), 6) + 1) / 2, xn = q(p.getX(i), 3.2);
    const top = shoeTop(zn), Yv = SOLE_H - .004 + y01 * (top - SOLE_H + .004);
    p.setXYZ(i, xn * shoeW(zn) / 2, Yv, zn * SL / 2); uv.setXY(i, (zn + 1) / 2, y01);
  }
  g.computeVertexNormals(); return g;
})();
const soleGeo = (lo, hi, grow) => { // footprint outline extruded between heights lo and hi
  const sh = new THREE.Shape();
  for (let k = 0; k <= 96; k++) { const th = k / 96 * Math.PI * 2, c = Math.cos(th), s = Math.sin(th), zn = Math.sign(s) * Math.pow(Math.abs(s), 2 / 3.2), xn = Math.sign(c) * Math.pow(Math.abs(c), 2 / 3.2);
    const x = xn * (shoeW(zn) / 2 + grow), z = zn * (SL / 2 + grow); if (k) sh.lineTo(x, -z); else sh.moveTo(x, -z); }
  const bev = .004, geo = new THREE.ExtrudeGeometry(sh, {depth: hi - lo - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 4, curveSegments: 96});
  geo.rotateX(-Math.PI / 2); geo.translate(0, lo + bev, 0); return geo;
};
const SM = {
  mid: new THREE.MeshPhysicalMaterial({color: C('#f1ece0'), roughness: .62, sheen: .2, sheenColor: C('#ffffff')}),
  out: new THREE.MeshPhysicalMaterial({color: C('#b3121c'), roughness: .7}),
  black: new THREE.MeshPhysicalMaterial({color: C('#111214'), roughness: .55, sheen: .4, sheenColor: C('#555555')}),
  lining: new THREE.MeshStandardMaterial({color: C('#0d0e10'), roughness: .9}),
  lace: new THREE.MeshPhysicalMaterial({color: C('#f7f6f1'), roughness: .75, sheen: .6, sheenColor: C('#ffffff')}),
  eyelet: new THREE.MeshPhysicalMaterial({color: C('#1a1a1a'), roughness: .3, metalness: .6}),
  tongue: new THREE.MeshPhysicalMaterial({color: C('#f2efe7'), roughness: .8, sheen: .6, sheenColor: C('#ffffff')}),
};
function sneaker() {
  const s = new THREE.Group(), add = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; s.add(m); return m; };
  add(upperGeo, upperMat);
  add(soleGeo(0, .009, .005), SM.out); add(soleGeo(.007, SOLE_H + .003, .004), SM.mid);
  // collar opening: dark lining inset in the flat top, padded rim around it
  const cz0 = -.95, cz1 = -.32, czc = (cz0 + cz1) / 2, oy = shoeTop(-.6) + .0005;
  const open = add(new THREE.CircleGeometry(1, 48), SM.lining); open.rotation.x = -Math.PI / 2; open.scale.set(shoeW(czc) * .36, (cz1 - cz0) * SL / 4, 1); open.position.set(0, oy, czc * SL / 2);
  { const pts = []; for (let k = 0; k <= 64; k++) { const a = k / 64 * Math.PI * 2; pts.push(V(Math.cos(a) * shoeW(czc) * .38, oy + .002 + .003 * Math.cos(a * 2), czc * SL / 2 + Math.sin(a) * (cz1 - cz0) * SL / 4 * 1.05)); }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, .0065, 12, true), SM.black); }
  // tongue rising out of the front of the opening
  { const tg = new RoundedBoxGeometry(.052, .036, .012, 4, .0055); const t = add(tg, SM.tongue); t.position.set(0, oy + .01, cz1 * SL / 2 + .006); t.rotation.x = -.75; }
  // pull tab on the heel
  { const tab = add(new THREE.TorusGeometry(.014, .004, 8, 24, Math.PI), SM.black); tab.position.set(0, shoeTop(-1) - .006, -SL / 2 + .004); tab.rotation.y = Math.PI / 2; }
  // eyelets and crossing laces down the throat
  for (let k = 0; k < 6; k++) {
    const zn = -.22 + k * .12, z = zn * SL / 2, y = shoeTop(zn) + .002, w = shoeW(zn) * .3;
    for (const sd of [-1, 1]) { const e = add(new THREE.TorusGeometry(.0045, .0016, 8, 16), SM.eyelet); e.position.set(sd * w, y, z); e.rotation.x = -Math.PI / 2; }
    if (k < 5) { const zn2 = zn + .12, z2 = zn2 * SL / 2, y2 = shoeTop(zn2) + .002;
      for (const sd of [-1, 1]) { const a = V(sd * w, y + .004, z), bpt = V(-sd * shoeW(zn2) * .3, y2 + .004, z2), mid = a.clone().lerp(bpt, .5).add(V(0, .006, 0));
        add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, bpt), 12, .0035, 8, false), SM.lace); } }
  }
  // bow at the top lace
  { const zt = -.22 * SL / 2, yt = shoeTop(-.22) + .01;
    for (const sd of [-1, 1]) { const loop = add(new THREE.TorusGeometry(.014, .0035, 8, 24), SM.lace); loop.position.set(sd * .014, yt, zt); loop.rotation.set(-1.1, sd * .5, 0); loop.scale.set(1, .6, 1); } }
  const g = new THREE.Group(); s.scale.setScalar(2.9); g.add(s); return g;
}
const shoes = [-1, 1].map((sd) => { const g = sneaker(); hero.add(g); return g; });

// ---------- timing: the reference track (~104 bpm, first beat at 0.511 s) and its cut points ----------
const BPM = 104, BEAT0 = .511, SWITCH = 10.3; // before SWITCH he plays alpha, after it he's lost in it
const CUTS = [0, 2.9, 5.2, 7.467, 9.9, 11.7, 13.133, 15.0]; // reference cuts (scene detection); the video ends with the music
const shotIdx = (t) => { let i = 0; while (i < CUTS.length - 2 && t >= CUTS[i + 1]) i++; return i; };
const beatsAt = (t) => (t - BEAT0) * BPM / 60;
const seg = (v, a, b) => cl((v - a) / (b - a)), ease = (v) => { v = cl(v); return v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const env = (t, t0, decay) => t < t0 ? 0 : Math.exp(-(t - t0) / decay); // hit envelope
const win = (t, a, b, r = .15) => sm((t - a) / r) * (1 - sm((t - b) / r));
// choreography on the beat grid (b = beats since the first beat). Cuts: 4.14, 8.13, 12.06, 16.28, 19.4, 21.88, 25.1
const MOVES = {spin1: [10.0, 11.0], moon: [12.06, 14.6], faceCam: [14.6, 15.1], turnBack: [19.55, 20.05], whip: [20.7, 21.1], spin2: [23.0, 24.0], final: [24.35, 24.75]};
// one foot over a 2-beat cycle, kicking on beat 0: [phase, out, lift, toeYaw, roll, heelPitch, forward]
const KICK = [[0, .6, .3, .55, .35, .35, 0], [.5, .1, .06, .1, 0, 0, 0], [1, -.1, 0, -.5, -.08, 0, 0], [1.5, .1, .06, .1, 0, 0, 0], [2, .6, .3, .55, .35, .35, 0]];
const CROSS = [[0, -.38, .12, -.3, -.05, .15, .16], [.5, .05, .05, .05, 0, 0, .04], [1, -.1, 0, -.45, -.08, 0, 0], [1.5, .05, .05, .05, 0, 0, .04], [2, -.38, .12, -.3, -.05, .15, .16]]; // the cross-step (ref ~4.4 to 5.0 s)
const TAP = [[0, .06, .07, .15, 0, .45, 0], [.5, .01, 0, 0, 0, 0, 0], [1, 0, 0, -.08, 0, 0, 0], [1.5, .01, 0, 0, 0, 0, 0], [2, .06, .07, .15, 0, .45, 0]]; // cool idle toe tap
function keyAt(keys, ph) { ph = ((ph % 2) + 2) % 2; let i = 0; while (ph > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], k = sm((ph - a[0]) / (b[0] - a[0])); return a.map((v, j) => lerp(v, b[j], k)); }
const mixK = (a, b, w) => a.map((v, j) => lerp(v, b[j], w));
// moonwalk: each beat one foot slides back flat while the other sits on its toe, planted; the body glides backwards
const MW_A = .22, SHOE_L = .145 * 2.9;
function moonFoot(b, i) { const k = Math.floor(b - MOVES.moon[0]), f = b - MOVES.moon[0] - k, slide = (k + i) % 2 === 0;
  const z = slide ? lerp(MW_A, -MW_A, f) : lerp(-MW_A, MW_A, f), pop = sm(f / .18);
  const pitch = slide ? .55 * (1 - pop) : .55 * pop; // the sliding foot drops flat, the other pops up onto its toe
  return {z, pitch, y: SHOE_L * Math.sin(pitch)}; }
// gloves: named poses in root space (body centre at y = BODY_Y), blended by window weights. [x, y, z, rx, ry, rz, curl] for the right glove (sd = +1)
const GP = {
  clasp: [.3, 1.02, .98, -.35, 0, .75, .55],   // paws together at the belly, like the rat
  cross: [-.22, 1.08, 1.06, -.2, 0, 1.45, .75],  // arms crossed (alpha)
  out: [1.65, 1.85, .1, 0, 0, -1.35, .05],       // flung out for the spins
  up: [1.02, 2.45, .55, -.1, 0, -.3, .2],        // hands up, waving (bliss)
  roof: [.95, 2.7, .15, -1.2, 0, -1.2, .1],      // raise the roof, palms up
  wide: [1.5, 2.3, .55, -.3, 0, -.85, .05],      // final ta-da
};
function gloveGoal(name, sd) { const g = GP[name]; return [sd * g[0], g[1], g[2], g[3], sd * g[4], sd * g[5], g[6]]; }
function poseGloves(t, b) {
  const intro = 1 - sm(seg(b, 3.9, 4.3)), preSwitch = win(b, 16.2, 16.97, .12), alphaX = Math.max(intro, preSwitch);
  const spinW = Math.max(win(b, 9.7, 11.3, .25), win(b, 22.7, 24.3, .25)), mw = win(b, 12.0, MOVES.moon[1] + .1, .2);
  const upW = win(b, 16.97, 19.45, .2), roofW = win(b, 19.5, 21.15, .2), wideW = sm(seg(b, MOVES.final[0], MOVES.final[1]));
  const pump = Math.exp(-((b % 1 + 1) % 1) * 5);
  [0, 1].forEach((i) => { const sd = i ? 1 : -1;
    let p = gloveGoal('clasp', sd); p[1] += .07 * pump; p[2] += .04 * pump;
    const blend = (q, w) => { p = p.map((v, j) => lerp(v, q[j], w)); };
    const cr = gloveGoal('cross', sd); if (i === 0) { cr[1] += .14; cr[2] += .05; } blend(cr, alphaX);
    blend(gloveGoal('out', sd), spinW);
    { // moonwalk: right glove on the hat brim, left arm trailing low behind
      const mj = i ? [.2, BODY_Y + .9, .55, -1.25, 0, .3, .55] : [-1.35, 1.45, -.45, .3, 0, 1.9, .1]; blend(mj, mw); }
    const u = gloveGoal('up', sd); u[0] += .12 * Math.sin(Math.PI * b + i); u[5] += .35 * Math.sin(Math.PI * b + i); blend(u, upW);
    const r = gloveGoal('roof', sd); r[1] += .22 * pump; blend(r, roofW);
    blend(gloveGoal('wide', sd), wideW);
    D.setGlove(i, V(p[0], p[1], p[2]), new THREE.Euler(p[3], p[4], p[5]), p[6], .8);
  });
}
function pose(t) {
  const beats = beatsAt(t), b = beats, side = Math.sin(beats * Math.PI), bounce = Math.pow(Math.abs(Math.cos(beats * Math.PI)), 1.5);
  const dance = sm((t - 2.86) / .08) * (1 - sm(seg(b, MOVES.final[0], MOVES.final[1] + .3))), cross = win(beats, 6.45, 8.1, .35), joy = sm((t - SWITCH) / .25);
  const mw = (b >= MOVES.moon[0] - .02 && b < MOVES.moon[1]) ? 1 : 0;
  // facing: spins, the back turn and whip, the moonwalk profile (perpendicular to shot 4's camera), then a turn toward camera
  let yaw = -.08;
  yaw += 2 * Math.PI * ease(seg(b, ...MOVES.spin1)) + 2 * Math.PI * ease(seg(b, ...MOVES.spin2));
  yaw += Math.PI * sm(seg(b, ...MOVES.turnBack)) + Math.PI * ease(seg(b, ...MOVES.whip));
  hero.position.set(0, 0, 0);
  if (b >= MOVES.moon[0] - .02 && b < 16.28) { const PROF = 2.18, k = sm(seg(b, ...MOVES.faceCam));
    yaw = lerp(PROF, 1.25, k);
    const back = V(-Math.sin(PROF), 0, -Math.cos(PROF)), d = (Math.min(b, MOVES.moon[1]) - MOVES.moon[0]) * 2 * MW_A * DOT_R;
    hero.position.copy(back.multiplyScalar(d - .25)); }
  hero.rotation.y = yaw;
  shoes.forEach((g, i) => { const sd = i ? 1 : -1, ph = beats - (i ? 0 : 1);
    const k = mixK(keyAt(TAP, ph), mixK(keyAt(KICK, ph), keyAt(CROSS, ph), cross), dance);
    g.position.set(sd * (.44 + k[1]), k[2], .12 + k[6]); g.rotation.set(-k[5], sd * k[3], -sd * k[4]);
    if (mw) { const m = moonFoot(b, i); g.position.set(sd * .38, m.y, .12 + m.z); g.rotation.set(m.pitch, 0, 0); } });
  // body floats over the shoes: leans away from the kick, dips on the "and"; idle breathing before the drop; smooth glide on the moonwalk
  const amp = lerp(.25, 1, dance) * lerp(1, 1.15, joy) * (1 - .85 * mw);
  D.body.position.set(-.12 * side * amp, BODY_Y - .1 * bounce * amp + .03 * Math.sin(t * 2.2) * (1 - dance) - .05 * mw, 0);
  D.body.rotation.set(lerp(-.08, .05, joy) + .12 * mw, -.08 * side * amp, .14 * side * amp + .25 * win(b, ...MOVES.final, .2));
  poseGloves(t, b);
  // the eye. 0-2 s asleep (cold open), opens into the alpha stare; side-eye at the end of the moonwalk; at SWITCH he melts
  // into closed-eye bliss with the brow up; pops open smug after the whip and again for the final pose
  let open = .62, lx = 0, ly = -.05, sq = 0, browR = -.7, browT = .18;
  open = lerp(.04, open, sm((t - 1.95) / .45));
  if (t > 2.45 && t < 2.75) { open += .25 * Math.sin((t - 2.45) / .3 * Math.PI); } // the flash-open
  lx = .6 * win(b, 14.75, 16.28, .2); // side-eye to camera
  const smugW = Math.max(win(b, 21.0, 21.9, .1), sm(seg(b, 24.2, 24.5)));
  const bliss = joy * (1 - smugW), smug = joy * smugW;
  open = lerp(open, .1 + .06 * bounce, bliss); sq = lerp(sq, .7, bliss); browR = lerp(browR, 1.1 + .25 * bounce, bliss); browT = lerp(browT, -.12 * side, bliss); ly = lerp(ly, .12, bliss);
  open = lerp(open, .86, smug); sq = lerp(sq, .55, smug); browR = lerp(browR, .5, smug); ly = lerp(ly, -.3, smug * win(b, 21, 21.9, .1)); browT = lerp(browT, -.25, smug);
  D.setEye(open, lx, ly, sq); D.setBrow(browR, browT);
  hat.rotation.set(-.4 - .08 * bounce * amp, 0, -.22 + .06 * side * amp);
}
// Santa hat on the crown, tipped back, behind the loop
const hat = new THREE.Group(); hat.position.set(.06, .8, -.27); D.body.add(hat);
{ const path = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, .36, -.03), V(.05, .68, -.16), V(.26, .82, -.4), V(.5, .7, -.6)]);
  const cone = new THREE.Mesh(taperTube(path, 64, .58, (u) => Math.max(.07, 1 - u * .95), 48), MAT.hat); cone.castShadow = true; hat.add(cone);
  const brimG = new THREE.TorusGeometry(.6, .15, 24, 96); brimG.rotateX(Math.PI / 2);
  hat.add(fur(brimG, '#f2f2ee', {len: .045, n: 14, rep: [220, 40], droop: .1}));
  const pom = fur(new THREE.SphereGeometry(.15, 32, 20), '#f2f2ee', {len: .055, n: 14, rep: [60, 30], droop: .05}); pom.position.copy(path.getPointAt(1)).add(V(.04, -.1, -.03)); hat.add(pom); }
// green aura (alpha energy): a soft additive shell around the body that breathes on the beat
const auraMat = new THREE.ShaderMaterial({uniforms: {uI: {value: 0}, uC: {value: C('#9dff5a')}}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
  vertexShader: 'varying vec3 vN, vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'uniform float uI; uniform vec3 uC; varying vec3 vN, vV; void main(){ float f = pow(max(1. - abs(dot(normalize(vN), normalize(vV))), 0.), 4.5); gl_FragColor = vec4(uC * uI * f, 1.); }'});
const aura = new THREE.Mesh(new THREE.SphereGeometry(1.28, 64, 48), auraMat); aura.visible = false; D.body.add(aura);
// aura = a hard green backlight that rims the dot (strong while he plays alpha)
const auraLight = new THREE.PointLight(C('#8dff4a'), 0, 4, 2); auraLight.position.set(0, .5, -2.3); D.body.add(auraLight);

// ================= the world =================
// snowy hilltop with soft drifts, falling away behind the rat toward the city
const snowMat = new THREE.MeshPhysicalMaterial({color: C('#c6d5e0'), roughness: .78, sheen: .5, sheenColor: C('#ffffff'), clearcoat: .08});
{ const geo = new THREE.PlaneGeometry(90, 90, 300, 300); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i);
    let y = .1 * noise2(x * .6, z * .6) + .035 * noise2(x * 2.6, z * 2.2) + .012 * noise2(x * 9, z * 8);
    y -= 14 * sm((-z - 9) / 30) + .02 * x * x * sm((-z - 5) / 20); // hill drops away behind
    y += .2 * sm((Math.abs(x) - 2.5) / 4);
    pos.setY(i, y); }
  geo.computeVertexNormals(); const g = new THREE.Mesh(geo, snowMat); g.receiveShadow = true; g.position.z = -4; scene.add(g); }

// pine trees with snow on the tiers; the near one carries warm and lime fairy lights
const pineMat = new THREE.MeshStandardMaterial({color: C('#1d3a2f'), roughness: .9});
const pineSnow = new THREE.MeshPhysicalMaterial({color: C('#b9c8d6'), roughness: .85, sheen: .4, sheenColor: C('#ffffff')});
const bulbs = [];
function pine(x, z, h, lights) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.07 * h / 3, .1 * h / 3, h * .25, 12), new THREE.MeshStandardMaterial({color: C('#3a2a22'), roughness: 1})); trunk.position.y = h * .1; g.add(trunk);
  const tiers = 6; seed = Math.round(x * 100 + z * 7);
  for (let i = 0; i < tiers; i++) {
    const f = i / tiers, r = h * (.36 - .26 * f), th = h * .3, y = h * (.16 + .13 * i);
    const geo = new THREE.ConeGeometry(r, th, 28, 6, true), pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++) { const px = pos.getX(k), py = pos.getY(k), pz = pos.getZ(k), a = Math.atan2(pz, px), j = 1 + .16 * Math.sin(a * 9 + i) * (1 - (py / th + .5));
      pos.setXYZ(k, px * j, py - .08 * h * (1 - (py / th + .5)) * Math.abs(Math.sin(a * 4.5 + i)), pz * j); }
    geo.computeVertexNormals();
    const c = new THREE.Mesh(geo, pineMat); c.position.y = y; c.castShadow = c.receiveShadow = true; g.add(c);
    const sg = geo.clone(); sg.scale(.93, .55, .93); const sn = new THREE.Mesh(sg, pineSnow); sn.position.y = y + th * .26; sn.castShadow = sn.receiveShadow = true; g.add(sn);
    if (lights) for (let k = 0; k < 11 + i * 2; k++) { const a = rnd() * Math.PI * 2, yy = y - th * (.3 + .17 * rnd()), rr = r * (1 - ((yy - y) / th + .5)) * 1.05;
      bulbs.push([x + Math.cos(a) * rr, yy, z + Math.sin(a) * rr, rnd() < .3]); }
  }
  return g;
}
const TREE = {x: 1.35, z: -2.1, h: 3.5};
pine(TREE.x, TREE.z, TREE.h, true); pine(-2.6, -4.8, 3.6, false); pine(-5.2, -7.5, 4.4, false); pine(4.4, -7.8, 3.9, false);
const treeGlow = new THREE.PointLight(C('#ffb35c'), 1.2, 5, 2); treeGlow.position.set(TREE.x - .6, 1.4, TREE.z + 1.6); scene.add(treeGlow);
// ornaments: red and green trading candles (toy candlesticks with wicks) and coin baubles with CoinGecko logos
const ORN = [];
{ seed = 404; const tiers = 6;
  for (let i = 0; i < tiers; i++) { const f = i / tiers, r = TREE.h * (.36 - .26 * f), th = TREE.h * .3, y = TREE.h * (.16 + .13 * i);
    const n = 5 - Math.floor(i / 2);
    for (let k = 0; k < n; k++) { const a = Math.PI / 2 + (k - (n - 1) / 2) * (2.3 / n) + (rnd() - .5) * .3, yy = y - th * (.36 + .1 * rnd()), rr = r * (1 - ((yy - y) / th + .5)) * 1.02;
      ORN.push({p: V(TREE.x + Math.cos(a) * rr, yy, TREE.z + Math.sin(a) * rr), a, kind: rnd() < .45 ? 'coin' : 'candle', up: rnd() < .55}); } } }
const COIN_IDS = ['bitcoin', 'ethereum', 'solana', 'ripple', 'dogecoin', 'cardano', 'the-open-network', 'avalanche-2', 'chainlink', 'litecoin', 'tron', 'sui'];
const goldRim = new THREE.MeshPhysicalMaterial({color: C('#d9b35a'), metalness: 1, roughness: .28, clearcoat: .6});
const candleMat = {up: new THREE.MeshPhysicalMaterial({color: C('#2DBD85'), roughness: .25, clearcoat: 1, clearcoatRoughness: .1, emissive: C('#2DBD85'), emissiveIntensity: .25}),
  down: new THREE.MeshPhysicalMaterial({color: C('#F6465D'), roughness: .25, clearcoat: 1, clearcoatRoughness: .1, emissive: C('#F6465D'), emissiveIntensity: .25})};
const wickMat = new THREE.MeshStandardMaterial({color: C('#dcdcdc'), roughness: .4, metalness: .6});
async function buildOrnaments() {
  const loader = new THREE.TextureLoader(), tex = {};
  await Promise.all(COIN_IDS.map(async (id) => { const t = await loader.loadAsync(`/social/dot-club/coins/${id}.png`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; tex[id] = t; }));
  // the most visible spots (facing the camera, mid height) get BTC, ETH, SOL first
  const coins = ORN.filter((o) => o.kind === 'coin').sort((a, b) => (Math.abs(a.a - Math.PI / 2) + Math.abs(a.p.y - 1.5) * .5) - (Math.abs(b.a - Math.PI / 2) + Math.abs(b.p.y - 1.5) * .5));
  coins.forEach((o, i) => { o.id = COIN_IDS[i % COIN_IDS.length]; });
  for (const o of ORN) {
    const g = new THREE.Group(); g.position.copy(o.p); scene.add(g);
    const hook = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, .09, 6), wickMat); hook.position.y = .05; g.add(hook);
    if (o.kind === 'coin') {
      const id = o.id, face = new THREE.MeshPhysicalMaterial({map: tex[id], roughness: .3, clearcoat: 1, clearcoatRoughness: .08});
      // gold-rimmed disc; the logo sits on flat circles (planar UVs keep it upright) on both faces
      const coin = new THREE.Group(); coin.position.y = -.15; g.add(coin);
      const rimG = new THREE.CylinderGeometry(.155, .155, .03, 64); rimG.rotateX(Math.PI / 2); const rim = new THREE.Mesh(rimG, goldRim); rim.castShadow = true; coin.add(rim);
      for (const sd of [1, -1]) { const c = new THREE.Mesh(new THREE.CircleGeometry(.14, 64), face); c.position.z = sd * .0158; if (sd < 0) c.rotation.y = Math.PI; coin.add(c); }
      coin.updateMatrixWorld(true); coin.lookAt(coin.getWorldPosition(V()).add(V(Math.cos(o.a), 0, Math.sin(o.a)).multiplyScalar(.6).add(V(0, 0, .5))));
    } else {
      const h = .16 + rnd() * .12, body = new THREE.Mesh(new RoundedBoxGeometry(.085, h, .085, 3, .016), o.up ? candleMat.up : candleMat.down);
      body.position.y = -.05 - h / 2; body.castShadow = true; g.add(body);
      const wick = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, h + .14, 6), wickMat); wick.position.y = body.position.y; g.add(wick);
      g.rotation.y = rnd() * Math.PI;
    }
  }
}
{ const geo = new THREE.SphereGeometry(.03, 12, 8), m = new THREE.MeshBasicMaterial({color: 0xffffff, toneMapped: true});
  const im = new THREE.InstancedMesh(geo, m, bulbs.length), M = new THREE.Matrix4();
  bulbs.forEach(([x, y, z, l], i) => { M.makeTranslation(x, y, z); im.setMatrixAt(i, M); im.setColorAt(i, (l ? C(LIME).multiplyScalar(2) : C('#ffb347').multiplyScalar(4))); });
  scene.add(im); }

// city below the hill: towers with lit windows and snowy roofs, fogged into the blue
const winTex = (() => { const c = canvas(256, 512), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 512); seed = 77;
  for (let y = 0; y < 512; y += 16) for (let x = 0; x < 256; x += 16) { const r = rnd(); if (r < .42) continue;
    g.fillStyle = r < .82 ? `rgb(255,${190 + rnd() * 40},${110 + rnd() * 50})` : r < .95 ? '#bfe0ff' : '#d6ff9e'; g.globalAlpha = .45 + rnd() * .55; g.fillRect(x + 3, y + 4, 10, 8); }
  g.globalAlpha = 1; return ctex(c); })();
const towerMat = new THREE.MeshStandardMaterial({color: C('#1a2338'), roughness: .7, metalness: .2, emissiveMap: winTex, emissive: C('#ffffff'), emissiveIntensity: 1.3});
const roofSnow = new THREE.MeshStandardMaterial({color: C('#dfe7f5'), roughness: .9});
let billboardTower = {x: 8.5, z: -105, top: 24, w: 10};
{ const geo = new THREE.BoxGeometry(10, 66, 10), uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 10 / 36, uv.getY(k) * 66 / 72);
  const m = new THREE.Mesh(geo, towerMat); m.position.set(8.5, -42 + 33, -105); scene.add(m); }
seed = 101;
for (let i = 0; i < 70; i++) {
  const x = (rnd() - .5) * 220, z = -60 - rnd() * 140, w = 4 + rnd() * 7, d = 4 + rnd() * 7, h = 20 + Math.pow(rnd(), 1.6) * 60 + (Math.abs(x) < 30 ? 12 : 0);
  const geo = new THREE.BoxGeometry(w, h, d); const uv = geo.attributes.uv;
  for (let k = 0; k < uv.count; k++) { const face = Math.floor(k / 4); const sw = face < 2 ? d : w; uv.setXY(k, uv.getX(k) * sw / 36, uv.getY(k) * h / 72); }
  const m = new THREE.Mesh(geo, towerMat); m.position.set(x, -42 + h / 2, z); scene.add(m);
  const r = new THREE.Mesh(new THREE.BoxGeometry(w * 1.02, .4, d * 1.02), roofSnow); r.position.set(x, -42 + h + .2, z); scene.add(r);
  if (false && x > 16 && x < 34 && z > -110 && h > 50) billboardTower = {x, z, top: -42 + h, w};
}

// falling snow: tiny instanced flakes, deterministic in t, plus a softer far layer
const FLAKES = [];
seed = 9; for (let i = 0; i < 4200; i++) { const far = i > 3200; FLAKES.push({x: (rnd() - .5) * (far ? 60 : 12), y: rnd() * (far ? 30 : 6), z: far ? -8 - rnd() * 40 : -7 + rnd() * 11, s: far ? .02 + rnd() * .025 : .005 + rnd() * .008, v: .35 + rnd() * .45, ph: rnd() * 6.28, far}); }
const flakeIM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({color: C('#ffffff'), roughness: .6, emissive: C('#c9d7f2'), emissiveIntensity: .35}), FLAKES.length);
scene.add(flakeIM);
function updateSnow(t) { const M = new THREE.Matrix4(), q = new THREE.Quaternion();
  FLAKES.forEach((f, i) => { const span = f.far ? 30 : 6; const y = ((f.y - f.v * t) % span + span) % span - (f.far ? 8 : .1);
    M.compose(V(f.x + .15 * Math.sin(t * .8 + f.ph), y, f.z + .1 * Math.cos(t * .6 + f.ph)), q, V(f.s, f.s, f.s)); flakeIM.setMatrixAt(i, M); });
  flakeIM.instanceMatrix.needsUpdate = true; }

// New Year fireworks over the city: bursts of glowing sparks along drooping rays (lime, warm gold, white)
const sparkIM = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({color: 0xffffff, fog: false}), 6000);
sparkIM.frustumCulled = false; scene.add(sparkIM);
const BURSTS = [{c: V(-22, 46, -170), t0: 1.0, col: LIME, n: 70, r: 15}, {c: V(26, 40, -185), t0: -1.0, col: '#ffd18a', n: 60, r: 14}, {c: V(2, 58, -200), t0: .55, col: '#ffffff', n: 50, r: 11}, {c: V(-40, 30, -175), t0: 1.6, col: '#ffd18a', n: 40, r: 10}];
BURSTS.forEach((b) => { seed = Math.round(b.c.x * 13 + 999); b.dirs = []; for (let i = 0; i < b.n; i++) { const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u); b.dirs.push(V(s * Math.cos(a), u, s * Math.sin(a)).multiplyScalar(.85 + rnd() * .3)); } });
function updateFireworks(t) { const M = new THREE.Matrix4(), q = new THREE.Quaternion(); let n = 0;
  for (const b of BURSTS) { const period = 3.2, age = (((t - b.t0) % period) + period) % period, k = 1 - Math.exp(-age * 2.2), fade = Math.max(0, 1 - age / 2.4);
    const col = C(b.col).multiplyScalar(7 * fade * fade + .0001);
    for (const d of b.dirs) for (let s = 0; s < 7; s++) { const lag = s * .055, kk = 1 - Math.exp(-Math.max(0, age - lag) * 2.2);
      const p = b.c.clone().addScaledVector(d, b.r * kk); p.y -= 3.5 * Math.max(0, age - lag) * Math.max(0, age - lag) * .5;
      const sz = .32 * (1 - s / 8) * (fade > 0 ? 1 : 0); M.compose(p, q, V(sz, sz, sz)); sparkIM.setMatrixAt(n, M); sparkIM.setColorAt(n, col.clone().multiplyScalar(1 - s / 8)); n++; } }
  sparkIM.count = n; sparkIM.instanceMatrix.needsUpdate = true; if (sparkIM.instanceColor) sparkIM.instanceColor.needsUpdate = true; }

// rooftop billboard with the official Hotcoin logo (glowing)
async function buildBillboard() {
  const tex = await new THREE.TextureLoader().loadAsync('/hotcoin-tradfi/public/brand/logo-official-white.png'); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
  const bt = billboardTower, bw = 11, bh = bw * 328 / 2005;
  const panel = new THREE.Mesh(new THREE.BoxGeometry(bw + 1.2, bh + 1, .4), new THREE.MeshStandardMaterial({color: C('#07090A'), roughness: .5})); panel.position.set(bt.x, bt.top + 1.2 + bh / 2 + .5, bt.z); scene.add(panel);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), new THREE.MeshBasicMaterial({map: tex, transparent: true, fog: false, color: C('#ffffff').multiplyScalar(1.8)})); face.position.set(bt.x, panel.position.y, bt.z + .21); scene.add(face);
  for (const sx of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(.3, 1.4, .3), panel.material); leg.position.set(bt.x + sx * bw * .35, bt.top + .7, bt.z); scene.add(leg); }
}

// ================= camera + time: one shot per reference cut, plus the meme layer (punch-ins, shake, flashes) =================
const shake = (t, amp) => V(Math.sin(t * 61.3) + .5 * Math.sin(t * 137.1), Math.sin(t * 53.7 + 1.3) + .5 * Math.sin(t * 121.9), 0).multiplyScalar(amp);
const punch = (t, amp) => { const f = beatsAt(t) % 1; return amp * Math.exp(-((f + 1) % 1) * 9); };
function shot(t) {
  if (P.get('shoecam')) { const sp = shoes[1].getWorldPosition(V()); const ang = +P.get('shoecam'); return {pos: sp.clone().add(V(Math.sin(ang) * 1.05, .35, Math.cos(ang) * 1.05)), look: sp.clone().add(V(0, .2, 0)), focus: sp.clone().add(V(0, .2, 0)), fov: 30, ap: .004, sh: 2, roll: 0}; }
  const i = shotIdx(t), u = cl((t - CUTS[i]) / (CUTS[i + 1] - CUTS[i])), L = (a, b, k = u) => a.clone().lerp(b, k);
  const bw = D.body.getWorldPosition(V()), face = bw.clone().add(V(0, .04, .3)); // track the floating body in close-ups
  let s;
  switch (i) {
    case 0: { const k = 1 - Math.pow(1 - sm(u * 1.05), 2.2); // fly down through the snow onto the eye
      s = {pos: L(V(.7, 5.2, 13), V(.04, .86, 1.5), k), look: L(V(0, 1.6, -3), V(0, .8, 0), Math.min(1, k * 1.25)), focus: L(V(0, .8, 0), face, k), fov: lerp(44, 30, k), ap: .012, roll: lerp(.14, 0, k)}; break; }
    case 1: s = {pos: L(V(.3, .62, 4.7), V(.12, .6, 4.35)), look: V(0, .74, 0), focus: V(0, .62, .2), fov: 38, ap: .02, roll: -.02}; break; // wide shuffle
    case 2: s = {pos: L(V(-1.35, .36, 1.95), V(-1.18, .38, 1.78)), look: V(.06, .7, 0), focus: V(0, .62, .2), fov: 36 * (1 - punch(t, .07)), ap: .026, roll: -.06}; break; // low 3/4 by the tree
    case 3: s = {pos: L(V(2.3, 1.7, 3.4), V(2.05, 1.55, 3.15)), look: V(0, .6, .05), focus: V(0, .55, .2), fov: 38, ap: .02, roll: .04}; break; // high wide, side-eye
    case 4: s = {pos: bw.clone().add(L(V(0, .1, 3.0), V(0, .08, 2.45))), look: bw.clone().add(V(0, .04, 0)), focus: face, fov: 30 * (1 - .16 * env(t, SWITCH, .18)), ap: .012, roll: .02 * Math.sin(t * 3)}; // the switch
      s.pos.add(shake(t, .012 * env(t, SWITCH, .35))); break;
    case 5: s = {pos: L(V(.4, .07, 2.0), V(.3, .07, 1.85)).add(shake(t, .006 + .012 * punch(t, 1))), look: V(0, .82, 0), focus: V(0, .6, .2), fov: 52 * (1 - punch(t, .06)), ap: .012, roll: .1}; break; // worm's eye hero
    default: { const k = cl((t - CUTS[6]) / (CUTS[7] - CUTS[6])); // tree orbit to the last hit
      s = {pos: L(V(-1.1, .76, 3.3), V(-.45, .7, 3.5), sm(k)), look: V(.45, .85, -.6), focus: V(0, .65, .2), fov: 40 - 3 * sm(k), ap: .02, roll: .02}; }
  }
  s.sh = 3.2; return s;
}
function update(t) { pose(t); updateSnow(t); updateFireworks(t);
  const beats = beatsAt(t), alpha = 1 - sm((t - SWITCH) / .3);
  auraLight.intensity = (lerp(2.5, 6.5, alpha) * sm((t - 2.3) / .4) + 14 * env(t, 2.5, .3) + 18 * env(t, SWITCH, .4)) * (.75 + .25 * Math.pow(Math.abs(Math.cos(beats * Math.PI)), 3)); }
// post FX per output frame: flashes on cuts and hits, RGB split, deep-fry, end-card dim
function fx(t) {
  const b = beatsAt(t), onBeat = Math.exp(-((b % 1 + 1) % 1) * 7);
  const flash = Math.max(env(t, 2.9, .07), .6 * env(t, 9.9, .06), .8 * env(t, 11.7, .07), .5 * env(t, 13.133, .06), .45 * env(t, 5.2, .05), .45 * env(t, 7.467, .05));
  const green = Math.max(.45 * env(t, 2.5, .18), .7 * env(t, SWITCH, .22));
  const split = Math.max(1.1 * env(t, 2.5, .25), 1.6 * env(t, SWITCH, .4), .5 * onBeat * win(t, 11.7, 13.133, .02), .35 * onBeat * win(t, 5.2, 7.467, .02));
  const fry = Math.max(env(t, SWITCH, .7), .4 * win(t, 11.7, 13.133, .02) * (.6 + .4 * onBeat));
  return {flash: Math.max(flash, .55 * env(t, 13.133 + 0, .06), .5 * env(t, BEAT0 + 20.7 * 60 / BPM, .07)), green, split, fry, dim: 0};
}

// ================= rendering (accumulation, as in dot-town) =================
const rtOpt = {type: THREE.HalfFloatType};
const comp = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, rtOpt)); comp.renderToScreen = false;
comp.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, W, H);
gtao.blendIntensity = .8;
gtao.updateGtaoMaterial({radius: .35, distanceExponent: 1.6, thickness: .8, scale: 1, samples: 16});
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
post.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), .55, .55, 1.6));
post.addPass(new OutputPass());
const grade = new ShaderPass({uniforms: {tDiffuse: {value: null}, seed: {value: 0}, aspect: {value: ASPECT}, uFlash: {value: 0}, uGreen: {value: 0}, uSplit: {value: 0}, uFry: {value: 0}, uDim: {value: 0}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float seed, aspect, uFlash, uGreen, uSplit, uFry, uDim; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
    void main(){ vec2 off = (vUv - .5) * uSplit * .02;
      vec3 c = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      vec2 q = (vUv - .5) * vec2(aspect, 1.); c *= mix(.8, 1., smoothstep(1.05, .3, length(q)));
      float l = dot(c, vec3(.299, .587, .114));
      c = mix(c * vec3(.9, 1.02, 1.06), c, smoothstep(0., .45, l)); c = mix(c, c * vec3(1.03, 1., .96), smoothstep(.55, 1., l)); c = mix(vec3(l), c, 1.08); c = (c - .5) * 1.06 + .5;
      // deep-fry: crushed contrast, pushed saturation, warm-green tint
      l = dot(c, vec3(.299, .587, .114)); c = mix(c, clamp((mix(vec3(l), c, 1.9) - .5) * 1.45 + .5, 0., 1.) * vec3(1.02, 1.08, .9), uFry);
      c += (h(vUv * 1000.) - .5) * (.022 + .06 * uFry);
      c = mix(c, vec3(.72, 1., .45), uGreen * .55); c = mix(c, vec3(1.), uFlash);
      c *= 1. - .74 * uDim;
      gl_FragColor = vec4(c, 1.); }`});
post.addPass(grade);

const _r = V(), _u = V(), _sd = V(), _p = V();
function applyCamera(s, ax, ay, jx, jy) {
  camera.fov = s.fov; camera.position.copy(s.pos); camera.up.set(0, 1, 0); camera.lookAt(s.look); camera.rotateZ(s.roll || 0); camera.updateMatrixWorld();
  const F = Math.max(.3, s.focus.clone().sub(s.pos).dot(V(0, 0, -1).applyQuaternion(camera.quaternion)));
  _r.set(1, 0, 0).applyQuaternion(camera.quaternion); _u.set(0, 1, 0).applyQuaternion(camera.quaternion);
  camera.position.addScaledVector(_r, ax).addScaledVector(_u, ay); camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const e = camera.projectionMatrix.elements;
  e[8] += -e[0] * ax / F + 2 * jx / W; e[9] += -e[5] * ay / F + 2 * jy / H;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
function aimKey(center, size, jx, jy) { // soft area light: jitter the key inside a small cone, snap the shadow frustum to texels
  const t1 = V(0, 1, 0).cross(KEY_DIR).normalize(), t2 = KEY_DIR.clone().cross(t1);
  _sd.copy(KEY_DIR).addScaledVector(t1, jx * .05).addScaledVector(t2, jy * .05).normalize();
  const cam = key.shadow.camera; cam.left = cam.bottom = -size; cam.right = cam.top = size; cam.near = 1; cam.far = 120; cam.updateProjectionMatrix();
  const texel = 2 * size / key.shadow.mapSize.x, a = center.dot(t1), b = center.dot(t2), c3 = center.dot(KEY_DIR);
  _p.copy(t1).multiplyScalar(Math.round(a / texel) * texel).addScaledVector(t2, Math.round(b / texel) * texel).addScaledVector(KEY_DIR, c3);
  key.target.position.copy(_p); key.position.copy(_p).addScaledVector(_sd, 50); key.target.updateMatrixWorld(); key.updateMatrixWorld();
}
let frameNo = 0;
function renderFrame(t, spp = SPP) {
  renderer.setRenderTarget(accRT); renderer.setClearColor(0x000000, 0); renderer.clear();
  const si = shotIdx(t), lo = CUTS[si], hi = CUTS[si + 1] - 1e-4;
  for (let i = 0; i < spp; i++) {
    const ts = cl(t + ((i + .5) / spp - .5) * SHUTTER / FPS, lo, hi);
    update(ts);
    const s = shot(ts);
    const r = Math.sqrt(halton(i + 1, 2)) * s.ap, th = halton(i + 1, 3) * Math.PI * 2;
    applyCamera(s, r * Math.cos(th), r * Math.sin(th), halton(i + 1, 5) - .5, halton(i + 1, 7) - .5);
    const sr = Math.sqrt(halton(i + 1, 11)), sth = halton(i + 1, 13) * Math.PI * 2;
    aimKey(V(0, .6, 0), s.sh, sr * Math.cos(sth), sr * Math.sin(sth));
    renderer.shadowMap.needsUpdate = true;
    comp.render();
    accQuad.material.uniforms.tSrc.value = comp.readBuffer.texture; accQuad.material.uniforms.w.value = 1 / spp;
    renderer.setRenderTarget(accRT); renderer.autoClear = false; accQuad.render(renderer); renderer.autoClear = true; // autoClear would wipe the sum
  }
  renderer.setRenderTarget(null);
  grade.uniforms.seed.value = (frameNo++ % 97) * 1.37 + t;
  const f = fx(t); grade.uniforms.uFlash.value = f.flash; grade.uniforms.uGreen.value = f.green; grade.uniforms.uSplit.value = f.split; grade.uniforms.uFry.value = f.fry; grade.uniforms.uDim.value = f.dim;
  post.render();
}

await Promise.all([buildBillboard(), buildOrnaments()]);
renderFrame(0, 1);
window.setT = (t) => { renderFrame(t); return true; };
window.DBG = {THREE, renderer, scene, camera, hero, D, shoes, renderFrame, MAT, pose};
window.READY = {spp: SPP, w: W, h: H};
