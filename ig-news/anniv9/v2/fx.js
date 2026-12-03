// Shared effects for the v2 drafts: seeded random, pixel dissolve on cutouts, accent blocks, LED dot-matrix numbers.
window.FX = (() => {
  const rng = (seed) => { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

  // Replace a cutout <img> with a canvas whose lower part dissolves into blocks aligned to the frame grid.
  // o: { y0, y1 (frame px: band where blocks start / everything gone), cell, seed, dim (0..1 share of darkened blocks), pow }
  async function dissolve(img, o) {
    await img.decode();
    const frame = img.closest('.frame').getBoundingClientRect();
    const r = img.getBoundingClientRect();
    const c = document.createElement('canvas');
    const W = Math.round(r.width), H = Math.round(r.height);
    c.width = W; c.height = H;
    c.className = img.className; c.id = img.id;
    c.style.cssText = img.style.cssText;
    c.style.width = W + 'px'; c.style.height = H + 'px';
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, W, H);
    const cell = o.cell || 40, R = rng(o.seed || 7), pw = o.pow || 1.4;
    const rx = r.left - frame.left, ry = r.top - frame.top;
    const gx0 = Math.floor(rx / cell) * cell, gy0 = Math.floor(o.y0 / cell) * cell;
    for (let gy = gy0; gy < ry + H; gy += cell) {
      const t = (gy + cell / 2 - o.y0) / (o.y1 - o.y0);
      for (let gx = gx0; gx < rx + W; gx += cell) {
        const p = t >= 1 ? 1 : t <= 0 ? 0 : Math.pow(t, pw);
        const a = R(), b = R();
        if (a < p) ctx.clearRect(gx - rx, gy - ry, cell, cell);
        else if (t > 0 && b < (o.dim ?? .3) * Math.min(1, t * 1.5)) {
          ctx.globalCompositeOperation = 'source-atop';
          ctx.fillStyle = `rgba(11,12,12,${.45 + .4 * R()})`;
          ctx.fillRect(gx - rx, gy - ry, cell, cell);
          ctx.globalCompositeOperation = 'source-over';
        }
      }
    }
    if (o.fade) { // soft fade (frame px) under the blocks so no straight cut line survives
      const g = ctx.createLinearGradient(0, o.fade[0] - ry, 0, o.fade[1] - ry);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
    }
    img.replaceWith(c);
    return c;
  }

  // Accent squares on the frame grid. list: [[x, y, size, colour, opacity], ...] in frame px.
  function blocks(parent, list) {
    for (const [x, y, s, col, op] of list) {
      const d = document.createElement('div');
      d.className = 'sq';
      d.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:${col};opacity:${op ?? 1};` +
        (col === '#97E763' && (op ?? 1) > .8 ? 'box-shadow:0 0 16px 2px rgba(151,231,99,.45);' : '');
      parent.appendChild(d);
    }
  }

  // LED scoreboard number. Draws text as a dot matrix into canvas.
  // o: { rows, pitch, font, stretch, weight, onTop, onBot, off, glow, maxW }
  async function led(canvas, text, o) {
    const S = 14, rows = o.rows || 18, font = o.font || 'Archivo', wt = o.weight || 800;
    await document.fonts.load(`${wt} 100px ${font}`);
    const m = document.createElement('canvas').getContext('2d');
    const fpx = rows * S / 0.72;
    const setFont = (ctx) => { ctx.font = `${wt} ${fpx}px ${font}`; if (o.stretch) ctx.fontStretch = o.stretch; };
    setFont(m);
    const tw = m.measureText(text).width;
    const cols = Math.ceil(tw / S) + 2, R2 = rows + 2;
    const off = document.createElement('canvas'); off.width = cols * S; off.height = R2 * S;
    const oc = off.getContext('2d'); setFont(oc); oc.fillStyle = '#fff'; oc.textBaseline = 'alphabetic';
    oc.fillText(text, S, (R2 - 1) * S);
    const data = oc.getImageData(0, 0, off.width, off.height).data;
    let pitch = o.pitch || 9;
    if (o.maxW && cols * pitch > o.maxW) pitch = o.maxW / cols;
    canvas.width = Math.ceil(cols * pitch); canvas.height = Math.ceil(R2 * pitch);
    const ctx = canvas.getContext('2d');
    const cov = [];
    for (let j = 0; j < R2; j++) for (let i = 0; i < cols; i++) {
      let sum = 0, n = 0;
      for (let y = j * S + 2; y < (j + 1) * S - 2; y += 2) for (let x = i * S + 2; x < (i + 1) * S - 2; x += 2) { sum += data[(y * off.width + x) * 4 + 3]; n++; }
      cov.push(sum / n / 255);
    }
    const rad = pitch * 0.40;
    const dot = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    // unlit panel dots
    ctx.fillStyle = o.off || 'rgba(255,255,255,.07)';
    for (let j = 0; j < R2; j++) for (let i = 0; i < cols; i++) dot((i + .5) * pitch, (j + .5) * pitch, rad * .9);
    // lit dots with bloom, colour from white (top) to lime (bottom)
    const mix = (a, b, t) => a.map((v, k) => Math.round(v + (b[k] - v) * t));
    const top = o.onTop || [255, 255, 255], bot = o.onBot || [151, 231, 99];
    for (const pass of [0, 1]) {
      for (let j = 0; j < R2; j++) {
        const t = Math.min(1, Math.max(0, (j - 1) / (rows - 1)));
        const c = mix(top, bot, Math.pow(t, 1.3));
        for (let i = 0; i < cols; i++) {
          const v = cov[j * cols + i];
          if (v < .38) continue;
          const k = v > .6 ? 1 : .55;
          if (pass === 0) { ctx.shadowColor = `rgba(${c[0]},${c[1]},${c[2]},.9)`; ctx.shadowBlur = pitch * 1.6; ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${.55 * k})`; dot((i + .5) * pitch, (j + .5) * pitch, rad); }
          else { ctx.shadowBlur = 0; ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${k})`; dot((i + .5) * pitch, (j + .5) * pitch, rad * .92);
                 ctx.fillStyle = `rgba(255,255,255,${.55 * k})`; dot((i + .42) * pitch, (j + .4) * pitch, rad * .35); }
        }
      }
    }
    canvas.style.width = canvas.width + 'px'; canvas.style.height = canvas.height + 'px';
    return { cols, rows: R2, pitch };
  }

  return { rng, dissolve, blocks, led };
})();
