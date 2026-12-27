// The graphics of Expedition. Every picture is drawn here in code, pixel by pixel, so there are no image files.
// A tile is 32 x 16 pixels. Light falls from the upper left. A sprite is { c: canvas, ax, ay }, where (ax, ay) is the
// pixel that stands on the middle of its tile.
window.Art = (function () {
  "use strict";
  const INK = "#1b1830";

  function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function random(seed) {
    let a = seed >>> 0;
    return function () { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function hash(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function noise(x, y) {
    const x0 = Math.floor(x), y0 = Math.floor(y), s = (t) => t * t * (3 - 2 * t), u = s(x - x0), v = s(y - y0);
    const a = hash(x0, y0), b = hash(x0 + 1, y0), c = hash(x0, y0 + 1), d = hash(x0 + 1, y0 + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function shade(hex, f) { // f < 0 darker (towards a cool blue), f > 0 lighter (towards a warm white)
    const c = rgb(hex), to = f < 0 ? [24, 20, 60] : [255, 250, 225], k = Math.abs(f);
    return "#" + c.map((v, i) => Math.round(v + (to[i] - v) * k).toString(16).padStart(2, "0")).join("");
  }
  // fills a polygon without soft edges
  function poly(g, pts, color) {
    let lo = Infinity, hi = -Infinity;
    pts.forEach((p) => { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); });
    for (let y = Math.floor(lo); y < Math.ceil(hi); y++) {
      const xs = [], cy = y + 0.5;
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if ((p[1] <= cy) !== (q[1] <= cy)) xs.push(p[0] + (cy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); });
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const a = Math.round(xs[i]), b = Math.round(xs[i + 1]);
        if (typeof color === "function") for (let x = a; x < b; x++) { const c = color(x, y); if (c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); } }
        else { g.fillStyle = color; g.fillRect(a, y, b - a, 1); }
      }
    }
  }
  function rect(g, x, y, w, h, color) { g.fillStyle = color; g.fillRect(x, y, w, h); }
  function line(g, x0, y0, x1, y1, color, thick) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), t = thick || 1;
    g.fillStyle = color;
    for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t);
  }
  // a round, leafy or stony lump with banded light
  function lump(g, cx, cy, rx, ry, ramp, rand, rough) {
    for (let y = Math.floor(-ry); y <= ry; y++) for (let x = Math.floor(-rx); x <= rx; x++) {
      const nx = (x + 0.5) / rx, ny = (y + 0.5) / ry, d = nx * nx + ny * ny;
      if (d > 1 - rand() * (rough || 0.18)) continue;
      const l = 0.5 - nx * 0.32 - ny * 0.52 + (rand() - 0.5) * 0.26;
      g.fillStyle = ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
      g.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1);
    }
  }
  function outline(c, color) {
    const g = c.getContext("2d"), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h).data;
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 200;
    g.fillStyle = color;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.fillRect(x, y, 1, 1);
  }
  function sprite(w, h, ax, ay, draw, edge) {
    const c = canvas(w, h), g = c.getContext("2d", { willReadFrequently: true });
    g.save(); draw(g); g.restore();
    if (edge !== false) outline(c, edge || INK);
    return { c: c, ax: ax, ay: ay };
  }
  // a point in tiles, seen from (ax, ay) = the middle of tile 0,0
  const at = (ax, ay) => (x, y, z) => [ax + (x - y) * 16, ay + (x + y) * 8 - (z || 0)];
  function box(g, P, x0, y0, x1, y1, z0, z1, color) {
    poly(g, [P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0)], shade(color, -0.14));
    poly(g, [P(x1, y1, z1), P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0)], shade(color, -0.34));
    poly(g, [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], shade(color, 0.14));
  }

  // ===== nature =====
  const GREEN = ["#1d4a45", "#2a6a4c", "#3f8b4f", "#63ab54", "#94c95f"];
  const TEAL = ["#17404a", "#1f5b57", "#2c7a63", "#47996c", "#74b97b"];
  const GOLD = ["#7a3b2e", "#a8552f", "#cf7d36", "#e8a746", "#f7d06b"];
  const PINK = ["#7b3a63", "#a8507d", "#d0709a", "#ec98b4", "#ffc6d0"];
  function leafTree(seed, ramp) {
    const r = random(seed);
    return sprite(58, 74, 29, 68, (g) => {
      poly(g, [[25, 40], [33, 40], [33, 63], [37, 69], [21, 69], [25, 63]], (x) => x < 28 ? "#a8744c" : x < 31 ? "#825339" : "#5d3a33");
      const k = [[29, 38, 20, 13], [15, 32, 12, 11], [43, 32, 12, 11], [22, 22, 14, 12], [37, 21, 13, 12], [29, 14, 13, 11]];
      k.forEach((b) => lump(g, b[0] + r() * 3 - 1.5, b[1] + r() * 3 - 1.5, b[2], b[3], ramp, r));
    }, "#142b33");
  }
  function pine(seed, ramp) {
    const r = random(seed);
    return sprite(46, 92, 23, 86, (g) => { g.translate(0, 10);
      poly(g, [[20, 60], [26, 60], [27, 77], [19, 77]], (x) => x < 22 ? "#96694a" : "#643f37");
      for (let t = 0; t < 5; t++) {
        const y = 62 - t * 13, w = 20 - t * 3.4;
        poly(g, [[23, y - 21], [23 + w, y], [23 + w * 0.5, y + 3], [23, y + 5], [23 - w * 0.5, y + 3], [23 - w, y]], (x, yy) => {
          const l = 0.62 - (x - 23) / w * 0.34 - (yy - y + 10) / 40 + (r() - 0.5) * 0.3;
          return ramp[Math.max(0, Math.min(4, Math.floor(l * 5)))];
        });
      }
    }, "#112630");
  }
  function birch(seed) {
    const r = random(seed);
    return sprite(44, 74, 22, 69, (g) => {
      poly(g, [[20, 30], [25, 30], [26, 70], [18, 70]], (x, y) => hash(x >> 1, y) > 0.86 ? "#4a4258" : x < 21 ? "#fff8ea" : x < 24 ? "#dfd8dc" : "#a9a2bd");
      [[22, 34, 15, 9], [13, 26, 10, 9], [31, 25, 10, 9], [22, 16, 13, 12]].forEach((b) => lump(g, b[0], b[1], b[2], b[3], ["#4c7a3f", "#6f9f45", "#94be50", "#bcd968", "#e2ee93"], r, 0.4));
    }, "#23383a");
  }
  function bush(seed, ramp, berry) {
    const r = random(seed);
    return sprite(32, 26, 16, 21, (g) => {
      [[10, 15, 8, 7], [22, 15, 8, 7], [16, 11, 9, 8]].forEach((b) => lump(g, b[0], b[1], b[2], b[3], ramp, r));
      if (berry) for (let i = 0; i < 9; i++) { const x = 7 + r() * 18, y = 7 + r() * 12; rect(g, x | 0, y | 0, 2, 2, berry); rect(g, x | 0, y | 0, 1, 1, "#fff3e0"); }
    }, "#142b33");
  }
  function rock(seed, size, high) {
    const r = random(seed), w = size, h = high;
    return sprite(w + 4, h + 10, (w + 4) / 2, h + 1, (g) => {
      const cx = (w + 4) / 2, b = h + 6, p = [[2, b - 6], [4, b - h * 0.55], [cx - w * 0.18, 3], [cx + w * 0.22, 2 + r() * 3], [w + 1, b - h * 0.5], [w + 1, b - 5], [cx, b]];
      poly(g, p, (x, y) => (x < cx - 1 + (y - 4) * 0.12 ? "#8b8aa8" : "#605e84"));
      poly(g, [[4, b - h * 0.55], [cx - w * 0.18, 3], [cx + w * 0.22, 3], [w + 1, b - h * 0.5], [cx, b - h * 0.36]], (x, y) => noise(x / 4, y / 3) > 0.55 ? "#83ad62" : "#b3b1c6");
      for (let i = 0; i < w / 2; i++) rect(g, 4 + r() * (w - 6) | 0, b - 4 - r() * h * 0.4 | 0, 2, 1, "#514e75");
    });
  }
  function cliff(seed) { // fills a whole tile, so that a row of them is a wall
    return sprite(36, 50, 18, 40, (g) => {
      const P = at(18, 40), h = 20 + (hash(seed, 3) * 8 | 0);
      const tex = (a, b, c) => (x, y) => { const n = noise(x / 5 + seed * 7, y / 3); return n > 0.62 ? a : n < 0.3 ? c : b; };
      poly(g, [P(-0.5, 0.5, h), P(0.5, 0.5, h), P(0.5, 0.5, -7), P(-0.5, 0.5, -7)], tex("#9492b0", "#807e9e", "#66648a"));
      poly(g, [P(0.5, 0.5, h), P(0.5, -0.5, h), P(0.5, -0.5, -7), P(0.5, 0.5, -7)], tex("#6b698f", "#5a5880", "#47456c"));
      poly(g, [P(-0.5, -0.5, h), P(0.5, -0.5, h), P(0.5, 0.5, h), P(-0.5, 0.5, h)], tex("#9cc46a", "#7fae5b", "#64944f"));
    }, false);
  }
  function flowers(seed, color) {
    const r = random(seed);
    return sprite(28, 18, 14, 11, (g) => {
      for (let i = 0; i < 6; i++) {
        const x = 3 + r() * 20 | 0, y = 3 + r() * 9 | 0;
        rect(g, x + 1, y + 2, 1, 3, "#3f8b4f"); rect(g, x, y, 3, 1, color); rect(g, x + 1, y - 1, 1, 3, color); rect(g, x + 1, y, 1, 1, "#fff2a8");
      }
    }, false);
  }
  function mushroom(glow) {
    return sprite(20, 20, 10, 15, (g) => {
      [[6, 9, 5], [13, 12, 4]].forEach((m) => {
        rect(g, m[0] - 1, m[1], 3, 5, "#f3e6d2"); rect(g, m[0] + 1, m[1], 1, 5, "#c9b4b4");
        poly(g, [[m[0] - m[2], m[1] + 1], [m[0] - m[2] + 2, m[1] - 4], [m[0] + m[2] - 1, m[1] - 4], [m[0] + m[2] + 1, m[1] + 1]], glow ? "#5fe0d0" : "#d9484f");
        rect(g, m[0] - 2, m[1] - 3, 2, 1, "#ffffff"); rect(g, m[0] + 2, m[1] - 1, 1, 1, "#ffffff");
      });
    });
  }
  const reeds = (seed) => sprite(20, 28, 10, 22, (g) => { const r = random(seed); for (let i = 0; i < 6; i++) { const x = 3 + i * 2.6 | 0, h = 10 + r() * 10 | 0; line(g, x, 24, x + (r() * 4 - 2), 24 - h, i % 2 ? "#5f9a56" : "#3e7a50"); if (i % 2) rect(g, x, 22 - h, 2, 5, "#7a4b35"); } }, false);
  const lily = () => sprite(18, 10, 9, 5, (g) => { poly(g, [[1, 5], [6, 1], [13, 1], [17, 5], [12, 9], [5, 9]], "#4f9c62"); rect(g, 8, 5, 6, 1, "#377a55"); rect(g, 5, 3, 3, 2, "#ffc6d0"); rect(g, 6, 2, 1, 1, "#ffffff"); }, false);
  const stump = () => sprite(24, 20, 12, 14, (g) => { rect(g, 4, 6, 16, 9, "#825339"); rect(g, 4, 6, 5, 9, "#a8744c"); lump(g, 12, 6, 8, 4, ["#c99a62", "#e2bd80"], random(4), 0); line(g, 9, 6, 14, 6, "#a8744c"); rect(g, 2, 14, 4, 2, "#825339"); rect(g, 18, 14, 4, 2, "#5d3a33"); });

  // ===== things people have built =====
  function lamp(on) {
    return sprite(22, 50, 11, 45, (g) => {
      rect(g, 7, 43, 8, 3, "#4a4668"); rect(g, 8, 42, 5, 1, "#6d6990");
      rect(g, 10, 16, 3, 27, "#57537a"); rect(g, 10, 16, 1, 27, "#8480a5");
      rect(g, 6, 4, 11, 13, on ? "#ffd866" : "#39406a"); rect(g, 8, 6, 5, 8, on ? "#fff7cf" : "#4c5580");
      rect(g, 5, 3, 13, 2, "#57537a"); rect(g, 8, 1, 7, 2, "#57537a"); rect(g, 5, 16, 13, 2, "#57537a"); rect(g, 11, 5, 1, 11, "#57537a");
    });
  }
  const mound = () => sprite(26, 16, 13, 10, (g) => { lump(g, 13, 9, 11, 5, ["#4a3a4a", "#6b4d45", "#8b6650"], random(9)); rect(g, 11, 3, 4, 4, "#57537a"); rect(g, 12, 4, 2, 2, "#4c5580"); });
  function campfire(f) {
    return sprite(32, 38, 16, 29, (g) => {
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; lump(g, 16 + Math.cos(a) * 11, 29 + Math.sin(a) * 5, 3, 2.4, ["#605e84", "#8b8aa8", "#b3b1c6"], random(i), 0); }
      line(g, 9, 29, 22, 24, "#825339", 3); line(g, 10, 24, 22, 29, "#5d3a33", 3);
      const h = [16, 19, 15, 18][f], s = [0, 1, 2, -1][f];
      poly(g, [[9, 27], [11, 18], [15 + s, 27 - h], [19, 17], [23, 26], [16, 30]], "#f0703a");
      poly(g, [[12, 27], [13, 20], [16 + s, 30 - h], [19, 21], [20, 27], [16, 29]], "#ffb73d"); poly(g, [[14, 28], [16, 22], [18, 27], [16, 29]], "#fff1b0");
    }, false);
  }
  const tent = () => sprite(92, 66, 46, 44, (g) => {
    const P = at(46, 44), a = P(-1.2, 1, 0), b = P(1.2, 1, 0), c = P(1.2, -1, 0), t0 = P(-1.2, 0, 34), t1 = P(1.2, 0, 34);
    poly(g, [a, b, t1, t0], (x, y) => (((x + y * 0.25) | 0) % 14 < 7 ? "#f2dfb8" : "#e07a5a"));
    poly(g, [b, c, t1], "#b9524d"); poly(g, [P(1.2, 0.55, 0), P(1.2, -0.45, 0), P(1.2, 0.02, 28)], "#3a2b4a");
    line(g, t0[0], t0[1], t1[0], t1[1], "#fff3da", 2);
  });
  function house(opt) { // a cottage: the ridge runs along x, the door is on the lower left wall
    const W = opt.w, D = opt.d, H = opt.h || 30, R = opt.r || 26, w = (W + D) * 16 + 24, ax = D * 16 + 12, ay = H + R + 26 + 8;
    const make = (lit) => sprite(w, ay + (W + D) * 8 + 6, ax - 0, ay, (g) => {
      const P = at(ax, ay), x0 = -0.4, y0 = -0.4, x1 = W - 0.6, y1 = D - 0.6, ym = (y0 + y1) / 2, wall = opt.wall, o = 0.28;
      const plank = (c) => (x, y) => (y % 5 === 0 ? shade(c, -0.18) : hash(x >> 3, y / 5 | 0) > 0.86 ? shade(c, -0.08) : c);
      poly(g, [P(x0, y1, H), P(x1, y1, H), P(x1, y1, 0), P(x0, y1, 0)], plank(wall));
      poly(g, [P(x1, y1, H), P(x1, ym, H + R), P(x1, y0, H), P(x1, y0, 0), P(x1, y1, 0)], plank(shade(wall, -0.28)));
      poly(g, [P(x0, y1, 5), P(x1, y1, 5), P(x1, y1, 0), P(x0, y1, 0)], "#8b8aa8"); poly(g, [P(x1, y1, 5), P(x1, y0, 5), P(x1, y0, 0), P(x1, y1, 0)], "#605e84");
      const win = (a, b, side) => { const q = side ? (u, z) => P(x1, u, z) : (u, z) => P(u, y1, z);
        poly(g, [q(a - 0.07, 24), q(b + 0.07, 24), q(b + 0.07, 9), q(a - 0.07, 9)], "#fff3da"); poly(g, [q(a, 22), q(b, 22), q(b, 11), q(a, 11)], lit ? "#ffd35c" : "#343a63");
        const m = (a + b) / 2, s = q(m, 22), e = q(m, 11); line(g, s[0], s[1], e[0], e[1], "#fff3da"); const l = q(a, 17), n = q(b, 17); line(g, l[0], l[1], n[0], n[1], "#fff3da"); };
      const door = W * 0.5 - 0.5;
      poly(g, [P(door - 0.08, y1, 25), P(door + 0.75, y1, 25), P(door + 0.75, y1, 0), P(door - 0.08, y1, 0)], "#fff3da");
      poly(g, [P(door, y1, 23), P(door + 0.67, y1, 23), P(door + 0.67, y1, 1), P(door, y1, 1)], opt.door); const k = P(door + 0.55, y1, 11); rect(g, k[0] | 0, k[1] | 0, 2, 2, "#ffd866");
      win(x0 + 0.25, x0 + 0.85); if (W > 3) win(x1 - 0.85, x1 - 0.25); win(ym - 0.35, ym + 0.35, true);
      const tile = (c) => (x, y) => ((y + (x >> 1)) % 5 === 0 ? shade(c, -0.2) : hash(x >> 2, (y + (x >> 1)) / 5 | 0) > 0.8 ? shade(c, 0.12) : c);
      const c0 = P(x1 - 0.8, ym, H + R - 10); box(g, at(c0[0], c0[1]), -0.22, -0.22, 0.22, 0.22, 0, 22, "#a7788a");
      poly(g, [P(x0 - o, y1 + o, H - 5), P(x1 + o, y1 + o, H - 5), P(x1 + o, ym, H + R), P(x0 - o, ym, H + R)], tile(opt.roof));
      poly(g, [P(x1 + o, y1 + o, H - 5), P(x1 + o, ym, H + R), P(x1 + o, ym, H + R - 4), P(x1 + o, y1 + o, H - 9)], shade(opt.roof, -0.35)); poly(g, [P(x1 + o, ym, H + R), P(x1 + o, y0 - o, H - 5), P(x1 + o, y0 - o, H - 9), P(x1 + o, ym, H + R - 4)], shade(opt.roof, -0.45));
    });
    return { off: make(false), on: make(true) };
  }
  function lighthouse(on) {
    return sprite(76, 168, 38, 150, (g) => {
      const r = random(77), ring = (y, w, a, b, c) => { for (let x = -w; x < w; x++) { const n = (x + 0.5) / w; rect(g, 38 + x, Math.round(y + Math.sqrt(1 - n * n) * w * 0.38), 1, 2, n < -0.45 ? a : n < 0.4 ? b : c); } };
      [[14, 148, 12, 9], [60, 148, 12, 9], [38, 154, 18, 10], [26, 153, 12, 9], [51, 153, 12, 9]].forEach((b) => lump(g, b[0], b[1], b[2], b[3], ["#47456c", "#605e84", "#8b8aa8", "#b3b1c6"], r));
      for (let y = 142; y >= 50; y--) { const w = Math.round(12 + (y - 50) / 92 * 9), red = Math.floor((142 - y) / 19) % 2 === 1; ring(y, w, red ? "#f0776a" : "#fffaf0", red ? "#d9534f" : "#eadfe0", red ? "#983a55" : "#ab9fc0"); }
      rect(g, 33, 130, 9, 19, "#7a4b35"); rect(g, 35, 132, 6, 16, "#a8663f"); [110, 84].forEach((y) => { rect(g, 35, y, 6, 9, "#4b4570"); rect(g, 36, y + 1, 4, 7, on ? "#ffd35c" : "#2c3157"); });
      for (let y = 50; y > 45; y--) ring(y, 17, "#8480a5", "#57537a", "#3b3760");
      for (let y = 45; y > 24; y--) ring(y, 10, on ? "#fffbe0" : "#5b6592", on ? "#ffe27a" : "#3f4774", on ? "#ffb73d" : "#2c3157");
      [28, 34, 42, 48].forEach((x) => rect(g, x, 27, 1, 21, "#57537a")); for (let x = 22; x < 56; x += 4) rect(g, x, 40, 1, 11, "#57537a"); rect(g, 21, 39, 34, 1, "#8480a5");
      for (let y = 25; y > 11; y--) ring(y, Math.max(1, Math.round((y - 9) * 0.86)), "#f0776a", "#c9474c", "#87304f"); rect(g, 37, 4, 2, 10, "#ffd866");
    });
  }
  const signpost = () => sprite(30, 34, 15, 29, (g) => { rect(g, 13, 8, 4, 22, "#825339"); rect(g, 13, 8, 1, 22, "#a8744c"); poly(g, [[3, 5], [23, 5], [28, 10], [23, 15], [3, 15]], "#e2bd80"); rect(g, 3, 13, 20, 2, "#b98a58"); [7, 12, 17].forEach((x) => rect(g, x, 9, 4, 1, "#825339")); });
  const crate = () => sprite(30, 32, 15, 23, (g) => { const P = at(15, 23); box(g, P, -0.38, -0.38, 0.38, 0.38, 0, 15, "#c08a55"); const l = [P(-0.38, 0.38, 13), P(0.38, 0.38, 2), P(0.38, 0.38, 13), P(0.38, -0.38, 2)]; line(g, l[0][0], l[0][1], l[1][0], l[1][1], "#7a4b35"); line(g, l[2][0], l[2][1], l[3][0] - 1, l[3][1], "#5d3a33"); });
  const barrel = () => sprite(22, 28, 11, 22, (g) => { for (let y = 5; y < 24; y++) { const w = 7 + (y > 8 && y < 20 ? 1 : 0); for (let x = -w; x < w; x++) rect(g, 11 + x, y, 1, 1, y === 9 || y === 19 ? "#57537a" : x < -3 ? "#c08a55" : x < 3 ? "#a06c45" : "#6d4438"); } lump(g, 11, 5, 7, 3, ["#7a4b35", "#5fa8d8"], random(2), 0); });
  function crystal(on, hue) {
    const c = hue === "gul" ? ["#8a5a2e", "#e8a746", "#ffe27a", "#fffbe0"] : ["#5b3a8a", "#a45fd0", "#e29aff", "#fff0ff"], d = ["#2f3157", "#4a4d78", "#676b98", "#8a8fb8"], p = on ? c : d;
    return sprite(32, 46, 16, 38, (g) => {
      lump(g, 16, 37, 13, 6, ["#47456c", "#605e84", "#8b8aa8"], random(6), 0.1);
      const shard = (x, y, w, h) => { poly(g, [[x - w, y], [x - w, y - h * 0.65], [x, y - h], [x, y + 2]], p[2]); poly(g, [[x, y + 2], [x, y - h], [x + w, y - h * 0.65], [x + w, y]], p[1]); line(g, x - w + 2, y - h * 0.6, x - w + 2, y - 5, p[3]); };
      shard(8, 36, 4, 16); shard(24, 36, 4, 19); shard(16, 38, 6, 33);
    });
  }
  function caster(on) { // the machine that throws light
    return sprite(34, 46, 17, 36, (g) => {
      const P = at(17, 36); box(g, P, -0.42, -0.42, 0.42, 0.42, 0, 9, "#8b8aa8"); box(g, P, -0.24, -0.24, 0.24, 0.24, 9, 18, "#57537a");
      lump(g, 17, 13, 9, 9, ["#8a4d3a", "#c9803f", "#f0b552", "#ffe6a0"], random(3), 0); lump(g, 18, 13, 5, 5, on ? ["#5fe0d0", "#c5fff2", "#ffffff"] : ["#23305a", "#2f4274", "#4a6396"], random(3), 0);
    });
  }
  const mirror = (color) => sprite(28, 42, 14, 34, (g) => { const P = at(14, 34); box(g, P, -0.36, -0.36, 0.36, 0.36, 0, 7, "#8b8aa8"); rect(g, 12, 18, 4, 12, "#57537a"); lump(g, 14, 12, 9, 10, ["#8a4d3a", "#c9803f", "#f0b552"], random(3), 0); lump(g, 14, 12, 6, 7, [shade(color, -0.3), color, shade(color, 0.6)], random(3), 0); });
  const lens = () => sprite(26, 34, 13, 27, (g) => { rect(g, 7, 25, 12, 4, "#57537a"); rect(g, 11, 20, 4, 6, "#8480a5"); lump(g, 13, 11, 9, 10, ["#c9803f", "#f0b552", "#ffe6a0"], random(1), 0); lump(g, 13, 11, 6, 7, ["#8fd8ff", "#d8f6ff", "#ffffff"], random(1), 0); });
  const thorns = (seed) => sprite(40, 48, 20, 38, (g) => { const r = random(seed); [[11, 32, 10, 9], [28, 32, 10, 9], [20, 26, 12, 12], [20, 15, 9, 10]].forEach((b) => lump(g, b[0], b[1], b[2], b[3], ["#2a1d46", "#43285e", "#603a7a", "#825096"], r, 0.4)); for (let i = 0; i < 16; i++) { const x = 5 + r() * 30 | 0, y = 8 + r() * 30 | 0; rect(g, x, y, 1, 3, "#c9a7dd"); rect(g, x, y, 2, 1, "#f1ddff"); } });
  // furniture for the camp
  const F = {
    lykta: () => lamp(true),
    matta: () => sprite(68, 38, 34, 18, (g) => { const P = at(34, 18), q = (s) => [P(-s, -s), P(s, -s), P(s, s), P(-s, s)]; poly(g, q(0.95), "#c9474c"); poly(g, q(0.8), "#ffe0a0"); poly(g, q(0.7), "#3d6fae"); poly(g, q(0.4), "#ffe0a0"); poly(g, q(0.28), "#c9474c"); }, "#4a1f3a"),
    bank: () => sprite(56, 44, 28, 28, (g) => { const P = at(28, 28); box(g, P, -0.8, -0.3, -0.6, 0.3, 0, 8, "#825339"); box(g, P, 0.6, -0.3, 0.8, 0.3, 0, 8, "#825339"); box(g, P, -0.9, -0.36, 0.9, -0.22, 8, 21, "#c08a55"); box(g, P, -0.9, -0.36, 0.9, 0.36, 8, 11, "#d9a56a"); }),
    kristall: () => crystal(true),
    teleskop: () => sprite(34, 48, 15, 41, (g) => { line(g, 15, 24, 7, 42, "#825339", 2); line(g, 16, 24, 24, 42, "#5d3a33", 2); line(g, 15, 24, 15, 44, "#a8744c", 2); line(g, 6, 25, 25, 11, "#c9803f", 6); line(g, 6, 24, 25, 10, "#ffe6a0", 2); line(g, 25, 9, 29, 7, "#57537a", 8); }),
    blomma: () => sprite(24, 38, 12, 31, (g) => { poly(g, [[5, 21], [19, 21], [17, 33], [7, 33]], (x) => x < 11 ? "#f0936a" : "#c9604f"); [[12, 12, 8, 8], [7, 16, 5, 5], [17, 16, 5, 5]].forEach((b) => lump(g, b[0], b[1], b[2], b[3], GREEN, random(5))); [[9, 9], [15, 11], [12, 5], [6, 15]].forEach((p) => { rect(g, p[0], p[1], 3, 3, "#ffc6d0"); rect(g, p[0] + 1, p[1] + 1, 1, 1, "#ffd866"); }); }),
    burk: () => sprite(20, 28, 10, 22, (g) => { rect(g, 4, 6, 12, 17, "#5f8f9c"); rect(g, 5, 7, 10, 15, "#2d5a63"); [[7, 10], [12, 13], [8, 17], [12, 19], [10, 8]].forEach((p) => rect(g, p[0], p[1], 2, 2, "#f4ff9a")); rect(g, 5, 3, 10, 3, "#c08a55"); rect(g, 5, 8, 1, 10, "#c5fff2"); })
  };

  // ===== people and pets =====
  // look = { skin, hair, style (0 short, 1 long, 2 bun, 3 curls), top, legs, hat, beard }
  // Returns front and back pictures, each with a standing frame and four walking frames. They face right; the game mirrors them for left.
  function person(look) {
    const S = look.skin, Hc = look.hair, T = look.top, L = look.legs, dk = (c, f) => shade(c, -(f || 0.25)), sh = "#3a2f4e";
    const draw = (back, f) => sprite(30, 62, 15, 56, (g) => { g.translate(0, 10);
      const step = [[0, 0], [3, -2], [1, 0], [-2, 3], [0, 1]][f], bob = f === 1 || f === 3 ? 1 : 0, y = bob;
      const leg = (x, o, c) => { const lift = o > 1 ? 1 : 0; poly(g, [[x, 33 + y], [x + 5, 33 + y], [x + 5 + o * 0.8, 44 - lift], [x + o * 0.8, 44 - lift]], c); rect(g, x + Math.round(o * 0.8) - (back ? 0 : 0), 44 - lift, back ? 5 : 6, 3, sh); };
      leg(9, step[1], dk(L, 0.12)); leg(14, step[0], L);
      const sw = [0, 2, 0, -2, 0][f];
      const arm = (x, s, c, hand) => { poly(g, [[x, 22 + y], [x + 4, 22 + y], [x + 4 + s, 31 + y], [x + s, 31 + y]], c); rect(g, x + s, 31 + y, 4, 3, hand); };
      if (back) arm(20, sw, dk(T, 0.3), dk(S)); else arm(5, -sw, dk(T, 0.05), S);
      poly(g, [[8, 21 + y], [20, 21 + y], [21, 24 + y], [20, 35 + y], [8, 35 + y], [7, 24 + y]], (x) => x < 11 ? shade(T, 0.18) : x < 17 ? T : dk(T, 0.18));
      if (!back) { rect(g, 14, 21 + y, 4, 2, S); if (look.apron) { rect(g, 11, 25 + y, 8, 10, "#f2dfb8"); rect(g, 11, 25 + y, 8, 1, "#c9a77a"); } } else if (look.pack) { rect(g, 9, 23 + y, 9, 10, "#c9604f"); rect(g, 9, 23 + y, 9, 3, "#f0936a"); rect(g, 13, 27 + y, 2, 2, "#ffd866"); }
      if (back) arm(5, -sw, T, S); else arm(19, sw, dk(T, 0.2), S);
      // head
      const hy = 5 + y;
      poly(g, [[8, hy + 1], [10, hy], [20, hy], [22, hy + 2], [22, hy + 12], [20, hy + 15], [11, hy + 15], [8, hy + 12]], (x) => x < 11 ? dk(S, 0.14) : S);
      if (!back) {
        rect(g, 14, hy + 7, 2, 3, "#2a2140"); rect(g, 19, hy + 7, 2, 3, "#2a2140"); rect(g, 14, hy + 7, 1, 1, "#ffffff"); rect(g, 19, hy + 7, 1, 1, "#ffffff");
        rect(g, 12, hy + 10, 2, 2, shade(S === "#6b4231" ? "#a0583f" : "#f08a80", 0.1)); rect(g, 21, hy + 10, 1, 2, "#f0a090"); rect(g, 16, hy + 12, 3, 1, "#8f3f4a");
        if (look.beard) { poly(g, [[10, hy + 9], [13, hy + 11], [22, hy + 11], [22, hy + 15], [19, hy + 19], [12, hy + 17]], look.beard); rect(g, 16, hy + 12, 4, 1, "#8f3f4a"); }
        if (look.glasses) { rect(g, 12, hy + 6, 5, 5, "#f0b552"); rect(g, 18, hy + 6, 4, 5, "#f0b552"); rect(g, 13, hy + 7, 3, 3, "#8fd8ff"); rect(g, 19, hy + 7, 3, 3, "#8fd8ff"); }
      }
      const hl = shade(Hc, 0.22), hd = dk(Hc, 0.25), hair = (x, yy) => x < 11 ? hd : (yy === hy + 1 || yy === hy) && x > 11 && x < 18 ? hl : Hc;
      if (back) poly(g, [[7, hy + 1], [10, hy - 2], [20, hy - 2], [23, hy + 2], [23, hy + 11], [20, hy + 14], [10, hy + 14], [7, hy + 11]], hair);
      else poly(g, [[7, hy + 1], [10, hy - 2], [20, hy - 2], [23, hy + 1], [23, hy + 5], [20, hy + 4], [16, hy + 5], [12, hy + 4], [11, hy + 9], [8, hy + 11], [7, hy + 9]], hair);
      if (look.style === 1) { if (back) poly(g, [[7, hy + 8], [23, hy + 8], [22, hy + 22], [8, hy + 22]], hair); else poly(g, [[6, hy + 3], [11, hy + 5], [11, hy + 14], [9, hy + 21], [5, hy + 20]], hair); }
      if (look.style === 2) lump(g, back ? 15 : 10, hy - 3, 5, 5, [hd, Hc, hl], random(2), 0);
      if (look.style === 3) [[8, 3], [11, -1], [15, -2], [20, -1], [22, 3], [7, 8]].concat(back ? [[22, 9], [12, 12], [18, 12], [15, 6]] : []).forEach((p) => lump(g, p[0], hy + p[1], 4, 4, [hd, Hc, Hc, hl], random(p[0]), 0.1));
      if (look.hat === "hjalm") { poly(g, [[6, hy + 3], [8, hy - 3], [13, hy - 6], [18, hy - 6], [22, hy - 3], [24, hy + 3]], (x) => x < 11 ? "#c98a2e" : x < 18 ? "#ffd24a" : "#eab038"); rect(g, 5, hy + 2, 20, 2, "#d99a30"); }
      if (look.hat === "keps") { poly(g, [[7, hy + 2], [8, hy - 4], [21, hy - 4], [23, hy + 2]], "#fffaf0"); rect(g, 7, hy + 1, 16, 2, "#26365f"); if (!back) { rect(g, 14, hy + 3, 11, 2, "#1b2547"); rect(g, 17, hy - 3, 3, 3, "#ffd866"); } }
      if (look.hat === "luva") { poly(g, [[6, hy + 4], [7, hy - 2], [12, hy - 7], [18, hy - 7], [23, hy - 2], [24, hy + 4]], (x, yy) => (yy % 3 ? "#d9534f" : "#b63f4e")); rect(g, 6, hy + 3, 18, 3, "#fff3da"); lump(g, 15, hy - 8, 3, 3, ["#d9c9b8", "#ffffff"], random(1), 0); }
      if (look.hat === "sjal") { poly(g, [[6, hy + 14], [6, hy + 1], [10, hy - 3], [20, hy - 3], [24, hy + 1], [24, hy + 4], [12, hy + 4], [11, hy + 14], [14, hy + 17], [8, hy + 18]], (x, yy) => ((x + yy) % 6 < 2 ? "#ffd866" : "#5b4a9c")); if (back) poly(g, [[7, hy + 2], [23, hy + 2], [22, hy + 15], [8, hy + 15]], (x, yy) => ((x + yy) % 6 < 2 ? "#ffd866" : "#5b4a9c")); }
    });
    return { front: [0, 1, 2, 3, 4].map((f) => draw(false, f)), back: [0, 1, 2, 3, 4].map((f) => draw(true, f)) };
  }
  function pet(coat) { // a small four legged friend that faces right
    const A = coat.a, B = coat.b, D = shade(A, -0.3);
    const draw = (back, f) => sprite(36, 30, 18, 24, (g) => {
      const s = [[0, 0], [2, -1], [0, 1], [-1, 2], [0, 0]][f], y = f % 2;
      [[8, 21, s[1]], [12, 24, s[0]], [20, 23, s[1]], [23, 25, s[0]]].forEach((l, i) => rect(g, l[0] + l[2], 17, 3, l[1] - 17 + 1, i % 2 ? coat.foot || A : D));
      if (coat.tail === "yvig") { lump(g, 6, 12 + y, 6, 5, [D, A, shade(A, 0.15)], random(2), 0.1); lump(g, 3, 9 + y, 3, 3, [B, "#ffffff"], random(2), 0); } else { line(g, 7, 14 + y, 3, 5 + y, A, 3); rect(g, 2, 4 + y, 3, 3, B); }
      lump(g, 15, 15 + y, 10, 6, [D, D, A, A, shade(A, 0.18)], random(1), 0);
      const h = back ? 6 : 9; if (!back) lump(g, 19, 17 + y, 4, 3, [B], random(1), 0);
      poly(g, [[19, h + y], [20, h - 7 + y], [24, h - 2 + y]], A); poly(g, [[25, h - 2 + y], [29, h - 7 + y], [30, h + y]], A); if (!back) { rect(g, 20, h - 3 + y, 2, 2, "#f0a090"); rect(g, 27, h - 3 + y, 2, 2, "#f0a090"); }
      lump(g, 25, h + 3 + y, 7, 6, [D, A, A, A, shade(A, 0.15)], random(1), 0);
      if (!back) { lump(g, 28, h + 6 + y, 4, 3, [B], random(1), 0); rect(g, 23, h + 2 + y, 2, 3, "#2a2140"); rect(g, 29, h + 2 + y, 2, 3, "#2a2140"); rect(g, 23, h + 2 + y, 1, 1, "#ffffff"); rect(g, 29, h + 2 + y, 1, 1, "#ffffff"); rect(g, 29, h + 5 + y, 3, 2, "#2a2140"); }
    });
    return { front: [0, 1, 2, 3, 4].map((f) => draw(false, f)), back: [0, 1, 2, 3, 4].map((f) => draw(true, f)) };
  }

  // ===== the meadow =====
  function appleTree(seed) {
    const t = leafTree(seed, GREEN), g = t.c.getContext("2d"), r = random(seed + 50);
    for (let i = 0; i < 9; i++) { const x = 14 + r() * 28 | 0, y = 10 + r() * 28 | 0; rect(g, x, y, 3, 3, "#d9484f"); rect(g, x, y, 1, 1, "#ffc6d0"); }
    return t;
  }
  function stepStone(seed, number, color) { // a flat stone in the water with a small number plate
    return sprite(34, 24, 17, 12, (g) => {
      lump(g, 17, 14, 12, 6, ["#514e75", "#6f6d92", "#9a98b4", "#bdbccd", "#d6d5e0"], random(seed), 0.06);
      const t = String(number), w = t.length * 5 + 3, x0 = Math.round(17 - w / 2); rect(g, x0 - 1, 3, w + 2, 15, "#1b1830"); rect(g, x0, 4, w, 13, color); rect(g, x0, 4, w, 1, shade(color, 0.6)); rect(g, x0, 16, w, 1, shade(color, -0.3));
      t.split("").forEach((ch, n) => FONT[ch].forEach((row, r) => row.split("").forEach((b, q) => { if (b === "1") rect(g, x0 + 2 + n * 5 + q, 6 + r * 2, 1, 2, "#221a3a"); })));
    });
  }
  function millTower(g, on) {
    poly(g, [[37, 62], [73, 62], [82, 140], [55, 150], [28, 140]], (x, y) => { const n = (x - 55) / (18 + (y - 62) * 0.11); return y % 9 === 0 ? (n < 0.3 ? "#d9cdc4" : "#a89cb4") : n < -0.45 ? "#fffaf0" : n < 0.3 ? "#f0e6dc" : "#b9adc0"; });
    poly(g, [[28, 136], [55, 146], [82, 136], [82, 142], [55, 152], [28, 142]], "#807e9e");
    rect(g, 47, 122, 14, 25, "#fff3da"); rect(g, 49, 124, 10, 23, "#8a4d3a"); rect(g, 56, 135, 2, 2, "#ffd866");
    [[50, 98], [51, 78]].forEach((w) => { rect(g, w[0] - 1, w[1] - 1, 10, 11, "#8a4d3a"); rect(g, w[0], w[1], 8, 9, on ? "#ffd35c" : "#4a5a8a"); rect(g, w[0] + 3, w[1], 1, 9, "#fff3da"); });
    poly(g, [[33, 64], [38, 46], [55, 36], [72, 46], [77, 64], [55, 70]], (x, y) => (y + (x >> 2)) % 5 === 0 ? "#a63f49" : x < 48 ? "#ec7a68" : x < 62 ? "#d9534f" : "#a63f49");
  }
  function windmill(turn, on) { // turn 0..1 is a quarter of a turn, after which the four sails look the same again
    return sprite(112, 160, 56, 144, (g) => {
      millTower(g, on); const cx = 52, cy = 58;
      for (let i = 0; i < 4; i++) {
        const a = (i + turn) * Math.PI / 2 + 0.5, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, P = (l, s) => [cx + ux * l + nx * s, cy + uy * l + ny * s];
        poly(g, [P(12, 1), P(49, 1), P(49, 12), P(12, 9)], (x, y) => (x + y) % 6 === 0 ? "#d9b98a" : "#fff6dc"); const e = P(50, 0); line(g, cx, cy, e[0], e[1], "#825339", 2);
        [20, 30, 40].forEach((l) => { const p = P(l, 1), q = P(l, 10); line(g, p[0], p[1], q[0], q[1], "#b98a58"); });
      }
      rect(g, cx - 3, cy - 3, 7, 7, "#57537a"); rect(g, cx - 1, cy - 1, 3, 3, "#ffd866");
    });
  }
  const hay = () => sprite(38, 34, 19, 25, (g) => { const P = at(19, 25); box(g, P, -0.42, -0.34, 0.42, 0.34, 0, 14, "#e8b84f"); const r = random(8); for (let i = 0; i < 34; i++) rect(g, 6 + r() * 26 | 0, 10 + r() * 18 | 0, 2, 1, i % 2 ? "#c98a2e" : "#ffe08a"); [-0.18, 0.18].forEach((u) => { const a = P(u, 0.34, 14), b = P(u, 0.34, 0), c = P(u, -0.34, 14); line(g, a[0], a[1], b[0], b[1], "#a8503f"); line(g, a[0], a[1], c[0], c[1], "#a8503f"); }); });
  const hive = () => sprite(24, 34, 12, 28, (g) => { rect(g, 5, 26, 2, 5, "#5d3a33"); rect(g, 17, 26, 2, 5, "#5d3a33"); rect(g, 3, 24, 18, 3, "#825339"); for (let y = 6; y < 24; y++) { const w = Math.round(8 * Math.sqrt(1 - Math.pow((y - 22) / 18, 2))); for (let x = -w; x < w; x++) rect(g, 12 + x, y, 1, 1, y % 4 === 0 ? "#b9782e" : x < -3 ? "#ffe08a" : x < 4 ? "#f0b552" : "#c98a2e"); } rect(g, 10, 18, 4, 4, "#4a2f2c"); });
  const scarecrow = () => sprite(44, 58, 22, 52, (g) => { rect(g, 21, 20, 3, 34, "#825339"); rect(g, 5, 24, 34, 3, "#a8744c"); poly(g, [[13, 22], [31, 22], [33, 42], [11, 42]], (x, y) => (x >> 2) % 3 === 0 || (y >> 2) % 3 === 0 ? "#b63f4e" : "#d9534f"); poly(g, [[7, 22], [14, 22], [14, 29], [7, 29]], "#d9534f"); poly(g, [[30, 22], [37, 22], [37, 29], [30, 29]], "#a63f49"); [[4, 24], [37, 24], [13, 41], [20, 42], [27, 41]].forEach((p) => rect(g, p[0], p[1], 3, 4, "#f0b552")); lump(g, 22, 14, 7, 7, ["#c9a77a", "#f2dfb8"], random(2), 0); rect(g, 19, 13, 2, 2, "#2a2140"); rect(g, 24, 13, 2, 2, "#2a2140"); rect(g, 20, 17, 5, 1, "#8f3f4a"); poly(g, [[10, 9], [34, 9], [29, 7], [27, 1], [17, 1], [15, 7]], "#c98a2e"); rect(g, 15, 6, 14, 2, "#3d6fae"); });
  const wheat = (seed) => sprite(30, 30, 15, 22, (g) => { const r = random(seed); for (let i = 0; i < 9; i++) { const x = 3 + r() * 23 | 0, h = 12 + r() * 7 | 0, y = 18 + r() * 8 | 0; line(g, x, y, x + 1, y - h, i % 2 ? "#c98a2e" : "#a8742e"); rect(g, x, y - h - 4, 3, 6, i % 2 ? "#ffd866" : "#e8b84f"); rect(g, x, y - h - 4, 1, 6, "#ffe9a8"); } }, false);
  const post = () => sprite(16, 34, 8, 28, (g) => { rect(g, 6, 6, 5, 24, "#a8744c"); rect(g, 6, 6, 2, 24, "#d9a56a"); poly(g, [[5, 7], [8, 2], [12, 7]], "#d9534f"); });
  // a metre of fence; along x (towards the lower right) or along y
  const fence = (alongX) => sprite(38, 38, 19, 26, (g) => { const P = at(19, 26), q = (t, z) => alongX ? P(t, 0, z) : P(0, t, z); [5, 11].forEach((z) => { const a = q(-0.5, z), b = q(0.5, z); line(g, a[0], a[1], b[0], b[1], "#fffaf0", 2); line(g, a[0], a[1] + 2, b[0], b[1] + 2, "#a89cb4"); }); [-0.5, 0, 0.5].forEach((t) => { const a = q(t, 16); rect(g, a[0] - 1 | 0, a[1] | 0, 3, 16, "#e0d6dc"); rect(g, a[0] - 1 | 0, a[1] | 0, 1, 16, "#ffffff"); }); });
  const PLANTS = {
    solros: (big) => sprite(26, 44, 13, 38, (g) => { const h = big ? 28 : 11, s = big ? 8 : 4; rect(g, 12, 38 - h, 2, h, "#3f8b4f"); rect(g, 7, 38 - h * 0.4 | 0, 6, 3, "#63ab54"); rect(g, 14, 38 - h * 0.6 | 0, 5, 3, "#3f8b4f"); for (let i = 0; i < 8; i++) lump(g, 13 + Math.cos(i * 0.785) * s * 0.75, 38 - h + Math.sin(i * 0.785) * s * 0.75, s * 0.42, s * 0.42, ["#e8a746", "#ffd24a", "#ffe98a"], random(i), 0); lump(g, 13, 38 - h, s * 0.55, s * 0.55, ["#4a2f2c", "#825339"], random(1), 0); }),
    morot: (big) => sprite(26, 26, 13, 19, (g) => { const h = big ? 10 : 5; [-5, 0, 5].forEach((d, i) => { const x = 13 + d, y = 19 + (i % 2) * 3; if (big) { rect(g, x - 2, y - 2, 5, 4, "#f0803a"); rect(g, x - 2, y - 2, 2, 4, "#ffab6b"); } else rect(g, x - 1, y - 1, 3, 2, "#f0803a"); [-2, 0, 2].forEach((q) => line(g, x, y - 3, x + q, y - 3 - h, q ? "#3f8b4f" : "#94c95f")); }); }),
    pumpa: (big) => sprite(30, 26, 15, 18, (g) => { const s = big ? 1 : 0.5; lump(g, 15 - 5 * s, 17, 6 * s, 6 * s, ["#b9502e", "#e8813c", "#ffab5c"], random(1), 0); lump(g, 15 + 5 * s, 17, 6 * s, 6 * s, ["#a8442e", "#d06a32", "#f0935a"], random(2), 0); lump(g, 15, 17, 6 * s, 7 * s, ["#c95f2e", "#f0803a", "#ffc07a"], random(3), 0); rect(g, 14, 17 - 10 * s | 0, 2, 4, "#3f8b4f"); line(g, 16, 14, 22, 19, "#3f8b4f"); })
  };
  function cart(dir) { // 0 looks along x, 1 along y, 2 and 3 the other way
    return sprite(44, 46, 22, 34, (g) => {
      const P = at(22, 34), front = [[0.42, -0.3, 0.5, 0.3], [-0.3, -0.5, 0.3, -0.42], [-0.5, -0.3, -0.42, 0.3], [-0.3, 0.42, 0.3, 0.5]][dir], b = () => box(g, P, front[0], front[1], front[2], front[3], 5, 17, "#3d6fae"), wide = dir % 2 === 0;
      const wheel = (x, y) => { const p = P(x, y, 5); lump(g, p[0], p[1], 5, 5, ["#2a2030", "#57537a", "#8480a5"], random(1), 0); rect(g, p[0] - 1 | 0, p[1] - 1 | 0, 2, 2, "#ffd866"); };
      if (dir === 1 || dir === 2) b();
      box(g, P, -0.42, -0.42 + (wide ? 0.1 : 0), 0.42, 0.42 - (wide ? 0.1 : 0), 6, 14, "#c9604f");
      [[-0.18, -0.16], [0.2, -0.05], [-0.05, 0.16]].forEach((q, i) => { const p = P(q[0], q[1], 19); lump(g, p[0], p[1], 6, 7, ["#b99a72", "#e2cda4", "#fff3da"], random(i), 0.05); rect(g, p[0] - 1 | 0, p[1] - 7 | 0, 3, 2, "#a8503f"); });
      if (wide) { wheel(-0.25, 0.4); wheel(0.25, 0.4); } else { wheel(0.4, -0.25); wheel(0.4, 0.25); }
      if (dir === 0 || dir === 3) b();
    });
  }
  function sheep() {
    const W = ["#a9a2bd", "#dcd6e4", "#f7f2f6", "#ffffff"], draw = (back, f) => sprite(38, 32, 19, 26, (g) => {
      const s = [[0, 0], [2, -1], [0, 1], [-1, 2], [0, 0]][f], y = f % 2;
      [[9, 23, s[1]], [13, 27, s[0]], [21, 25, s[1]], [24, 27, s[0]]].forEach((l) => rect(g, l[0] + l[2], 18, 3, l[1] - 17, "#3a2f4e"));
      [[10, 14, 6, 6], [17, 11, 7, 6], [23, 14, 6, 6], [13, 17, 7, 5], [20, 17, 7, 5]].forEach((b, i) => lump(g, b[0], b[1] + y, b[2], b[3], W, random(i), 0.12));
      const h = back ? 9 : 12; lump(g, 29, h + y, 5, 5, back ? W : ["#3a2f4e", "#57486a"], random(3), 0); rect(g, 23, h - 2 + y, 3, 2, "#57486a"); rect(g, 33, h - 2 + y, 3, 2, "#57486a"); lump(g, 28, h - 5 + y, 5, 3, W, random(4), 0.1);
      if (!back) { rect(g, 27, h - 1 + y, 2, 2, "#ffffff"); rect(g, 31, h - 1 + y, 2, 2, "#ffffff"); rect(g, 28, h + y, 1, 1, "#1b1830"); rect(g, 32, h + y, 1, 1, "#1b1830"); }
    });
    return { front: [0, 1, 2, 3, 4].map((f) => draw(false, f)), back: [0, 1, 2, 3, 4].map((f) => draw(true, f)) };
  }
  function hen(color) {
    const draw = (back, f) => sprite(22, 22, 11, 18, (g) => { const y = f % 2; rect(g, 8, 16, 1, 4, "#e8a746"); rect(g, 12, 16, 1, 4, "#e8a746"); lump(g, 10, 12 + y, 7, 5, [shade(color, -0.3), color, shade(color, 0.3)], random(1), 0); poly(g, [[2, 6 + y], [6, 8 + y], [6, 13 + y], [3, 12 + y]], shade(color, -0.2)); lump(g, 15, 7 + y, 3, 4, [color, shade(color, 0.3)], random(1), 0); rect(g, 14, 2 + y, 3, 2, "#d9484f"); if (!back) { rect(g, 16, 6 + y, 1, 2, "#2a2140"); rect(g, 18, 7 + y, 3, 2, "#f0b552"); rect(g, 17, 10 + y, 2, 2, "#d9484f"); } });
    return { front: [0, 1, 2, 3, 4].map((f) => draw(false, f)), back: [0, 1, 2, 3, 4].map((f) => draw(true, f)) };
  }
  Object.assign(F, {
    fagelbad: () => sprite(32, 36, 16, 29, (g) => { rect(g, 13, 14, 6, 16, "#9a98b4"); rect(g, 13, 14, 2, 16, "#d6d5e0"); lump(g, 16, 30, 8, 3, ["#6f6d92", "#9a98b4"], random(1), 0); lump(g, 16, 12, 13, 6, ["#6f6d92", "#9a98b4", "#d6d5e0"], random(2), 0); lump(g, 16, 11, 10, 4, ["#4a94c8", "#69b3d8", "#cfeef5"], random(3), 0); lump(g, 22, 6, 4, 3, ["#3d6fae", "#7cc8ff"], random(4), 0); rect(g, 26, 5, 2, 2, "#e8a746"); }),
    far: () => { const s = sheep().front[0]; return s; },
    solrosor: () => sprite(34, 50, 17, 42, (g) => { const P = at(17, 42); [[10, 12], [24, 14], [17, 7]].forEach((p) => { rect(g, p[0], p[1], 2, 26, "#3f8b4f"); for (let i = 0; i < 8; i++) lump(g, p[0] + 1 + Math.cos(i * 0.785) * 5, p[1] + Math.sin(i * 0.785) * 5, 3, 3, ["#e8a746", "#ffd24a", "#ffe98a"], random(i), 0); lump(g, p[0] + 1, p[1], 4, 4, ["#4a2f2c", "#825339"], random(1), 0); }); box(g, P, -0.42, -0.25, 0.42, 0.25, 0, 9, "#5fa8d8"); }),
    bord: () => sprite(66, 50, 33, 32, (g) => { const P = at(33, 32), c = "#c99565"; box(g, P, -0.8, -0.75, 0.8, -0.5, 6, 9, c); [-0.6, 0.5].forEach((x) => box(g, P, x, -0.2, x + 0.12, 0.2, 0, 15, "#825339")); box(g, P, -0.85, -0.32, 0.85, 0.32, 15, 18, "#e0ae78"); poly(g, [P(-0.35, -0.32, 18), P(0.35, -0.32, 18), P(0.35, 0.32, 18), P(-0.35, 0.32, 18)], (x, y) => (x >> 2) + (y >> 1) & 1 ? "#d9534f" : "#fff6dc"); box(g, P, -0.8, 0.5, 0.8, 0.75, 6, 9, c); }),
    vindsnurra: () => sprite(30, 46, 15, 40, (g) => { rect(g, 14, 14, 2, 28, "#825339"); ["#d9534f", "#ffd24a", "#5fa8ff", "#63ab54"].forEach((c, i) => { const a = i * Math.PI / 2, u = Math.cos(a), v = Math.sin(a); poly(g, [[15, 14], [15 + u * 12, 14 + v * 12], [15 + u * 9 - v * 8, 14 + v * 9 + u * 8]], c); }); rect(g, 13, 12, 4, 4, "#fff6dc"); }),
    hobal: hay,
    drake: () => sprite(34, 54, 17, 47, (g) => { poly(g, [[17, 2], [30, 16], [17, 34], [4, 16]], (x, y) => (x < 17) === (y < 16) ? "#d9534f" : "#ffd24a"); line(g, 17, 34, 22, 40, "#fff6dc"); line(g, 22, 40, 15, 46, "#fff6dc"); rect(g, 19, 37, 4, 2, "#5fa8ff"); rect(g, 17, 43, 4, 2, "#63ab54"); })
  });

  // ===== the beach =====
  const shell = (hue) => sprite(22, 18, 11, 12, (g) => { const c = hue || "#ff95a5"; poly(g, [[3, 9], [6, 4], [11, 2], [16, 4], [19, 9], [13, 15], [9, 15]], (x, y) => (Math.abs(x - 11) * 3 / (17 - y) | 0) % 2 ? shade(c, 0.45) : x < 14 ? c : shade(c, -0.2)); rect(g, 8, 14, 6, 2, shade(c, -0.25)); });
  function sandTower(seed) { // one tile of a castle
    return sprite(38, 44, 19, 33, (g) => {
      const P = at(19, 33), r = random(seed); box(g, P, -0.46, -0.46, 0.46, 0.46, 0, 12, "#e3bf7e");
      [[-0.32, -0.32], [0.3, -0.32], [-0.32, 0.3], [0.3, 0.3]].forEach((q) => box(g, P, q[0] - 0.14, q[1] - 0.14, q[0] + 0.14, q[1] + 0.14, 12, 18, "#eccd90"));
      if (seed % 3 === 0) { line(g, 19, 21, 19, 6, "#825339"); poly(g, [[20, 6], [29, 9], [20, 12]], "#d9534f"); }
      for (let i = 0; i < 26; i++) rect(g, 6 + r() * 26 | 0, 24 + r() * 14 | 0, 1, 1, "#c99a5c"); rect(g, 12, 31, 3, 5, "#a8763f");
    }, "#7a5230");
  }
  const ferry = () => sprite(84, 76, 42, 50, (g) => {
    const P = at(42, 50); poly(g, [P(-1.15, 0.5, 8), P(0.95, 0.5, 8), P(1.35, 0, 9), P(1.1, 0.1, -3), P(0.85, 0.42, -3), P(-1.05, 0.42, -3)], "#c9474c"); poly(g, [P(0.95, 0.5, 8), P(1.35, 0, 9), P(0.95, -0.5, 8), P(0.85, -0.3, -2), P(1.15, 0, -3), P(0.85, 0.42, -3)], "#963a4e");
    poly(g, [P(-1.15, -0.5, 8), P(0.95, -0.5, 8), P(1.35, 0, 9), P(0.95, 0.5, 8), P(-1.15, 0.5, 8)], (x, y) => (x + 2 * y) % 9 === 0 ? "#b98a58" : "#e0ae78"); const a = P(-1.15, 0.5, 9), b = P(0.95, 0.5, 9), c = P(1.35, 0, 10); line(g, a[0], a[1], b[0], b[1], "#fff6dc", 2); line(g, b[0], b[1], c[0], c[1], "#fff6dc", 2);
    box(g, P, -1, -0.38, -0.45, 0.3, 8, 26, "#fff6dc"); [[-0.9, 0.3], [-0.68, 0.3]].forEach((q) => { const w = P(q[0], q[1], 21); rect(g, w[0], w[1] + 2, 5, 6, "#5fa8d8"); }); box(g, P, -1.06, -0.44, -0.39, 0.36, 26, 29, "#3d6fae"); box(g, P, -0.86, -0.15, -0.68, 0.05, 29, 39, "#d9534f");
    const m = P(1.0, 0, 8); line(g, m[0], m[1], m[0], m[1] - 26, "#825339", 2); poly(g, [[m[0], m[1] - 26], [m[0] - 13, m[1] - 21], [m[0], m[1] - 16]], "#ffd24a");
  });
  const harbourGate = (open) => sprite(48, 60, 24, 42, (g) => { const P = at(24, 42); [-0.75, 0.75].forEach((y) => { box(g, P, -0.13, y - 0.13, 0.13, y + 0.13, -5, 25, "#8b8aa8"); const t = P(0, y, 29); lump(g, t[0], t[1], 4, 4, open ? ["#3f8b4f", "#9be07a", "#e2ffcf"] : ["#983a55", "#ff6b7d", "#ffd6de"], random(1), 0); }); if (!open) [7, 15].forEach((z) => { const a = P(0, -0.65, z), b = P(0, 0.65, z); for (let i = 0; i < 6; i++) line(g, a[0] + (b[0] - a[0]) * i / 6, a[1] + (b[1] - a[1]) * i / 6, a[0] + (b[0] - a[0]) * (i + 1) / 6, a[1] + (b[1] - a[1]) * (i + 1) / 6, i % 2 ? "#ffffff" : "#d9534f", 4); }); });
  const rowboat = (color) => sprite(58, 40, 29, 24, (g) => { const P = at(29, 24); poly(g, [P(-0.95, 0, 7), P(-0.55, 0.36, 6), P(0.6, 0.36, 6), P(1, 0, 8), P(0.6, 0.2, -3), P(-0.55, 0.2, -3)], color); poly(g, [P(-0.95, 0, 7), P(-0.55, -0.36, 6), P(0.6, -0.36, 6), P(1, 0, 8), P(0.6, 0.36, 6), P(-0.55, 0.36, 6)], "#fff6dc"); poly(g, [P(-0.78, 0, 6), P(-0.48, -0.25, 5), P(0.52, -0.25, 5), P(0.82, 0, 6), P(0.52, 0.25, 5), P(-0.48, 0.25, 5)], "#825339"); [-0.3, 0.25].forEach((x) => box(g, P, x, -0.27, x + 0.16, 0.27, 5, 7, "#d9a56a")); });
  const parasol = (color) => sprite(56, 64, 28, 54, (g) => { line(g, 28, 14, 28, 55, "#fff6dc", 2); poly(g, [[3, 25], [10, 13], [21, 6], [28, 4], [36, 6], [47, 13], [54, 25], [41, 29], [28, 30], [15, 29]], (x) => { const s = (x - 28) / 26; return Math.abs(Math.floor((s + 1) * 3.5)) % 2 ? "#fff6dc" : s > 0.35 ? shade(color, -0.2) : color; }); rect(g, 27, 1, 3, 4, "#ffd24a"); });
  const towel = (color) => sprite(52, 30, 26, 15, (g) => { const P = at(26, 15); poly(g, [P(-0.85, -0.38), P(0.65, -0.38), P(0.65, 0.38), P(-0.85, 0.38)], (x, y) => ((x + 2 * y) >> 2) % 3 === 0 ? "#fff6dc" : color); }, shade("#8a5a4a", -0.2));
  const tuft = (seed) => sprite(26, 26, 13, 21, (g) => { const r = random(seed); for (let i = 0; i < 11; i++) { const x = 6 + r() * 14, h = 8 + r() * 11; line(g, 13 + (x - 13) * 0.5, 23, x + (x - 13) * 0.7, 23 - h, ["#5f8f4a", "#86b45a", "#b9cf74"][i % 3]); } }, false);
  const kiosk = () => { const s = house({ w: 3, d: 2, wall: "#ffc6d0", roof: "#5fbfb8", door: "#fff6dc", h: 28, r: 14 }); [s.off, s.on].forEach((q) => { const g = q.c.getContext("2d"), x = q.ax + 14, y = q.ay - 58; poly(g, [[x - 5, y + 10], [x + 7, y + 10], [x + 1, y + 27]], (i, j) => (i + j) % 4 && (i - j) % 4 ? "#e8a746" : "#b9782e"); lump(g, x + 1, y + 7, 7, 6, ["#d0709a", "#ff95a5", "#ffe0e6"], random(1), 0); lump(g, x + 1, y, 5, 5, ["#d9cdc4", "#fffaf0"], random(2), 0); }); return s; };
  function buoy(state) { // a signal lamp: off, on, or wrong
    const c = state === "on" ? ["#e8a746", "#ffe27a", "#ffffff"] : state === "bad" ? ["#983a55", "#ff6b7d", "#ffd6de"] : ["#2f3157", "#4a4d78", "#8a8fb8"];
    return sprite(18, 30, 9, 24, (g) => { rect(g, 4, 22, 10, 4, "#57537a"); rect(g, 5, 16, 8, 6, "#d9534f"); rect(g, 5, 18, 8, 2, "#fff6dc"); lump(g, 9, 10, 6, 6, c, random(1), 0); rect(g, 7, 2, 4, 3, "#57537a"); });
  }
  function gull() {
    const draw = (back, f) => sprite(26, 24, 12, 19, (g) => { const y = f % 2; rect(g, 9, 17, 1, 4, "#e8a746"); rect(g, 13, 17, 1, 4, "#e8a746"); lump(g, 11, 13 + y, 8, 4, ["#b9b4c9", "#f7f2f6", "#ffffff"], random(1), 0); poly(g, [[1, 10 + y], [14, 10 + y], [10, 15 + y], [4, 14 + y]], "#8a8fb0"); rect(g, 0, 10 + y, 4, 2, "#2a2140"); lump(g, 17, 7 + y, 4, 4, ["#dcd6e4", "#ffffff"], random(1), 0); if (!back) { rect(g, 18, 6 + y, 1, 2, "#2a2140"); rect(g, 21, 7 + y, 4, 2, "#f0b552"); } });
    return { front: [0, 1, 2, 3, 4].map((f) => draw(false, f)), back: [0, 1, 2, 3, 4].map((f) => draw(true, f)) };
  }
  function crab() {
    const draw = (f) => sprite(26, 20, 13, 14, (g) => { const y = f % 2; [[4, 13], [7, 15], [17, 15], [20, 13]].forEach((p, i) => rect(g, p[0], p[1] + (i + f) % 2, 2, 3, "#983a3a")); lump(g, 13, 11 + y, 8, 5, ["#a63f3a", "#e0603f", "#ff9a6b"], random(1), 0); [[3, 5], [21, 5]].forEach((p) => { lump(g, p[0] + 1, p[1] + y, 3, 3, ["#c9503f", "#ff8a5f"], random(2), 0); }); rect(g, 9, 4 + y, 2, 4, "#fff6dc"); rect(g, 15, 4 + y, 2, 4, "#fff6dc"); rect(g, 10, 4 + y, 1, 2, "#1b1830"); rect(g, 16, 4 + y, 1, 2, "#1b1830"); });
    const l = [0, 1, 2, 3, 4].map(draw); return { front: l, back: l };
  }
  const star = () => sprite(18, 16, 9, 10, (g) => { const p = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 3 : 8; p.push([9 + Math.cos(a) * r, 8 + Math.sin(a) * r * 0.8]); } poly(g, p, (x, y) => (x + y) % 3 === 0 ? "#ffc07a" : "#ff8f5a"); });
  Object.assign(F, {
    snacka: () => sprite(34, 32, 17, 26, (g) => { [[17, 18, 12, 9], [15, 14, 9, 8], [13, 10, 6, 6], [11, 6, 4, 4]].forEach((b, i) => lump(g, b[0], b[1], b[2], b[3], i % 2 ? ["#c9708a", "#ff95a5", "#ffd6de"] : ["#d9a56a", "#ffe0b0", "#fffaf0"], random(i), 0)); lump(g, 23, 21, 5, 4, ["#983a55", "#d0709a"], random(5), 0); }),
    slott: () => sandTower(0),
    livboj: () => sprite(34, 44, 17, 37, (g) => { rect(g, 15, 8, 4, 32, "#825339"); for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) { const d = Math.hypot(x, y); if (d < 11.5 && d > 5.5) rect(g, 17 + x, 15 + y, 1, 1, (Math.atan2(y, x) + 7) % 1.57 < 0.6 ? "#fffaf0" : "#f0703a"); } }),
    eka: () => rowboat("#3d6fae"),
    flagga: () => sprite(40, 88, 9, 82, (g) => { rect(g, 8, 4, 3, 80, "#fffaf0"); rect(g, 8, 2, 3, 3, "#ffd24a"); for (let x = 0; x < 27; x++) { const y = Math.round(Math.sin(x / 5) * 1.6); rect(g, 11 + x, 7 + y, 1, 17, x > 7 && x < 12 ? "#ffd24a" : "#2f6fc0"); rect(g, 11 + x, 14 + y, 1, 4, "#ffd24a"); } rect(g, 5, 82, 9, 3, "#8b8aa8"); }),
    boll: () => sprite(24, 24, 12, 19, (g) => { for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) if (Math.hypot(x, y) < 9.6) { const a = Math.floor((Math.atan2(y + 3, x + 2) + 3.15) / 1.05); rect(g, 12 + x, 12 + y, 1, 1, shade(["#ff6b7d", "#fffaf0", "#5fa8ff", "#fffaf0", "#ffd24a", "#fffaf0", "#ff6b7d"][a], x + y > 7 ? -0.18 : 0)); } }),
    parasoll: () => parasol("#ff8f5a")
  });

  // small digits for the number stones
  const FONT = { 0: ["111", "101", "101", "101", "111"], 1: ["010", "110", "010", "010", "111"], 2: ["111", "001", "111", "100", "111"], 3: ["111", "001", "111", "001", "111"], 4: ["101", "101", "111", "001", "001"], 5: ["111", "100", "111", "001", "111"], 6: ["111", "100", "111", "101", "111"], 7: ["111", "001", "010", "010", "010"], 8: ["111", "101", "111", "101", "111"], 9: ["111", "101", "111", "001", "111"], "-": ["000", "000", "111", "000", "000"], s: ["011", "100", "010", "001", "110"], x: ["000", "101", "010", "101", "000"], y: ["101", "101", "111", "001", "111"] };
  function numberStone(text, axis) {
    return sprite(26, 20, 13, 10, (g) => {
      const c = axis === "x" ? "#ff9f6b" : axis === "y" ? "#7cc8ff" : axis === "0" ? "#ffe27a" : axis, w = String(text).length * 5 + 5, x0 = Math.round(13 - w / 2);
      rect(g, x0, 3, w, 12, c); rect(g, x0, 3, w, 1, shade(c, 0.5)); rect(g, x0, 14, w, 2, shade(c, -0.35));
      String(text).split("").forEach((ch, i) => FONT[ch].forEach((row, r) => row.split("").forEach((b, q) => { if (b === "1") { rect(g, x0 + 3 + i * 5 + q, 4 + r * 2 - (r > 2 ? 0 : 0), 1, 2, "#221a3a"); } })));
    });
  }

  return { canvas, random, hash, noise, rgb, shade, poly, rect, line, lump, sprite, at, box, leafTree, pine, birch, bush, rock, cliff, flowers, mushroom, reeds, lily, stump, lamp, mound, campfire, tent, house, lighthouse, signpost, crate, barrel, crystal, caster, mirror, lens, thorns, furniture: F, person, pet, numberStone, appleTree, stepStone, windmill, hay, hive, scarecrow, wheat, post, fence, plants: PLANTS, cart, sheep, hen, shell, sandTower, ferry, harbourGate, rowboat, parasol, towel, tuft, kiosk, buoy, gull, crab, star, GREEN, TEAL, GOLD, PINK };
}());
