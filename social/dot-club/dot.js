// The Hotcoin dot as a 3D character: sculpted body (brow ridge, eye socket, pear weight), one lidded eye, little feet,
// and a pair of floating white cartoon gloves. No mouth. Brand green #7EC25A.
// createDot(THREE) -> {root, body, gloves:[L,R], setEye(open, lookX, lookY, squint), setGlove(i, pos, rotEuler, curl), R}
export function createDot(THREE, opt = {}) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c);
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (v) => { v = cl(v); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const phys = (o) => new THREE.MeshPhysicalMaterial(o);
  const root = new THREE.Group(), yaw = new THREE.Group(), body = new THREE.Group(); root.add(yaw); yaw.add(body);
  const ED = V(0, .14, 1).normalize();
  const bodyMat = phys({color: opt.color || '#7EC25A', roughness: .46, clearcoat: .3, clearcoatRoughness: .32, sheen: .55, sheenColor: C('#e2ffb8'), sheenRoughness: .42});
  {
    const g = new THREE.SphereGeometry(1, 160, 120), p = g.attributes.position, n = V(), gs = (x) => Math.exp(-x * x);
    for (let i = 0; i < p.count; i++) {
      n.set(p.getX(i), p.getY(i), p.getZ(i)).normalize();
      const a = n.angleTo(ED), above = n.y - ED.y;
      let r = 1;
      r *= 1 + .045 * Math.max(0, -n.y) - .02 * Math.max(0, n.y) * Math.max(0, n.y);
      r -= .05 * gs((a - .36) / .2);
      r += .035 * gs((a - .7) / .14) * sm(cl((above + .05) / .3));
      r += .02 * gs((a - .8) / .25) * sm(cl((-above - .1) / .4));
      if (n.y < -.9) r *= 1 - (-.9 - n.y) * .6;
      p.setXYZ(i, n.x * r, n.y * r * 1.03, n.z * r);
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, bodyMat); m.castShadow = m.receiveShadow = true; body.add(m);
  }
  const eye = new THREE.Group(); eye.position.copy(ED).multiplyScalar(.64); eye.lookAt(ED.clone().multiplyScalar(2)); body.add(eye);
  const ER = .44;
  const sclera = new THREE.Mesh(new THREE.SphereGeometry(ER, 96, 64), phys({color: '#f7f5ee', roughness: .32, clearcoat: 1, clearcoatRoughness: .04}));
  sclera.castShadow = true; eye.add(sclera);
  const irisG = new THREE.Group(); eye.add(irisG);
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#040605'); gr.addColorStop(.40, '#040605'); gr.addColorStop(.43, '#163a1c'); gr.addColorStop(.62, '#2f6f2b');
    gr.addColorStop(.84, '#3f8a33'); gr.addColorStop(.93, '#1d4219'); gr.addColorStop(1, '#0b1a0d');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 420; i++) { const x = rnd() * 512, l = 40 + rnd() * 90; g.strokeStyle = rnd() < .5 ? 'rgba(160,220,110,.22)' : 'rgba(5,20,8,.28)'; g.lineWidth = 1 + rnd() * 2.5; g.beginPath(); g.moveTo(x, 108); g.lineTo(x + (rnd() - .5) * 8, 108 + l); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
    const cap = new THREE.SphereGeometry(ER + .004, 96, 24, 0, Math.PI * 2, 0, .64); cap.rotateX(Math.PI / 2);
    irisG.add(new THREE.Mesh(cap, phys({map: t, roughness: .25, clearcoat: 1, clearcoatRoughness: .02})));
  }
  const lidU = new THREE.Group(), lidL = new THREE.Group(); eye.add(lidU, lidL);
  {
    const LR = ER + .028;
    const u = new THREE.Mesh(new THREE.SphereGeometry(LR, 96, 32, 0, Math.PI * 2, 0, Math.PI / 2), bodyMat); u.castShadow = true; lidU.add(u);
    const l = new THREE.Mesh(new THREE.SphereGeometry(LR, 96, 32, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bodyMat); l.castShadow = true; lidL.add(l);
    for (const grp of [lidU, lidL]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(LR - .006, .03, 12, 96), bodyMat); rim.rotation.x = Math.PI / 2; grp.add(rim); }
  }
  const footMat = phys({color: '#5f9a44', roughness: .5, sheen: .4, sheenColor: C('#d8ffb0')});
  const feet = [-1, 1].map((s) => { const f = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), footMat);
    f.scale.set(.27, .17, .38); f.castShadow = f.receiveShadow = true; const piv = new THREE.Group(); piv.add(f); piv.position.set(s * .38, -.93, .1); body.add(piv); return piv; });
  body.position.y = 1;

  // floating cartoon gloves: palm, three fingers, thumb, rolled cuff. Built for the right hand, mirrored for the left.
  const gloveMat = phys({color: '#f6f4ee', roughness: .5, clearcoat: .2, clearcoatRoughness: .5, sheen: .6, sheenColor: C('#ffffff'), sheenRoughness: .6});
  const cuffMat = phys({color: '#f6f4ee', roughness: .55, sheen: .5, sheenColor: C('#ffffff')});
  const seamMat = phys({color: '#c9c6bd', roughness: .7});
  function glove(side) {
    const g = new THREE.Group(), hand = new THREE.Group(); g.add(hand); hand.scale.x = side;
    const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), gloveMat); palm.scale.set(.3, .32, .16); palm.position.y = .28; hand.add(palm);
    const fingers = [];
    [[-.17, .02], [0, 0], [.17, -.03]].forEach(([x, ang], i) => {
      const piv = new THREE.Group(); piv.position.set(x, .5, 0); piv.rotation.z = -ang * 1.5; hand.add(piv);
      const len = [.3, .34, .3][i];
      const f1 = new THREE.Mesh(new THREE.CapsuleGeometry(.085, len * .5, 8, 16), gloveMat); f1.position.y = len * .3; piv.add(f1);
      const k = new THREE.Group(); k.position.y = len * .55; piv.add(k);
      const f2 = new THREE.Mesh(new THREE.CapsuleGeometry(.08, len * .4, 8, 16), gloveMat); f2.position.y = len * .25; k.add(f2);
      fingers.push([piv, k]);
    });
    const tp = new THREE.Group(); tp.position.set(-.26, .26, .04); tp.rotation.z = .9; hand.add(tp);
    const th = new THREE.Mesh(new THREE.CapsuleGeometry(.085, .2, 8, 16), gloveMat); th.position.y = .15; tp.add(th);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(.2, .08, 16, 40), cuffMat); cuff.rotation.x = Math.PI / 2; cuff.position.y = -.02; cuff.scale.set(1.05, .75, 1); hand.add(cuff);
    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(.2, .24, .12, 32, 1, true), cuffMat); wrist.position.y = -.08; hand.add(wrist);
    for (const [px, len] of [[-.08, .2], [.08, .2]]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, len, 6), seamMat); s.position.set(px, .3, -.155); s.rotation.x = .1; hand.add(s); }
    g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    g.userData = {fingers, tp}; return g;
  }
  const gloves = [glove(-1), glove(1)]; gloves.forEach((g) => root.add(g));

  function setEye(open, lookX = 0, lookY = 0, squint = 0) {
    lidU.rotation.x = lerp(1.32, -.9, open) + squint * .35;
    lidL.rotation.x = lerp(-.25, .9, Math.min(1, open * 1.4)) - squint * .45;
    irisG.rotation.set(-lookY * .45, lookX * .55, 0);
  }
  function setGlove(i, pos, rot, curl = 0, scale = 1) {
    const g = gloves[i]; g.position.copy(pos); g.rotation.copy(rot); g.scale.setScalar(scale); g.visible = scale > .002;
    g.userData.fingers.forEach(([p, k], j) => { p.rotation.x = -curl * (1.1 + j * .1); k.rotation.x = -curl * 1.3; });
    g.userData.tp.rotation.x = -curl * .6;
  }
  return {root, yaw, body, eye, feet, gloves, bodyMat, setEye, setGlove};
}
