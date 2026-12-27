// Builds a region from its map: where there is ground and water, what stands on it, and where the places with maths are.
// gx grows towards the lower right of the screen and gy towards the lower left. The maths uses the same tiles:
// x = gx - o.gx (towards the lower right) and y = o.gy - gy (towards the upper right).
// The camp with the fire has the same place and shape in every region, so the furniture can stay where the player put it.
window.World = { make: function (M) {
  "use strict";
  const A = window.Art, W = 64, H = 37, LIFT = 7, PLACES = M.places;
  PLACES.forEach((p) => {
    p.tile = (x, y) => [p.o[0] + x, p.o[1] - y];
    p.math = (gx, gy) => [gx - p.o[0], p.o[1] - gy];
    p.has = (gx, gy) => { const m = p.math(gx, gy); return m[0] >= p.x[0] && m[0] <= p.x[1] && m[1] >= p.y[0] && m[1] <= p.y[1]; };
  });
  const place = (id) => PLACES.find((p) => p.id === id);

  // ===== ground: "" water, g grass, p path, s stone floor, w wood, m mown grass, e soil =====
  const inRect = (x, y, a, b, c, d) => x >= a && x <= c && y >= b && y <= d;
  const oval = (x, y) => { const e = (A.noise(x * 0.45 + 3, y * 0.45 + 9) - 0.5) * 0.42; return (cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1 + e * 1.6; };
  const campLand = (x, y) => oval(x, y)(9, 27, 8, 6.6);
  const isLand = (x, y) => !(x < 1 || y < 1 || x > W - 2 || y > H - 2) && M.land(x, y, { oval, inRect, campLand });
  function onPath(x, y) {
    return M.paths.some((p) => p.some((a, i) => {
      const b = p[i + 1]; if (!b) return false;
      const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) < 0.62;
    }));
  }
  const ground = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let t = isLand(x, y) ? "g" : "";
    if (t && onPath(x, y)) t = "p";
    if (t) { const p = PLACES.find((q) => q.floor && q.has(x, y)); if (p) t = p.floor === true ? "s" : p.floor; }
    ground.push(M.ground(x, y, t));
  }
  const type = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? "" : ground[y * W + x]);

  // ===== things that stand still =====
  const things = [], blocked = new Set(), walk = new Set(); // walk = tiles over water where one can stand
  const key = (x, y) => x + "," + y;
  function put(name, x, y, spr, o) {
    const t = Object.assign({ name: name, x: x, y: y, s: spr, solid: true }, o || {});
    things.push(t);
    if (t.solid) (t.tiles || [[x, y]]).forEach((q) => blocked.add(key(q[0], q[1])));
    return t;
  }
  const area = (x, y, w, h) => { const l = []; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) l.push([x + i, y + j]); return l; };
  const cottage = (x, y, w, d, o, by) => { const h = A.house(Object.assign({ w: w, d: d }, o)); return put("house", x, y, h.off, { on: h.on, by: by, tiles: area(x, y, w, d), depth: (w + d) / 2 - 1.2 }); };
  // the camp
  put("tent", 6, 25, A.tent(), { tiles: area(5, 24, 3, 3), depth: 0.6 });
  put("fire", 9, 26, A.campfire(0), { frames: [0, 1, 2, 3].map(A.campfire) });
  put("crate", 7, 22, A.crate()); put("barrel", 8, 22, A.barrel()); put("sign", 12, 25, A.signpost());

  const more = M.build({ W, H, LIFT, PLACES, things, blocked, key, type, put, area, cottage, inRect }) || {};
  // nothing grows where furniture can stand
  for (let i = things.length - 1; i >= 0; i--) if (/^(tree|small|glow)$/.test(things[i].name) && Math.hypot(things[i].x - 9, things[i].y - 27) <= 6) { blocked.delete(key(things[i].x, things[i].y)); things.splice(i, 1); }

  // number stones along the axes
  const stones = [];
  PLACES.filter((p) => p.axes).forEach((p) => {
    for (let x = p.x[0]; x <= p.x[1]; x++) if (x !== 0) stones.push({ p: p, x: p.o[0] + x, y: p.o[1], s: A.numberStone(x, "x"), dx: -13, dy: 7 });
    for (let y = p.y[0]; y <= p.y[1]; y++) stones.push({ p: p, x: p.o[0], y: p.o[1] - y, s: A.numberStone(y, y === 0 ? "0" : "y"), dx: y === 0 && p.y[0] === 0 ? -21 : -13, dy: y === 0 && p.y[0] === 0 ? 0 : -7 });
    stones.push({ p: p, x: p.o[0] + p.x[1] + 1, y: p.o[1], s: A.numberStone("x", "x"), dx: -13, dy: 7 });
    stones.push({ p: p, x: p.o[0], y: p.o[1] - p.y[1] - 1, s: A.numberStone("y", "y"), dx: -13, dy: -7 });
  });

  // small things to find, each on the closest tile where somebody can stand
  const finds = M.finds.map((f) => {
    let best = null; // the closest tile where somebody can stand
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (type(x, y) && !blocked.has(key(x, y))) { const d = Math.hypot(x - f[0], y - f[1]); if (!best || d < best[2]) best = [x, y, d]; }
    return best.slice(0, 2);
  }).filter((f, i, all) => all.findIndex((g) => g[0] === f[0] && g[1] === f[1]) === i);

  // ===== the ground picture =====
  const ox = H * 16 + 40, oy = 120, size = [(W + H) * 16 + 80, (W + H) * 8 + 220];
  const px = (gx, gy) => [ox + (gx - gy) * 16, oy + (gx + gy) * 8];   // the middle of a tile
  function paint() {
    const c = A.canvas(size[0], size[1]), g = c.getContext("2d"), img = g.createImageData(size[0], size[1]), d = img.data;
    const C = {}, col = (h) => C[h] || (C[h] = A.rgb(h));
    const grass = M.grass || ["#5c9a4f", "#69aa55", "#78b85b", "#86c463"], path = M.path || ["#c79a6c", "#d6ad7a", "#e2bf8d"], water = M.water || ["#2f6fa8", "#3a80b8", "#4a94c8", "#69b3d8"], specks = M.specks || ["#a5d977", "#46824a"], rim = M.rim || "#4d8146";
    const pick = (sx, sy) => { const u = (sx - ox) / 32 + (sy - oy) / 16, v = (sy - oy) / 16 - (sx - ox) / 32; return [u, v]; };
    const hard = (t) => t && t !== "g" && t !== "p"; // tiles with straight edges
    const tileAt = (sx, sy) => {
      const p = pick(sx, sy), a = Math.round(p[0]), b = Math.round(p[1]), t = type(a, b);
      if (hard(t)) return [t, a, b, p];
      const n = (A.noise(sx / 7, sy / 5) - 0.5) * 0.5, m = (A.noise(sx / 7 + 90, sy / 5) - 0.5) * 0.5, a2 = Math.round(p[0] + n), b2 = Math.round(p[1] + m), t2 = type(a2, b2);
      return hard(t2) ? [t || "g", a, b, p] : [t2, a2, b2, p];
    };
    const near = (x, y) => { let m = 9; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (type(Math.round(x) + i, Math.round(y) + j)) m = Math.min(m, Math.hypot(Math.round(x) + i - x, Math.round(y) + j - y)); return m; };
    for (let y = 0; y < size[1]; y++) for (let x = 0; x < size[0]; x++) {
      const T = tileAt(x + 0.5, y + 0.5), t = T[0], k = (y * size[0] + x) * 4; let c1;
      if (t === "s") {
        const fx = T[3][0] - T[1], fy = T[3][1] - T[2], edge = Math.max(Math.abs(fx), Math.abs(fy)) > 0.46, odd = (T[1] + T[2]) % 2 === 0;
        c1 = edge ? "#8f86a6" : A.hash(x, y) > 0.94 ? "#c5bccd" : A.noise(x / 6, y / 4) > 0.7 ? (odd ? "#d6cdd8" : "#c4bac9") : odd ? "#e0d8e0" : "#cec4d1";
        if (!edge && (fx < -0.41 || fy < -0.41)) c1 = "#f4eef2";
      } else if (t === "w") c1 = Math.abs((T[3][0] - T[1]) * 4 % 1) < 0.14 ? "#7a4b35" : A.noise(x / 3, y / 6) > 0.6 ? "#b07b50" : "#c99565";
      else if (t === "m") { // mown grass, where the tiles can be counted
        const e = Math.max(Math.abs(T[3][0] - T[1]), Math.abs(T[3][1] - T[2])) > 0.465, odd = (T[1] + T[2]) % 2 === 0; c1 = e ? "#f2f7c2" : A.hash(x, y) > 0.95 ? "#c3e27f" : odd ? "#a9d46b" : "#98c85f";
      } else if (t === "d") { // wet sand, raked into tiles
        const e = Math.max(Math.abs(T[3][0] - T[1]), Math.abs(T[3][1] - T[2])) > 0.465, odd = (T[1] + T[2]) % 2 === 0; c1 = e ? "#fff0c4" : A.hash(x, y) > 0.95 ? "#dcb57a" : odd ? "#cfa468" : "#c4985c";
      } else if (t === "e") { // dug soil
        const u = T[3][0] - T[1], v = T[3][1] - T[2]; c1 = Math.max(Math.abs(u), Math.abs(v)) > 0.45 ? "#c99a6c" : Math.abs(v * 4 % 1) < 0.3 ? "#5d3a33" : A.hash(x, y) > 0.9 ? "#96694a" : "#7a4b3a";
      } else if (t === "p") c1 = path[Math.min(2, A.noise(x / 5, y / 3) * 3 | 0)];
      else if (t === "g") {
        const n = A.noise(x / 60, y / 34) * 0.55 + A.noise(x / 13, y / 8) * 0.35 + A.hash(x, y) * 0.14 + ((T[1] + T[2]) % 2 ? 0.035 : 0);
        c1 = grass[Math.max(0, Math.min(3, (n * 4.6 - 0.6) | 0))]; const h = A.hash(x >> 1, y >> 1); if (h > 0.985) c1 = specks[0]; else if (h < 0.02) c1 = specks[1];
      } else {
        let s = 0; for (let i = 1; i <= LIFT; i++) if (tileAt(x + 0.5, y + 0.5 - i)[0]) { s = i; break; }
        if (s) c1 = s === 1 ? rim : s < 4 ? (A.hash(x >> 1, y) > 0.7 ? "#a8744c" : "#8f5f45") : s === LIFT ? "#cfeef5" : "#6f4640";
        else { const p = pick(x + 0.5, y + 0.5 - LIFT), n = near(p[0], p[1]) + A.noise(x / 14, y / 6) * 0.7; c1 = n < 0.95 ? water[3] : n < 1.6 ? water[2] : n < 2.6 ? water[1] : water[0]; if (A.hash(x >> 2, y) > 0.993) c1 = "#8fd0e8"; }
      }
      const q = col(c1); d[k] = q[0]; d[k + 1] = q[1]; d[k + 2] = q[2]; d[k + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return c;
  }
  return Object.assign({ W, H, LIFT, PLACES, place, type, things, blocked, walk, key, put, stones, finds, paint, px, ox, oy, size, inRect }, more);
} };
