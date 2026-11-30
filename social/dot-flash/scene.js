// Hotcoin "Dot Charge" GIF: the green dot charges up a burning hill wrapped in a green flame aura while burning red
// down-arrows (the red market) rain diagonally around it. Deep-fried posterized grade + black-frame strobe, seamless loop.
// Style reference only (a flashy strobe loop); everything here is original and procedural. No logos, no text.
// Deterministic: window.setT(t). Every motion is periodic in LOOP seconds so the GIF loops with no seam.
// URL params: w, h, spp (default 16), fps (default 33.333)
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {createDot} from '../dot-club/dot.js';

const P = new URLSearchParams(location.search);
const W = +P.get('w') || 1024, H = +P.get('h') || 1024, ASPECT = W / H;
const SPP = +P.get('spp') || 16, FPS = +P.get('fps') || 100 / 3, LOOP = 1.2, STROBE = P.get('strobe') !== '0';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c);
const TAU = Math.PI * 2, per = (t) => ((t % LOOP) + LOOP) % LOOP; // phase inside the loop
function halton(i, b) { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ctex = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

const renderer = new THREE.WebGLRenderer({antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = .85;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
{ const c = canvas(8, 512), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#120203'); gr.addColorStop(.45, '#5a0b05'); gr.addColorStop(.8, '#c42a08'); gr.addColorStop(1, '#ff6a10'); g.fillStyle = gr; g.fillRect(0, 0, 8, 512); scene.background = ctex(c); }
const camera = new THREE.PerspectiveCamera(40, ASPECT, .05, 200); scene.add(camera);

// ---------- the hill (rises to the right), scrolling grass ----------
const SLOPE = .2;
const grassC = canvas(512, 512); { const g = grassC.getContext('2d'); seed = 3; g.fillStyle = '#0c2410'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const x = rnd() * 512, y = rnd() * 512, l = 6 + rnd() * 18, v = rnd(); g.strokeStyle = v < .5 ? `rgba(40,110,45,${.5 + rnd() * .5})` : v < .85 ? `rgba(20,70,30,.8)` : `rgba(120,190,80,.6)`; g.lineWidth = 1 + rnd() * 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 5, y - l); g.stroke(); }
  for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(200,30,20,.9)'; g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 2 + rnd() * 2, 0, 7); g.fill(); } }
const GRASS = ctex(grassC); GRASS.wrapS = GRASS.wrapT = THREE.RepeatWrapping; GRASS.repeat.set(6, 6);
const hill = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({map: GRASS, roughness: .85, bumpMap: GRASS, bumpScale: 3}));
hill.rotation.z = SLOPE; scene.add(hill);
const groundY = (x) => Math.tan(SLOPE) * x;

// ---------- fire: camera-facing flame cards with a seamless loop (two time samples cross-faded over the loop) ----------
const flameMat = (sd, green = false) => new THREE.ShaderMaterial({
  uniforms: {time: {value: 0}, k: {value: 0}, sd: {value: sd}, amt: {value: 1}, green: {value: green ? 1 : 0}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform float time, k, sd, amt, green; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * n(p); p *= 2.03; a *= .5; } return s; }
    float fl(vec2 uv, float tm){ float y = uv.y; vec2 p = vec2((uv.x - .5) * 2., y);
      vec2 w = vec2(fbm(vec2(p.x * 2. + sd, y * 3. - tm * 3.2)), fbm(vec2(p.x * 2. + sd + 7.3, y * 3. - tm * 3.2)));
      float nz = fbm(vec2(p.x * 3.2 + w.x * 1.6, y * 4.2 - tm * 4.4 + w.y * 1.2)), tg = fbm(vec2(p.x * 7. + sd * 2., y * 2.5 - tm * 5.5));
      float shape = (1. - y) * 1.2 - abs(p.x + .35 * (w.x - .5) * y) * (1.25 + y * 1.8);
      return shape + (nz - .5) * 1.25 * (.3 + y) + (tg - .5) * .5 * y + .08; }
    void main(){ float f = mix(fl(vUv, time), fl(vUv, time - ${LOOP.toFixed(3)}), k); float y = vUv.y;
      float m = smoothstep(0., .3, f) * smoothstep(0., .04, y), heat = smoothstep(.05, 1.05, f) * (1. - .35 * y);
      vec3 col;
      if (green < .5) { col = vec3(.5, .03, .005); col = mix(col, vec3(1.6, .28, .03), smoothstep(.08, .4, heat)); col = mix(col, vec3(2.8, 1.1, .2), smoothstep(.38, .72, heat)); col = mix(col, vec3(3.4, 2.5, 1.2), smoothstep(.72, 1., heat)); }
      else { col = vec3(.05, .25, .03); col = mix(col, vec3(.35, 1.3, .2), smoothstep(.08, .45, heat)); col = mix(col, vec3(1.3, 2.8, .8), smoothstep(.45, .8, heat)); col = mix(col, vec3(2.6, 3.4, 2.2), smoothstep(.8, 1., heat)); }
      gl_FragColor = vec4(col * m * amt, 1.); }`,
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide});
const flames = [];
function flame(o) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), flameMat(rnd() * 20, o.green)); m.frustumCulled = false; scene.add(m); flames.push({m, ph: rnd() * 9, ...o}); return flames[flames.length - 1]; }
seed = 11;
// a wall of fire on the hill: scrolls left (the dot charges right); each card wraps once per loop, so the loop is seamless
const SPAN = 16;
for (const [zr, n, sz, amt] of [[[-8, -4.5], 46, [2.4, 4.0], .32], [[-4.2, -2.2], 30, [1.2, 2.4], .3], [[-1.9, -.9], 12, [.7, 1.3], .3]]) {
  for (let i = 0; i < n; i++) flame({x0: (i / n) * SPAN - SPAN / 2 + rnd() * .3, z: zr[0] + rnd() * (zr[1] - zr[0]), w: sz[0] * (.6 + rnd() * .5), h: sz[1] * (.7 + rnd() * .6), amt, scroll: true});
}
// the dot's aura: green flame tongues wrapping it, a soft green halo behind
const aura = []; for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; aura.push(flame({green: true, a, w: .75 + rnd() * .3, h: 1.25 + rnd() * .7, amt: .75})); }
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({uniforms: {s: {value: 1}}, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform float s; varying vec2 vUv; void main(){ float d = length(vUv - .5) * 2.; gl_FragColor = vec4(vec3(.45, 1.8, .3) * pow(max(0., 1. - d), 1.8) * s, 1.); }', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false}));
scene.add(halo);

// ---------- burning red down-arrows raining diagonally ----------
const arrowGeo = (() => { const s = new THREE.Shape(); const w = .12, hw = .32, L = 1.0, hl = .42;
  s.moveTo(-w, L / 2); s.lineTo(w, L / 2); s.lineTo(w, -L / 2 + hl); s.lineTo(hw, -L / 2 + hl); s.lineTo(0, -L / 2); s.lineTo(-hw, -L / 2 + hl); s.lineTo(-w, -L / 2 + hl); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: .08, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2}); g.translate(0, 0, -.04); return g; })();
const arrowMat = new THREE.MeshStandardMaterial({color: '#E5484D', emissive: C('#ff2a12'), emissiveIntensity: .9, roughness: .35, metalness: .2});
const arrows = [];
seed = 31;
const FALL = V(1.1, -1.6, 0).normalize(); // down-right, like the reference's falling crosses
for (let i = 0; i < 26; i++) {
  const m = new THREE.Mesh(arrowGeo, arrowMat); const s = .5 + rnd() * .9; m.scale.setScalar(s); scene.add(m);
  const trail = flame({x0: 0, z: 0, w: .45 * s * 2.2, h: 1.4 * s * 2.2, amt: .35, trail: true});
  arrows.push({m, s, ph: rnd(), x: -5.5 + rnd() * 9, y: 4.2 + rnd() * 2.5, z: i < 5 ? .9 + rnd() * .8 : -5 + rnd() * 5.6, trail, spin: (rnd() - .5) * .6}); // a few fall right in front of the dot
}

// ---------- streaking embers flying past: the speed of the charge ----------
const streaks = (() => { const n = 160, geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 6), base = []; seed = 51;
  for (let i = 0; i < n; i++) base.push([rnd() * 12 - 6, .1 + rnd() * 3.2, -4 + rnd() * 5.5, rnd(), .15 + rnd() * .5]);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const l = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({color: new THREE.Color(3.2, 1.3, .3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false}));
  l.frustumCulled = false; scene.add(l); return {l, base, pos}; })();

// ---------- lights ----------
scene.add(new THREE.HemisphereLight(C('#ff5a2a'), C('#0a1a08'), .45));
const fireKey = new THREE.PointLight(C('#ff7a2a'), 10, 14, 1.4); fireKey.position.set(-1.5, 1.6, -1.2); scene.add(fireKey);
const fireBack = new THREE.PointLight(C('#ff3a10'), 22, 16, 1.4); fireBack.position.set(1.8, 2.2, -2.5); scene.add(fireBack);
const auraLight = new THREE.PointLight(C('#7EC25A'), 10, 1.6, 2); scene.add(auraLight);

// ---------- the dot: charging, brow down, eye locked ----------
const dot = createDot(THREE, {style: 'board'}); dot.root.scale.setScalar(.5); scene.add(dot.root);
dot.feet.forEach((f) => { f.visible = false; });

// ---------- brutal kit: tattered black cape (green-burning edges) and a greatsword (meme exception: gloves) ----------
const CAPE_W = 20, CAPE_L = 30;
const capeAlpha = (() => { const c = canvas(256, 512), g = c.getContext('2d'); seed = 77; g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#000'; g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 256; x += 8) g.lineTo(x, 400 + rnd() * 112); g.lineTo(256, 512); g.closePath(); g.fill(); // ragged hem (v = 1 end)
  for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(rnd() * 256, 200 + rnd() * 260, 4 + rnd() * 12, 6 + rnd() * 22, rnd() * 3, 0, 7); g.fill(); } // holes and tears
  const t = new THREE.CanvasTexture(c); return t; })();
const cape = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, CAPE_W, CAPE_L), new THREE.MeshStandardMaterial({color: '#050607', roughness: .9, metalness: 0, side: THREE.DoubleSide, alphaMap: capeAlpha, alphaTest: .5}));
cape.castShadow = true; cape.frustumCulled = false; scene.add(cape);
const capeFire = []; for (let i = 0; i < 7; i++) capeFire.push(flame({green: true, w: .35, h: .55, amt: .6, cape: (i + .5) / 7 - .5}));
const sword = new THREE.Group(); scene.add(sword); sword.scale.setScalar(1.25);
{ const s = new THREE.Shape(); const L = 1.35, b = .085; s.moveTo(-b, 0); s.lineTo(b, 0); s.lineTo(b * .8, L * .82); s.lineTo(0, L); s.lineTo(-b * .8, L * .82); s.closePath();
  const steel = new THREE.MeshStandardMaterial({color: '#3a3f44', metalness: 1, roughness: .28});
  const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(s, {depth: .02, bevelEnabled: true, bevelThickness: .012, bevelSize: .022, bevelSegments: 2}), steel); blade.position.z = -.01; sword.add(blade);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(.035, L * .78).translate(0, L * .4, 0), new THREE.MeshBasicMaterial({color: new THREE.Color(1.6, 4.2, 1.0), side: THREE.DoubleSide})); glow.position.z = .035; sword.add(glow);
  const glow2 = glow.clone(); glow2.position.z = -.035; sword.add(glow2);
  const dark = new THREE.MeshStandardMaterial({color: '#15181b', metalness: .6, roughness: .4});
  const guard = new THREE.Mesh(new THREE.BoxGeometry(.42, .06, .08), dark); sword.add(guard);
  for (const sx of [-1, 1]) { const tip = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 10), dark); tip.position.x = sx * .22; sword.add(tip); }
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(.03, .032, .26, 12), new THREE.MeshStandardMaterial({color: '#2a1d14', roughness: .8})); grip.position.y = -.15; sword.add(grip);
  const pommel = new THREE.Mesh(new THREE.SphereGeometry(.055, 16, 12), dark); pommel.position.y = -.3; sword.add(pommel);
  sword.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
const sparks = (() => { const n = 70, geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 6), base = []; seed = 91; for (let i = 0; i < n; i++) base.push([rnd(), rnd() * TAU, .15 + rnd() * .6, rnd() * .5]);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const l = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({color: new THREE.Color(4, 2.4, .7), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false})); l.frustumCulled = false; scene.add(l); return {l, base, pos}; })();

function update(t) {
  const p = per(t), ph = p / LOOP, k = ph; // k: cross-fade weight for the looping flame noise
  // dot: rides the slope, rhythmic charge bob (4 bobs per loop), leans into the run
  const bob = Math.abs(Math.sin(ph * TAU * 4)), x = 0, y = groundY(x);
  dot.root.position.set(x, y + .06 * bob, 0); dot.root.rotation.z = SLOPE;
  dot.yaw.rotation.set(0, .55, 0);
  dot.body.rotation.set(.12, 0, -.18 - .04 * Math.sin(ph * TAU * 4)); const sq = 1 - .07 * (1 - bob); dot.body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); dot.body.position.y = sq;
  dot.setEye(.5, .55, .05, .75); dot.setBrow(-1.5, -.45); // murder brow
  // gloves: right fist on the sword grip, left fist clenched forward
  dot.setGlove(1, V(1.25, .55, .75), new THREE.Euler(0, 0, -1.2), 1.0, 1); dot.setGlove(0, V(.35, -.05, 1.35), new THREE.Euler(-.2, .2, .9), 1.0, 1); // left fist low and forward, clear of the eye
  dot.root.updateMatrixWorld(true);
  const dc = dot.root.position.clone().add(V(0, .5, 0));
  // world scrolls left at a speed that wraps every card exactly once per loop
  const sh = (ph * SPAN);
  GRASS.offset.set(ph * 3, 0); // 3 texture repeats per loop
  flames.forEach((f) => {
    let pos, w = f.w, h = f.h * (1 + .12 * Math.sin(p * TAU / LOOP * 3 + f.ph));
    if (f.scroll) { let xx = f.x0 - sh; xx = ((xx + SPAN / 2) % SPAN + SPAN) % SPAN - SPAN / 2; pos = V(xx, groundY(xx) - .05, f.z); }
    else if (f.green && f.cape === undefined) { const a = f.a + ph * TAU; pos = dc.clone().add(V(Math.cos(a) * .22 - .12, -.5 + .05 * Math.sin(a * 2), Math.sin(a) * .2 + .1)); h *= .8 + .25 * Math.sin(ph * TAU * 4 + f.a); } // aura streams back, away from the charge
    else return; // cape fire and arrow trails are placed elsewhere
    f.m.position.copy(pos); f.m.scale.set(w, h, 1); f.m.quaternion.copy(camera.quaternion);
    f.m.material.uniforms.time.value = p + f.ph; f.m.material.uniforms.k.value = k; f.m.material.uniforms.amt.value = f.amt;
  });
  // sword: grip in the right fist, blade forward and down, the tip dragging on the burning ground
  const grip = dot.gloves[1].localToWorld(V(0, .3, 0)), D = V(1, -.36, .28).normalize();
  sword.position.copy(grip).addScaledVector(D, .02); sword.quaternion.setFromUnitVectors(V(0, 1, 0), D); sword.rotateY(.4 + .05 * Math.sin(ph * TAU * 4));
  const tipP = V(0, 1.35, 0).applyMatrix4(sword.matrixWorld.compose(sword.position, sword.quaternion, sword.scale));
  sparks.base.forEach(([q, a, sp, d], i) => { const age = (ph * 4 + q) % 1, o = V(-.9 - Math.cos(a) * .3, .4 + Math.sin(a) * .5, (Math.random() - .5) * 0 + Math.sin(a * 2) * .3).normalize().multiplyScalar(sp * age * 1.6);
    const p0 = tipP.clone().add(o), p1 = p0.clone().add(o.clone().normalize().multiplyScalar(-.06 - .1 * (1 - age))); sparks.pos.set([p0.x, Math.max(p0.y, groundY(p0.x) + .01), p0.z, p1.x, Math.max(p1.y, groundY(p1.x) + .01), p1.z], i * 6); });
  sparks.l.geometry.attributes.position.needsUpdate = true;
  // cape: pinned across the back of the shoulders, streaming back in the wind of the charge, waves loop with the GIF
  { const fwd = V(Math.sin(.55), 0, Math.cos(.55)), side = V().crossVectors(V(0, 1, 0), fwd).normalize(), top = dc.clone().add(V(0, .32, 0)).addScaledVector(fwd, -.3);
    const WAX = side.clone().multiplyScalar(.35).add(V(0, .94, 0)).normalize(), DIR = V(-1, .12, -.65).normalize();
    const pa = cape.geometry.attributes.position, uv = cape.geometry.attributes.uv;
    for (let k = 0; k < pa.count; k++) { const u = uv.getX(k) - .5, v = 1 - uv.getY(k);
      const wave = Math.sin(v * 5.5 - ph * TAU * 3 + u * 2.2) * v, flap = Math.sin(v * 3.5 - ph * TAU * 2 + u * 3) * v;
      const p = top.clone().addScaledVector(WAX, u * (1.0 + .95 * v)).addScaledVector(DIR, 2.15 * v).addScaledVector(side, .32 * wave).add(V(0, .12 * flap, 0)); // a vertical, billowing flag behind him
      pa.setXYZ(k, p.x, p.y, p.z); }
    pa.needsUpdate = true; cape.geometry.computeVertexNormals();
    capeFire.forEach((f) => { const u = f.cape, p = top.clone().addScaledVector(WAX, u * 1.95).addScaledVector(DIR, 2.05).addScaledVector(side, .32 * Math.sin(5.5 - ph * TAU * 3 + u * 2.2)).add(V(0, .12 * Math.sin(3.5 - ph * TAU * 2 + u * 3), 0));
      f.m.position.copy(p).add(V(0, -.1, 0)); f.m.scale.set(f.w, f.h * (1 + .3 * Math.sin(ph * TAU * 4 + u * 9)), 1); f.m.quaternion.copy(camera.quaternion);
      f.m.material.uniforms.time.value = p.x + f.ph + per(t); f.m.material.uniforms.k.value = k; f.m.material.uniforms.amt.value = f.amt; }); }
  halo.position.copy(dc).add(V(-.05, .05, -.15)); halo.scale.setScalar(1.75 + .15 * Math.sin(ph * TAU * 4)); halo.quaternion.copy(camera.quaternion);
  auraLight.position.copy(dc).add(V(.4, .2, .8)); auraLight.intensity = 10 + 3 * Math.sin(ph * TAU * 8);
  // arrows: each falls the same distance once per loop (staggered), with a burning trail behind
  const DIST = 9;
  arrows.forEach((a) => { const q = (ph + a.ph) % 1, pos = V(a.x, a.y, a.z).addScaledVector(FALL, (q - .5) * DIST).add(V(-sh * .35, 0, 0));
    pos.x = ((pos.x + 7) % 14 + 14) % 14 - 7;
    a.m.position.copy(pos); a.m.quaternion.setFromUnitVectors(V(0, -1, 0), FALL); a.m.rotateY(a.spin + q * 2);
    const tr = a.trail; tr.m.position.copy(pos).addScaledVector(FALL, -.25 * a.s); tr.m.quaternion.copy(camera.quaternion);
    tr.m.scale.set(tr.w, tr.h, 1); tr.m.material.uniforms.time.value = p * 1.3 + tr.ph; tr.m.material.uniforms.k.value = k; tr.m.material.uniforms.amt.value = tr.amt; });
  streaks.base.forEach(([x, y, z, q, len], i) => { let xx = x - ((ph + q) % 1) * 12; xx = ((xx + 6) % 12 + 12) % 12 - 6; const yy = y + groundY(xx) * .5;
    streaks.pos.set([xx, yy, z, xx + len, yy + len * Math.tan(SLOPE) * .5, z], i * 6); }); streaks.l.geometry.attributes.position.needsUpdate = true;
  fireKey.intensity = 10 * (1 + .25 * Math.sin(ph * TAU * 6)); fireBack.intensity = 22 * (1 + .3 * Math.sin(ph * TAU * 5 + 1));
}
function shot(t) { const ph = per(t) / LOOP, shake = V(.025 * Math.sin(ph * TAU * 8), .02 * Math.sin(ph * TAU * 6 + 1), 0);
  return {pos: V(-.45, .3, 3.45).add(shake), look: V(.35, .95, -.4), roll: -.22, fov: 46}; } // low heroic angle, strong dutch tilt, room for the cape and the sword

// ---------- rendering: accumulated sub-frames, bloom, deep-fried grade, strobe ----------
const rtOpt = {type: THREE.HalfFloatType};
const comp = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, rtOpt)); comp.renderToScreen = false; comp.addPass(new RenderPass(scene, camera));
const accRT = new THREE.WebGLRenderTarget(W, H, {type: THREE.HalfFloatType, depthBuffer: false});
const accQuad = new FullScreenQuad(new THREE.ShaderMaterial({uniforms: {tSrc: {value: null}, w: {value: 1}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: 'uniform sampler2D tSrc; uniform float w; varying vec2 vUv; void main(){ vec3 c = texture2D(tSrc, vUv).rgb; bool ok = c.r >= 0. && c.g >= 0. && c.b >= 0. && c.r < 6e4 && c.g < 6e4 && c.b < 6e4; c = ok ? min(c, vec3(64.)) : vec3(0.); gl_FragColor = vec4(c * w, w); }',
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false}));
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const post = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, rtOpt));
const src = new ShaderPass({uniforms: {tSrc: {value: null}}, vertexShader: VS, fragmentShader: 'uniform sampler2D tSrc; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tSrc, vUv); }'}, 'none');
src.uniforms.tSrc.value = accRT.texture; post.addPass(src);
post.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), .3, .5, 2.0));
post.addPass(new OutputPass());
// deep-fried: sharpen, push saturation and contrast, posterize, warm push, vignette
const grade = new ShaderPass({uniforms: {tDiffuse: {value: null}, px: {value: new THREE.Vector2(1 / W, 1 / H)}, seed: {value: 0}},
  vertexShader: VS,
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 px; uniform float seed; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
      vec3 b = (texture2D(tDiffuse, vUv + vec2(px.x, 0.)).rgb + texture2D(tDiffuse, vUv - vec2(px.x, 0.)).rgb + texture2D(tDiffuse, vUv + vec2(0., px.y)).rgb + texture2D(tDiffuse, vUv - vec2(0., px.y)).rgb) * .25;
      c += (c - b) * 1.2;                                        // crunchy sharpen
      float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, 1.35);   // saturation
      c = smoothstep(.06, .96, c);                                // contrast, crushed blacks
      c *= vec3(1.08, .96, .86);                                  // warm push
      c = floor(c * 7. + h(vUv * 999.) * .6) / 7.;                // posterize with a little dither
      vec2 q = vUv - .5; c *= smoothstep(.95, .35, length(q));
      gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }`});
post.addPass(grade);

const _r = V(), _u = V();
function applyCamera(s, jx, jy) {
  camera.fov = s.fov; camera.position.copy(s.pos); camera.up.set(Math.sin(s.roll), Math.cos(s.roll), 0); camera.lookAt(s.look); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  const e = camera.projectionMatrix.elements; e[8] += 2 * jx / W; e[9] += 2 * jy / H; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
let frameNo = 0;
function renderFrame(t, spp = SPP) {
  const fi = Math.round(t * FPS);
  if (STROBE && fi % 2 === 1) { renderer.setRenderTarget(null); renderer.setClearColor(0x000000); renderer.clear(); return; } // black frame: the strobe
  renderer.setRenderTarget(accRT); renderer.setClearColor(0x000000, 0); renderer.clear();
  for (let i = 0; i < spp; i++) {
    const ts = t + ((i + .5) / spp - .5) * .25 / FPS; // short shutter: crisp, like the reference
    const s = shot(ts); applyCamera(s, halton(i + 1, 2) - .5, halton(i + 1, 3) - .5);
    update(ts);
    comp.render();
    accQuad.material.uniforms.tSrc.value = comp.readBuffer.texture; accQuad.material.uniforms.w.value = 1 / spp;
    renderer.setRenderTarget(accRT); renderer.autoClear = false; accQuad.render(renderer); renderer.autoClear = true;
  }
  renderer.setRenderTarget(null); grade.uniforms.seed.value = (frameNo++ % 7) * 1.7;
  post.render();
}
renderFrame(0, 1);
window.setT = (t) => { renderFrame(t); return true; };
window.READY = {spp: SPP, w: W, h: H, dur: LOOP, fps: FPS};
