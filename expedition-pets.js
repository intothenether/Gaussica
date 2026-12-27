// The pets of Gaussica as pixel art, for Expedition: the same thirteen kinds and the same colours as in pet-art.js (KINDS), drawn in code.
//
//   Art.pet(kind, colour)   kind = "dog", "tax", ... and colour = { body, dark, light } as in KINDS
//                           -> { front: [5 sprites], back: [5 sprites] }: standing still and the four steps of a walk, facing right
//
// The feet stand at y = 35 and the middle of the tile is at x = 23. Round that there is room for long ears and wings.
(function () {
  "use strict";
  const A = window.Art, rect = A.rect, line = A.line, poly = A.poly, shade = A.shade;
  const EYE = "#2a2140", PINK = "#f4a0b4", BLUSH = "#ff9bb0", FEET = "#f4a43a";

  const bright = (hex) => { const c = A.rgb(hex); return c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; };
  // a round part with light from the upper left
  function ball(g, x, y, rx, ry, c) { A.lump(g, x, y, rx, ry, [shade(c, -0.3), shade(c, -0.14), c, c, shade(c, 0.2)], A.random(1), 0); }
  function flat(g, x, y, rx, ry, c) { A.lump(g, x, y, rx, ry, [shade(c, -0.12), c, c], A.random(1), 0); }
  // two eyes; on a dark face they get some white round them
  function eyes(g, x, y, gap, face) {
    [x, x + gap].forEach((e) => { if (bright(face) < 110) rect(g, e - 1, y - 1, 4, 5, "#fdfaf3"); rect(g, e, y, 2, 3, EYE); rect(g, e, y, 1, 1, "#ffffff"); });
  }
  // the head; from behind it gets a shadow under it, so that it is seen against the back
  function head(g, b, x, y, rx, ry, c) { if (b) A.lump(g, x - 1, y + 2, rx, ry, [shade(c, -0.36)], A.random(1), 0); ball(g, x, y, rx, ry, c); }
  // four legs, the ones on the far side darker; s = the step
  function legs(g, xs, top, s, c, foot) {
    [[xs[0], 0, 1], [xs[2], 0, 0], [xs[1], 1, 0], [xs[3], 1, 1]].forEach((l) => { const k = s[l[2]], h = 35 - top + l[1]; rect(g, l[0] + k, top, 4, h, l[1] ? c : shade(c, -0.28)); if (foot) rect(g, l[0] + k, top + h - 3, 4, 3, l[1] ? foot : shade(foot, -0.2)); });
  }

  // Each kind draws itself: g = where, c = its colours, b = seen from behind, f = 0 (still) to 4, y = one pixel down at every other step, s = how far the legs have gone
  const DRAW = {
    dog(g, c, b, f, y, s) { // a pug: short, with a dark flat face and a curly tail
      legs(g, [11, 14, 22, 25], 27, s, c.body);
      rect(g, 5, 17 + y, 6, 6, c.body); rect(g, 7, 19 + y, 2, 2, shade(c.body, -0.4)); rect(g, 9, 22 + y, 3, 3, c.body);
      ball(g, 19, 25 + y, 10, 7, c.body);
      const h = (b ? 16 : 18) + y; if (!b) flat(g, 24, 28 + y, 4, 4, c.light);
      head(g, b, 29, h, 9, 8, c.body);
      poly(g, [[19, h - 7], [25, h - 8], [21, h + 1]], c.dark); poly(g, [[33, h - 8], [39, h - 7], [37, h + 1]], c.dark);
      if (b) return;
      rect(g, 27, h - 6, 5, 1, shade(c.body, -0.25)); rect(g, 26, h - 4, 7, 1, shade(c.body, -0.25));
      flat(g, 31, h + 3, 6, 5, c.dark); flat(g, 27, h, 3, 3, c.dark); flat(g, 35, h, 3, 3, c.dark);
      [26, 34].forEach((e) => { rect(g, e - 1, h - 2, 4, 4, "#fdfaf3"); rect(g, e, h - 1, 2, 3, EYE); rect(g, e, h - 1, 1, 1, "#ffffff"); });
      rect(g, 30, h + 2, 3, 2, "#15131a"); rect(g, 31, h + 6, 2, 2, "#ee7f93");
    },
    tax(g, c, b, f, y, s) { // a dachshund: long and low with hanging ears
      legs(g, [4, 7, 23, 26], 29, s, c.body, c.dark);
      line(g, 3, 25 + y, 1, 18 + y, c.body, 2);
      ball(g, 9, 26 + y, 7, 6, c.body); ball(g, 25, 26 + y, 7, 6, c.body); for (let x = 9; x < 26; x++) { rect(g, x, 20 + y, 1, 2, shade(c.body, 0.2)); rect(g, x, 22 + y, 1, 7, c.body); rect(g, x, 29 + y, 1, 2, c.light); }
      const h = (b ? 17 : 19) + y;
      head(g, b, 32, h, 8, 7, c.body);
      if (!b) { flat(g, 34, h + 4, 5, 3, c.light); rect(g, 29, h - 4, 2, 1, c.light); rect(g, 35, h - 4, 2, 1, c.light); }
      ball(g, 24, h + 2, 3, 6, c.dark); ball(g, 41, h + 2, 3, 6, c.dark);
      if (b) return;
      eyes(g, 29, h - 2, 6, c.body); rect(g, 33, h + 2, 3, 2, "#15131a"); rect(g, 34, h + 5, 1, 2, "#ee7f93");
    },
    cat(g, c, b, f, y, s) { // pointed ears, stripes and a tail held high
      legs(g, [11, 14, 22, 25], 27, s, c.body, c.light);
      line(g, 10, 24 + y, 6, 19 + y, c.body, 3); line(g, 6, 19 + y, 6 + (f % 2), 12 + y, c.body, 3); rect(g, 6 + (f % 2), 10 + y, 3, 3, c.dark);
      ball(g, 19, 25 + y, 10, 6, c.body); [13, 17, 21].forEach((x) => rect(g, x, 19 + y, 2, 5, c.dark));
      const h = (b ? 17 : 19) + y; if (!b) flat(g, 24, 28 + y, 4, 3, c.light);
      poly(g, [[21, h - 1], [22, h - 12], [29, h - 5]], c.body); poly(g, [[30, h - 5], [37, h - 12], [38, h - 1]], c.body);
      if (!b) { poly(g, [[23, h - 4], [23, h - 9], [27, h - 5]], PINK); poly(g, [[32, h - 5], [36, h - 9], [36, h - 4]], PINK); }
      head(g, b, 29, h, 9, 7, c.body); [27, 30, 33].forEach((x) => rect(g, x, h - 7, 1, b ? 6 : 3, c.dark));
      if (b) return;
      flat(g, 31, h + 4, 4, 3, c.light); eyes(g, 26, h - 1, 8, c.body); rect(g, 30, h + 2, 3, 1, "#f08aa0"); rect(g, 31, h + 3, 1, 1, "#f08aa0"); rect(g, 30, h + 5, 1, 1, EYE); rect(g, 32, h + 5, 1, 1, EYE);
    },
    penguin(g, c, b, f, y) { // walks on two feet and rocks from side to side
      const r = [0, 1, 0, -1, 0][f], up = [0, 1, 0, 1, 0][f];
      rect(g, 16, 33 - (f === 1 ? 2 : 0), 6, 3, FEET); rect(g, 24, 33 - (f === 3 ? 2 : 0), 6, 3, FEET);
      ball(g, 12 + r, 23 - up, 3, 8, c.dark); ball(g, 34 + r, 23 - up, 3, 8, c.dark);
      ball(g, 23 + r, 21, 10, 13, c.body);
      if (b) return;
      flat(g, 25 + r, 27, 7, 7, c.light); flat(g, 22 + r, 15, 5, 5, c.light); flat(g, 28 + r, 15, 5, 5, c.light); rect(g, 21 + r, 15, 9, 5, c.light);
      eyes(g, 21 + r, 13, 7, c.light); rect(g, 19 + r, 17, 2, 2, BLUSH); rect(g, 31 + r, 17, 2, 2, BLUSH);
      poly(g, [[23 + r, 16], [29 + r, 16], [28 + r, 19], [26 + r, 20], [24 + r, 19]], FEET); rect(g, 24 + r, 18, 4, 1, shade(FEET, -0.2));
    },
    rabbit(g, c, b, f) { // hops, with long ears that come after
      const u = [0, -3, -5, -2, 0][f], e = [0, 1, -1, -2, 0][f];
      rect(g, 12, 32 + Math.min(0, u + 2), 9, 3, shade(c.body, -0.14)); rect(g, 24, 32 + Math.min(0, u + 1), 5, 3, c.body);
      ball(g, 8, 27 + u, 4, 4, c.light === "#ffffff" ? "#ffffff" : c.light);
      ball(g, 18, 26 + u, 9, 8, c.body);
      const h = (b ? 18 : 20) + u; if (!b) flat(g, 23, 29 + u, 4, 4, c.light);
      [[23, -1], [31, 1]].forEach((q) => { const x = q[0] + e; ball(g, x + 1, h - 12, 3, 8, c.body); rect(g, x - 1, h - 7, 5, 5, c.body); if (!b) rect(g, x, h - 17, 2, 10, PINK); });
      head(g, b, 28, h, 8, 7, c.body);
      if (b) return;
      flat(g, 30, h + 4, 4, 3, c.light); eyes(g, 25, h - 1, 7, c.body); rect(g, 23, h + 3, 2, 1, BLUSH); rect(g, 29, h + 2, 3, 1, "#f08aa0"); rect(g, 30, h + 3, 1, 1, "#f08aa0"); rect(g, 29, h + 5, 3, 2, "#ffffff"); rect(g, 30, h + 5, 1, 2, "#d9d1c6");
    },
    hedgehog(g, c, b, f, y, s) { // a dome of spikes with a small face
      [[14, 0], [25, 1]].forEach((l) => rect(g, l[0] + s[l[1]], 32, 5, 3, shade(c.light, -0.12)));
      const pts = []; for (let i = 0; i <= 26; i++) { const a = Math.PI * (0.92 + i / 26 * 1.2), k = i % 2 ? 1.22 : 0.98; pts.push([20 + Math.cos(a) * 14 * k, 25 + y + Math.sin(a) * 12 * k]); } pts.push([30, 33 + y], [9, 33 + y]);
      poly(g, pts, (x, v) => { const n = (x * 2 + v * 3) % 7, l = (x - 20) * 0.6 + (v - y - 22); return n < 2 ? c.dark : n === 2 && l < 2 ? shade(c.body, 0.35) : l > 7 ? shade(c.body, -0.2) : c.body; });
      if (b) { flat(g, 33, 26 + y, 3, 3, c.light); return; }
      ball(g, 25, 19 + y, 3, 3, shade(c.light, -0.1)); ball(g, 30, 27 + y, 8, 7, c.light); flat(g, 37, 29 + y, 3, 3, c.light);
      eyes(g, 28, 25 + y, 6, c.light); rect(g, 38, 27 + y, 3, 3, EYE); rect(g, 38, 27 + y, 1, 1, "#8b8b99"); rect(g, 28, 30 + y, 2, 1, BLUSH); rect(g, 34, 32 + y, 3, 1, EYE);
    },
    fox(g, c, b, f, y, s) { // dark ears and socks, a big tail with a pale tip
      legs(g, [12, 15, 22, 25], 27, s, c.body, c.dark);
      poly(g, [[13, 28 + y], [6, 27 + y], [2, 21 + y], [2, 14 + y], [6, 9 + y - (f % 2)], [10, 14 + y], [10, 19 + y], [14, 22 + y]], (x, v) => (v < 15 + y ? c.light : x < 5 ? shade(c.body, 0.15) : x + v > 34 ? shade(c.body, -0.18) : c.body));
      ball(g, 20, 25 + y, 9, 6, c.body);
      const h = (b ? 17 : 19) + y; if (!b) flat(g, 25, 28 + y, 4, 4, c.light);
      poly(g, [[20, h], [21, h - 13], [29, h - 5]], c.dark); poly(g, [[31, h - 5], [38, h - 13], [39, h]], c.dark);
      if (!b) { poly(g, [[23, h - 4], [23, h - 9], [27, h - 5]], c.light); poly(g, [[33, h - 5], [36, h - 9], [37, h - 4]], c.light); }
      head(g, b, 29, h, 9, 7, c.body);
      if (b) return;
      poly(g, [[21, h + 1], [27, h + 4], [31, h + 3], [35, h + 4], [38, h + 1], [36, h + 6], [31, h + 9], [24, h + 6]], c.light);
      eyes(g, 26, h - 1, 8, c.body); rect(g, 30, h + 3, 3, 2, "#1d1620"); rect(g, 31, h + 6, 1, 1, EYE);
    },
    hamster(g, c, b, f, y, s) { // a ball with full cheeks and two teeth
      [[15, 0], [25, 1]].forEach((l) => rect(g, l[0] + s[l[1]], 32, 5, 3, "#f4b5a0"));
      ball(g, 20, 26 + y, 11, 8, c.body);
      const h = (b ? 21 : 23) + y;
      ball(g, 21, h - 7, 4, 4, c.body); ball(g, 34, h - 7, 4, 4, c.body); if (!b) { rect(g, 20, h - 8, 3, 3, PINK); rect(g, 33, h - 8, 3, 3, PINK); }
      head(g, b, 28, h, 10, 8, c.body); rect(g, 25, h - 7, 6, 2, c.dark);
      if (b) { rect(g, 9, 28 + y, 2, 2, "#f4b5a0"); return; }
      flat(g, 22, h + 3, 4, 4, c.light); flat(g, 35, h + 3, 4, 4, c.light); flat(g, 29, h + 4, 5, 4, c.light);
      eyes(g, 24, h - 2, 8, c.body); rect(g, 28, h + 1, 3, 2, "#ef8aa0"); rect(g, 28, h + 5, 3, 2, "#ffffff"); rect(g, 29, h + 5, 1, 2, "#d9cfc2"); rect(g, 27, h + 4, 1, 1, EYE); rect(g, 31, h + 4, 1, 1, EYE);
    },
    dragon(g, c, b, f, y, s) { // horns, a pale belly and wings that beat while it walks
      legs(g, [13, 16, 22, 25], 28, s, c.body);
      line(g, 12, 27 + y, 6, 28 + y, c.body, 4); line(g, 5, 27 + y, 3, 20 + y, c.body, 3); poly(g, [[0, 20 + y], [4, 13 + y], [8, 20 + y]], c.dark);
      const w = [0, -4, 2, -4, 0][f], wing = (x, k) => poly(g, [[x, 25 + y], [x - 10 * k, 13 + y + w], [x - 4 * k, 14 + y + w], [x + 2 * k, 10 + y + w], [x + 5 * k, 17 + y], [x + 5 * k, 25 + y]], (u, v) => ((u + v) % 6 === 0 ? shade(c.dark, 0.2) : c.dark));
      ball(g, 20, 25 + y, 9, 7, c.body);
      const h = (b ? 16 : 18) + y; if (!b) { flat(g, 25, 28 + y, 4, 4, c.light); wing(16, 1); }
      poly(g, [[22, h - 5], [20, h - 14], [27, h - 6]], c.light); poly(g, [[32, h - 6], [38, h - 14], [37, h - 5]], c.light);
      head(g, b, 29, h, 9, 7, c.body); if (b) { wing(16, 1); wing(26, -1); [10, 13].forEach((k) => rect(g, 20, k + 10 + y, 2, 2, c.dark)); return; }
      rect(g, 27, h - 6, 2, 1, c.dark); rect(g, 30, h - 6, 2, 2, c.dark); rect(g, 33, h - 5, 1, 1, c.dark);
      flat(g, 32, h + 4, 5, 4, c.light); eyes(g, 26, h - 2, 8, c.body); rect(g, 30, h + 3, 1, 1, c.dark); rect(g, 34, h + 3, 1, 1, c.dark); rect(g, 30, h + 6, 5, 1, EYE);
    },
    axolotl(g, c, b, f, y, s) { // a wide head with feathery gills and a tail with a fin
      [[13, 0], [23, 1]].forEach((l) => rect(g, l[0] + s[l[1]], 31, 5, 4, shade(c.body, -0.12)));
      poly(g, [[14, 23 + y], [7, 20 + y], [1, 22 + y + (f % 2)], [3, 28 + y], [8, 32 + y], [15, 31 + y]], (x, v) => (v < 23 + y || v > 30 + y ? c.dark : c.body));
      ball(g, 18, 27 + y, 9, 6, c.body);
      const h = (b ? 19 : 21) + y, t = f % 2;
      [[19, -1], [37, 1]].forEach((q) => { [[-8, -9], [-10, -2], [-8, 5]].forEach((p) => { const x0 = q[0], y0 = h + p[1] / 3, x1 = x0 - p[0] * q[1] * 0.8, y1 = h + p[1] - t; line(g, x0, y0, x1, y1, c.dark, 2); for (let i = 1; i <= 3; i++) { const u = x0 + (x1 - x0) * i / 3, v = y0 + (y1 - y0) * i / 3; rect(g, Math.round(u), Math.round(v) - 2, 1, 5, c.dark); } }); });
      head(g, b, 28, h, 11, 8, c.body);
      if (b) return;
      if (bright(c.body) < 110) { rect(g, 23, h - 4, 5, 6, "#fdfaf3"); rect(g, 32, h - 4, 5, 6, "#fdfaf3"); }
      rect(g, 24, h - 3, 3, 4, EYE); rect(g, 24, h - 3, 1, 2, "#ffffff"); rect(g, 33, h - 3, 3, 4, EYE); rect(g, 33, h - 3, 1, 2, "#ffffff");
      rect(g, 21, h + 2, 3, 2, "#ff8fa5"); rect(g, 36, h + 2, 3, 2, "#ff8fa5"); rect(g, 27, h + 3, 1, 1, EYE); rect(g, 28, h + 4, 2, 1, EYE); rect(g, 30, h + 3, 1, 1, EYE); rect(g, 31, h + 4, 2, 1, EYE); rect(g, 33, h + 3, 1, 1, EYE);
    },
    pig(g, c, b, f, y, s) { // a big snout, folded ears and a curl
      legs(g, [11, 14, 23, 26], 28, s, c.body, c.dark);
      rect(g, 4, 21 + y, 5, 5, c.dark); rect(g, 6, 23 + y, 1, 1, shade(c.body, -0.5)); rect(g, 8, 25 + y, 3, 2, c.dark);
      ball(g, 20, 25 + y, 11, 8, c.body);
      const h = (b ? 17 : 19) + y;
      head(g, b, 29, h, 9, 8, c.body); poly(g, [[20, h - 9], [27, h - 7], [24, h - 1], [20, h - 3]], c.dark); poly(g, [[39, h - 9], [32, h - 7], [35, h - 1], [39, h - 3]], c.dark);
      if (b) return;
      flat(g, 32, h + 3, 5, 4, c.light); rect(g, 30, h + 2, 1, 3, c.dark); rect(g, 33, h + 2, 1, 3, c.dark); eyes(g, 26, h - 2, 8, c.body); rect(g, 23, h + 2, 2, 2, "#ff8fa8"); rect(g, 30, h + 7, 4, 1, EYE);
    },
    cow(g, c, b, f, y, s) { // patches, horns, a pink muzzle and a tail with a tuft
      legs(g, [11, 14, 23, 26], 27, s, c.body, c.dark);
      line(g, 9, 21 + y, 6, 27 + y, c.dark, 1); rect(g, 5 - (f % 2), 27 + y, 3, 4, c.dark);
      ball(g, 20, 24 + y, 11, 7, c.body); flat(g, 15, 22 + y, 4, 4, c.dark); flat(g, 23, 28 + y, 3, 2, c.dark); if (b) flat(g, 24, 20 + y, 3, 3, c.dark);
      const h = (b ? 15 : 17) + y;
      poly(g, [[22, h - 5], [20, h - 12], [23, h - 11], [27, h - 6]], "#f3e6c8"); poly(g, [[36, h - 5], [38, h - 12], [35, h - 11], [31, h - 6]], "#f3e6c8");
      ball(g, 19, h - 1, 4, 2, c.body); ball(g, 40, h - 1, 4, 2, c.body); if (!b) { rect(g, 17, h - 1, 4, 1, c.light); rect(g, 38, h - 1, 4, 1, c.light); }
      head(g, b, 29, h, 8, 8, c.body); flat(g, 24, h - 4, 4, 4, c.dark); if (b) { flat(g, 32, h, 3, 3, c.dark); return; }
      flat(g, 31, h + 6, 6, 4, c.light); rect(g, 29, h + 5, 1, 2, shade(c.light, -0.5)); rect(g, 33, h + 5, 1, 2, shade(c.light, -0.5));
      eyes(g, 26, h - 1, 7, c.body); if (bright(c.dark) < 110) { rect(g, 26, h - 1, 2, 3, EYE); rect(g, 26, h - 1, 1, 1, "#ffffff"); } rect(g, 30, h + 8, 3, 1, EYE);
    },
    cockatiel(g, c, b, f) { // flies when it is going somewhere
      const u = f ? [0, -6, -7, -5, -7][f] : 0, w = f % 2;
      if (!f) { rect(g, 18, 33, 4, 2, FEET); rect(g, 24, 33, 4, 2, FEET); }
      poly(g, [[15, 25 + u], [18, 29 + u], [5, 38 + u - (f ? 4 : 0)], [3, 36 + u - (f ? 4 : 0)]], c.dark); poly(g, [[17, 28 + u], [20, 30 + u], [10, 38 + u - (f ? 3 : 0)]], c.body);
      const wing = (x, k) => (f ? poly(g, w ? [[x - 4, 24 + u], [x - 7 * k - 2, 10 + u], [x + 1, 12 + u], [x + 5, 22 + u]] : [[x - 5, 22 + u], [x + 5, 22 + u], [x - 2, 34 + u], [x - 9 * k, 33 + u]], (p, v) => ((p + v) % 5 === 0 ? shade(c.dark, 0.2) : c.dark)) : ball(g, x - 1, 25, 4, 8, c.dark));
      if (f && !b) wing(27, 0.4);
      ball(g, 21, 24 + u, 8, 9, c.body); wing(b ? 21 : 17, 1);
      const h = 13 + u, t = f ? -2 : 0;
      poly(g, [[20, h - 4], [15 + t, h - 11], [24, h - 6]], c.light); poly(g, [[21, h - 5], [19 + t, h - 13], [26, h - 6]], shade(c.light, -0.12)); poly(g, [[24, h - 6], [24 + t, h - 13], [29, h - 5]], c.light);
      head(g, b, 25, h, 7, 7, c.light);
      if (b) return;
      flat(g, 22, h + 3, 2, 2, "#f0822f"); rect(g, 29, h + 2, 2, 3, "#f0822f"); eyes(g, 23, h - 2, 5, c.light); poly(g, [[30, h - 1], [34, h + 1], [32, h + 5], [30, h + 3]], "#b9bec7"); rect(g, 31, h, 2, 1, "#e3e6ea");
    }
  };

  A.PETS = Object.keys(DRAW);
  A.pet = function (kind, colour) {
    const one = (back, f) => A.sprite(52, 54, 26, 46, (g) => { g.translate(3, 12); DRAW[kind](g, colour, back, f, f % 2, [[0, 0], [2, -2], [0, 0], [-2, 2], [0, 0]][f]); });
    return { front: [0, 1, 2, 3, 4].map((f) => one(false, f)), back: [0, 1, 2, 3, 4].map((f) => one(true, f)) };
  };
}());
