// Expedition: walking around, the people, the light and the camp. Each region has its own map, people and maths in its own file.
(function () {
  "use strict";
  const ORDER = ["angen", "stranden", "skogen"];
  const A = window.Art, Regions = window.Regions, $ = (id) => document.getElementById(id), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // The page that opened the game (expedition.js) keeps the progress on the student's account: { load(), save(state, quiet), leave(), lesson(id), openLesson(id), kinds(), pet(), coins(place) }.
  // Without it there is nowhere to save, so the address of the game alone leads to Gaussica.
  const site = window.parent.GaussicaExpedition, host = site && site.host();
  if (!host) { window.location.replace("./index.html#expedition"); return; }

  // ===== what is remembered =====
  const LOOKS = {
    skin: ["#f7d3ae", "#e8b48a", "#c98a62", "#a8693f", "#6b4231"], hair: ["#2a2030", "#6b3f2c", "#c9604f", "#e8b84f", "#d9d4e8", "#4f8fd0"], style: [0, 1, 2, 3],
    top: ["#d9534f", "#3d6fae", "#e8a746", "#2f9d88", "#8a74c9", "#fff3da"], legs: ["#4a4668", "#26365f", "#3d6f5a", "#825339"]
  };
  const NAMES = { skin: "Hud", style: "Frisyr", hair: "Hårfärg", top: "Tröja", legs: "Byxor" };
  // The student's own pet in Gaussica comes along with its kind, its colour and its name. Whoever has none chooses one here.
  const KINDS = host.kinds(), petNow = host.pet(), own = petNow && KINDS[petNow.kind] ? petNow : null;
  const fresh = () => ({ v: 1, look: { skin: 0, hair: 1, style: 0, top: 1, legs: 0, pet: "fox", coat: 0 }, at: [10, 28], done: {}, talked: {}, miss: {}, lamps: [], flies: [], butterflies: [], stars: [], shells: [], sand: [], soil: [], planks: [], pen: null, camp: [], region: "angen", open: ["angen"], started: false });
  const S = fresh();
  const old = host.load(); if (old && old.v === 1) Object.assign(S, old);
  // quiet: nothing new has happened, the player has only walked
  function save(quiet) { S.at = [Math.round(me.x), Math.round(me.y)]; host.save(S, quiet === true); }
  if (!KINDS[S.look.pet]) { S.look.pet = "fox"; S.look.coat = 0; }
  function petSprites() { const kind = own ? own.kind : S.look.pet, all = KINDS[kind].colors; return A.pet(kind, (own ? all.find((c) => c.id === own.color) : all[S.look.coat]) || all[0]); }
  const sv = (n) => String(Math.round(n * 100) / 100).replace(".", ",").replace("-", "−");
  const isDone = (id) => Boolean(S.done[id]);

  // ===== everybody who can move =====
  const lookOf = (l) => ({ skin: LOOKS.skin[l.skin], hair: LOOKS.hair[l.hair], style: l.style, top: LOOKS.top[l.top], legs: LOOKS.legs[l.legs], pack: true });
  const actor = (x, y, spr, o) => Object.assign({ x: x, y: y, spr: spr, back: false, flip: false, f: 0, path: [], speed: 3.6, walked: 0 }, o || {});
  // the region the player is in: its rules R, its world Wd, and what is alive in it
  let R = null, D = null, Wd = null, PEOPLE = [], walkers = [], links = {}, beams = [], bridges = [], glow = {}, land = null, ripples = [], night = 1;
  const me = actor(S.at[0], S.at[1], A.person(lookOf(S.look)));
  const pal = actor(S.at[0] - 1, S.at[1], petSprites(), { speed: 4 });
  const person = (id) => PEOPLE.find((p) => p.id === id);
  function wake(id) { D.extra.filter((e) => e[0] === id).forEach((e) => walkers.push(actor(e[1], e[2], A.person(e[3]), { home: [e[1], e[2]], speed: 1.7, wait: 1 }))); }

  // ===== finding the way =====
  // links are bridges: from tile -> tiles that can be reached in a straight line
  function link(a, b) { const k1 = Wd.key(a[0], a[1]), k2 = Wd.key(b[0], b[1]); (links[k1] = links[k1] || []).push(b); (links[k2] = links[k2] || []).push(a); }
  const campAt = (x, y) => S.camp.find((c) => c.x === x && c.y === y);
  const open = (x, y) => (Boolean(Wd.type(x, y)) || Wd.walk.has(Wd.key(x, y))) && !Wd.blocked.has(Wd.key(x, y)) && !(campAt(x, y) && campAt(x, y).id !== "matta");
  function route(from, to, near) {
    const start = [Math.round(from.x), Math.round(from.y)], dist = { [Wd.key(start[0], start[1])]: 0 }, prev = {}, todo = [[0, start]]; let best = null;
    while (todo.length) {
      let bi = 0; for (let i = 1; i < todo.length; i++) if (todo[i][0] < todo[bi][0]) bi = i;
      const it = todo.splice(bi, 1)[0], c = it[1], k = Wd.key(c[0], c[1]); if (it[0] > dist[k]) continue;
      const left = Math.hypot(c[0] - to[0], c[1] - to[1]);
      if (!best || left < best[0] - 0.01) best = [left, c]; if (left === 0) break;
      const go = (x, y, w) => { const q = Wd.key(x, y), d = it[0] + w; if (dist[q] === undefined || d < dist[q] - 1e-6) { dist[q] = d; prev[q] = c; todo.push([d, [x, y]]); } };
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if ((i || j) && open(c[0] + i, c[1] + j) && (!i || !j || (open(c[0] + i, c[1]) && open(c[0], c[1] + j)))) go(c[0] + i, c[1] + j, i && j ? 1.42 : 1);
      (links[k] || []).forEach((b) => go(b[0], b[1], Math.hypot(b[0] - c[0], b[1] - c[1])));
    }
    if (!best || (best[0] > 0 && !near)) return null;
    const path = []; let c = best[1]; while (c && Wd.key(c[0], c[1]) !== Wd.key(start[0], start[1])) { path.unshift(c); c = prev[Wd.key(c[0], c[1])]; }
    return path;
  }
  let arrive = null; const trail = [];
  function hop(x, y, then) { me.path = [[x, y]]; me.leap = [me.x, me.y, x, y]; me.dance = 0; arrive = () => { me.leap = null; then(); }; }
  function walkTo(x, y, then) { if (me.leap || me.ride || (R.walk && R.walk(x, y))) return; const p = route(me, [x, y], true); if (!p) return; me.path = me.onLink ? [me.path[0]].concat(route({ x: me.path[0][0], y: me.path[0][1] }, [x, y], true) || []) : p; me.dance = 0; arrive = then || null; if (!me.path.length && arrive) { const f = arrive; arrive = null; f(); } }
  function face(a, x, y) { const dx = (x - a.x) - (y - a.y), dy = (x - a.x) + (y - a.y); if (Math.abs(dx) > 0.01) a.flip = dx < 0; a.back = dy < -0.3; }
  function step(a, dt) {
    if (!a.path.length) { a.f = 0; a.onLink = false; return false; }
    let left = a.speed * dt;
    while (left > 0 && a.path.length) {
      const t = a.path[0], d = Math.hypot(t[0] - a.x, t[1] - a.y); a.onLink = a === me && (d > 1.6 || (a.onLink && d > 0.01)); if (d > 0.02) face(a, t[0], t[1]);
      if (d <= left) { a.x = t[0]; a.y = t[1]; a.path.shift(); left -= d; a.onLink = false; a.walked += d; } else { a.x += (t[0] - a.x) / d * left; a.y += (t[1] - a.y) / d * left; a.walked += left; left = 0; }
    }
    a.f = 1 + (Math.floor(a.walked * 3.4) % 4); return true;
  }

  // ===== talking =====
  const bubble = $("bubble"); let talk = null;
  function say(who, lines, then) { talk = { who: who, lines: lines, i: 0, then: then }; face(me, who.x, who.y); face(who, me.x, me.y); who.back = false; showTalk(); }
  function showTalk() { $("b-name").textContent = talk.who.name || ""; $("b-text").textContent = talk.lines[talk.i]; $("b-next").textContent = talk.i < talk.lines.length - 1 ? "Vidare" : "Okej"; bubble.hidden = false; placeBubble(); $("b-next").focus({ preventScroll: true }); }
  function nextTalk() { if (!talk) return; if (++talk.i < talk.lines.length) return showTalk(); const t = talk; hush(); if (t.then) t.then(); }
  function hush() { talk = null; bubble.hidden = true; }
  $("b-next").addEventListener("click", nextTalk);
  function chat(p) {
    if (isDone(p.id)) return say(p, [p.thanks[p.thanks.length - 1]]);
    if ((S.miss[p.id] || 0) >= 3) return say(p, [p.hint]);
    if (p.wait && p.wait.need.some((id) => !isDone(id))) return say(p, p.wait.say);
    say(p, p.ask, () => { S.talked[p.id] = true; save(); quest(); actions(true); if (R.talked) R.talked(p.id); });
  }
  let toastTimer = 0;
  function toast(text, bad) { const t = $("toast"); t.textContent = text; t.className = bad ? "bad" : ""; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, bad ? 7000 : 4500); }
  function missed(id, text) { S.miss[id] = (S.miss[id] || 0) + 1; save(); toast(text + (S.miss[id] === 3 ? " Prata med " + person(id).name + " om du vill ha en ledtråd." : ""), true); }

  // ===== the light =====
  // glow: place id -> 0..1, how far the light has spread
  let sparks = [];
  const COLORS = { ljus: ["#fff7cf", "#5fe0d0"], miss: ["#ff9a9a", "#d9534f"], bla: ["#eaf6ff", "#5fa8ff"], orange: ["#fff0dc", "#ff9f6b"], lila: ["#fff0ff", "#d08aff"] };
  function shoot(id, k, m, x1, color, then) { const b = { p: Wd.place(id), k: k, m: m, x0: 0, x1: x1, t: 0, color: color || "ljus", then: then, id: id }; for (let i = beams.length - 1; i >= 0; i--) if (beams[i].id === id && !beams[i].keep) beams.splice(i, 1); beams.push(b); return b; }
  function burst(x, y, n) { for (let i = 0; i < (calm ? 0 : n); i++) { const a = Math.random() * 6.28, v = 14 + Math.random() * 40; sparks.push({ x: x, y: y, z: 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.5 - 24, t: 0, life: 0.7 + Math.random() * 0.8, c: ["#fff7cf", "#ffd866", "#5fe0d0", "#ff95a5"][i % 4] }); } }
  const bridge = (a, b) => { bridges.push({ a: a, b: b, t: 0 }); };
  const ITEMS = {}; Object.values(Regions).forEach((r) => Object.keys(r.items).forEach((i) => { ITEMS[i] = r.items[i].concat(r.find.save); })); // name, place or number of finds, which finds
  const owned = () => Object.keys(ITEMS).filter((i) => typeof ITEMS[i][1] === "number" ? S[ITEMS[i][2]].length >= ITEMS[i][1] : isDone(ITEMS[i][1]));
  function change(id, loading) { Wd.things.forEach((t) => { if (t.by === id && t.on) t.s = t.on; }); R.done(id, loading); wake(id); }
  function restore(id) {
    if (isDone(id)) return; const coins = host.coins(id); S.done[id] = true; glow[id] = 0.001; change(id); closePanel(); hush(); save(); quest(); burst(me.x, me.y, 26);
    const item = Object.keys(ITEMS).find((i) => ITEMS[i][1] === id), p = person(id);
    setTimeout(() => toast((Wd.place(id).restored || Wd.place(id).name + D.restored) + " Du fick " + (coins ? coins + " mynt och " : "") + "en sak till lägret: " + ITEMS[item][0].toLowerCase() + "."), 700);
    if (id !== D.last) setTimeout(() => { if (!talk && PEOPLE.includes(p) && Math.hypot(p.x - me.x, p.y - me.y) < 13) say(p, p.thanks); }, 3200);
    else { [me, pal, p].concat(walkers).forEach((a) => { a.dance = 9; }); setTimeout(() => { $("e-title").textContent = D.end.title; const l = $("e-list"); l.textContent = ""; D.end.list.forEach((t) => { const li = document.createElement("li"); li.textContent = t; l.append(li); }); $("end-next").hidden = !D.end.next; $("end-next").textContent = D.end.next ? D.end.next[1] : ""; $("end").hidden = false; (D.end.next ? $("end-next") : $("end-close")).focus(); }, 5200); }
  }
  const read = (el) => { const t = el.value.trim().replace(/[−–]/g, "-").replace(",", "."), f = /^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/.exec(t); if (f && Number(f[2])) return Number(f[1]) / Number(f[2]); return /^-?\d*\.?\d+$/.test(t) ? Number(t) : NaN; };

  // a window for one of the places: { el, place, at and far = how far one can walk before it closes, close }
  let panel = null;
  function openPanel(p) { closePanel(); toggleDrawer(false); $("map").hidden = true; panel = p; $(p.el).hidden = false; refit(); }
  function closePanel() { if (!panel) return; const p = panel; panel = null; $(p.el).hidden = true; refit(); if (p.close) p.close(); actions(true); }
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; if (tag === "button") n.type = "button"; return n; };
  function openTask(t) { openPanel({ el: "task", place: t.id, at: t.at, far: t.far, close: t.close }); $("task-title").textContent = t.title; $("task-note").textContent = t.note; const box = $("task-body"); box.textContent = ""; t.fill(box); $("task-go").textContent = t.go[0]; $("task-go").onclick = t.go[1]; }
  $("task-close").addEventListener("click", () => closePanel());

  // what can be done where the player stands, as buttons
  let shown = "";
  function actions(force) {
    const list = [], close = (p, d) => Math.hypot(p.x - me.x, p.y - me.y) < d, on = (id) => S.talked[id] && !isDone(id), inside = (id) => Wd.place(id).has(Math.round(me.x), Math.round(me.y));
    if (S.started && !talk && !me.onLink) {
      R.acts(list, on, inside, close);
      PEOPLE.filter((p) => close(p, 2.3)).forEach((p) => list.push(["Prata med " + p.name, () => chat(p)]));
      // after some misses there is also a way to the lesson about the same maths
      const hard = PEOPLE.find((p) => on(p.id) && (S.miss[p.id] || 0) >= 2 && (inside(p.id) || close(p, 2.3))), les = hard && host.lesson(Wd.place(hard.id).lesson);
      if (les) list.push(["Öva: " + les, () => practise(hard.id)]);
    }
    const sig = list.map((l) => l[0]).join("|"); if (sig === shown && !force) return; shown = sig;
    const box = $("acts"); box.textContent = ""; list.forEach((l) => { const b = document.createElement("button"); b.type = "button"; b.textContent = l[0]; b.addEventListener("click", l[1]); box.append(b); }); box.list = list;
  }
  function practise(id) { save(); host.openLesson(Wd.place(id).lesson); }
  function quest() {
    const next = PEOPLE.find((p) => !isDone(p.id));
    $("q-title").textContent = next ? Wd.place(next.id).name : D.finished[0]; $("q-text").textContent = next ? R.quest(next.id, Boolean(S.talked[next.id])) : D.finished[1];
    $("flies").textContent = S[D.find.save].length + " / " + Wd.finds.length; $("lit").textContent = PEOPLE.filter((p) => isDone(p.id)).length + " / " + PEOPLE.length;
  }

  // ===== the camp =====
  let holding = null; const pics = {}; Object.keys(ITEMS).forEach((i) => { pics[i] = A.furniture[i](); });
  function drawer() {
    const have = owned(), free = have.filter((i) => !S.camp.some((c) => c.id === i)), box = $("d-items"); box.textContent = "";
    $("d-text").textContent = !have.length ? "Du har inga saker än. Varje gång du hjälper någon får du något till lägret." : holding ? "Välj en tom ruta på gräset vid lägerelden." : free.length ? "Välj en sak och tryck sedan på en ruta i lägret. Tryck på en utställd sak för att ta upp den." : "Allt står ute. Tryck på en sak i lägret för att flytta den.";
    free.forEach((i) => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-pressed", String(holding === i)); const c = A.canvas(68, 48), s = pics[i].c; c.getContext("2d").drawImage(s, (68 - s.width) >> 1, Math.max(0, (48 - s.height) >> 1)); b.append(c, ITEMS[i][0]); b.addEventListener("click", () => { holding = holding === i ? null : i; drawer(); }); box.append(b); });
  }
  function toggleDrawer(open) { const d = $("drawer"); d.hidden = open === undefined ? !d.hidden : !open; holding = null; if (!d.hidden) { closePanel(); $("map").hidden = true; drawer(); if (Math.hypot(me.x - 9, me.y - 26) > 7 && owned().length) walkTo(10, 28); } }
  function furnish(x, y) {
    const c = campAt(x, y);
    if (!holding && c) { S.camp.splice(S.camp.indexOf(c), 1); holding = c.id; drawer(); save(); return true; }
    if (!holding) return false;
    if (Math.hypot(x - 9, y - 27) > 6 || !open(x, y) || c || (Math.round(me.x) === x && Math.round(me.y) === y)) { toast("Där går det inte. Välj en tom ruta nära lägerelden.", true); return true; }
    S.camp.push({ id: holding, x: x, y: y }); holding = null; burst(x, y, 10); save(); drawer(); return true;
  }

  // ===== drawing =====
  const cv = $("view"), g = cv.getContext("2d"), dark = A.canvas(8, 8), dg = dark.getContext("2d");
  let zoom = 0, Z = 2, vw = 0, vh = 0, cam = null, hover = null, time = 0;
  let fit = 1; // on a small screen a wide place is shown a little smaller while its window is open
  function refit() { const f = panel && Wd.place(panel.place).wide && innerWidth < 700 ? 0.8 : 1, w = vw, h = vh; if (f === fit) return; fit = f; resize(); if (cam) { cam[0] += (w - vw) / 2; cam[1] += (h - vh) / 2; } }
  function resize() { const r = window.devicePixelRatio || 1, base = innerWidth < 700 ? 1.6 : innerWidth > 1700 ? 2.6 : 2; Z = Math.max(1, Math.round(base * fit * r * Math.pow(1.4, zoom))); vw = Math.ceil(innerWidth * r / Z); vh = Math.ceil(innerHeight * r / Z); cv.width = dark.width = vw; cv.height = dark.height = vh; cv.style.width = vw * Z / r + "px"; cv.style.height = vh * Z / r + "px"; g.imageSmoothingEnabled = dg.imageSmoothingEnabled = false; }
  addEventListener("resize", resize);
  const hole = (() => { const c = A.canvas(128, 64), q = c.getContext("2d"); for (let y = 0; y < 64; y++) for (let x = 0; x < 128; x++) { const d = Math.hypot((x - 63.5) / 64, (y - 31.5) / 32); const a = Math.max(0, Math.min(1, (1 - d) * 1.9)), b = Math.floor(a * 6 + (((x + y) & 1) ? 0.35 : 0)) / 6; if (b > 0) { q.fillStyle = "rgba(0,0,0," + Math.min(1, b) + ")"; q.fillRect(x, y, 1, 1); } } return c; })();
  const warm = (() => { const c = A.canvas(64, 32), q = c.getContext("2d"); for (let y = 0; y < 32; y++) for (let x = 0; x < 64; x++) { const a = Math.max(0, 1 - Math.hypot((x - 31.5) / 32, (y - 15.5) / 16)); if (a > 0) { q.fillStyle = "rgba(255,190,90," + Math.floor(a * 5) / 5 * 0.22 + ")"; q.fillRect(x, y, 1, 1); } } return c; })();
  const sx = (x, y) => Math.round((x - y) * 16 + Wd.ox - cam[0]), sy = (x, y) => Math.round((x + y) * 8 + Wd.oy - cam[1]);
  function findRipples() { const list = []; const r = A.random(5); for (let i = 0; i < 900; i++) { const x = r() * Wd.size[0] | 0, y = r() * Wd.size[1] | 0, u = (x - Wd.ox) / 32 + (y - Wd.oy) / 16, v = (y - Wd.oy) / 16 - (x - Wd.ox) / 32; let far = true; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (Wd.type(Math.round(u) + a, Math.round(v) + b)) far = false; if (far) list.push([x, y, r() * 6.28, 3 + r() * 6 | 0]); } return list; }
  const lights = [];
  function light(x, y, r, a, warmth) { lights.push([x, y, r, a === undefined ? 1 : a, warmth || 0]); }
  function tileMark(x, y, fill, edge) { const X = sx(x, y), Y = sy(x, y), d = [[X, Y - 8], [X + 16, Y], [X, Y + 8], [X - 16, Y]]; if (fill) { g.globalAlpha = 0.35; A.poly(g, d, fill); g.globalAlpha = 1; } for (let i = 0; i < 4; i++) A.line(g, d[i][0], d[i][1], d[(i + 1) % 4][0], d[(i + 1) % 4][1], edge); }
  function drawBeam(b) {
    const o = b.p.o, end = b.x0 + (b.x1 - b.x0) * Math.min(1, b.t), P = (x) => { const y = b.k * x + b.m; return [sx(o[0] + x, o[1] - y), sy(o[0] + x, o[1] - y) - 1]; }, a = P(b.x0), c = P(end), pal2 = COLORS[b.color], pulse = calm ? 0 : Math.sin(time * 9) * 0.12;
    g.globalAlpha = b.fade === undefined ? 1 : Math.max(0, b.fade);
    g.globalAlpha *= 0.3 + pulse; A.line(g, a[0] - 3, a[1] - 2, c[0] - 3, c[1] - 2, pal2[1], 7); g.globalAlpha = b.fade === undefined ? 0.85 : Math.max(0, b.fade); A.line(g, a[0] - 1, a[1] - 1, c[0] - 1, c[1] - 1, pal2[1], 3); A.line(g, a[0], a[1], c[0], c[1], pal2[0], 1); g.globalAlpha = 1;
  }
  function drawActor(a) {
    let f = a.f, flip = a.flip, z = a.onLink ? 3 : 0; if (a.leap) { const l = a.leap, t = Math.hypot(a.x - l[0], a.y - l[1]) / (Math.hypot(l[2] - l[0], l[3] - l[1]) || 1); z = Math.round(Math.sin(Math.min(1, t) * Math.PI) * 9); f = 1; } if (a.dance > 0) { f = [1, 0, 3, 0][Math.floor(time * 6) % 4]; flip = Math.floor(time * 1.5) % 2 === 0; z = Math.abs(Math.sin(time * 9)) * 4 | 0; }
    const s = (a.back && !(a.dance > 0) ? a.spr.back : a.spr.front)[f], X = sx(a.x, a.y), Y = sy(a.x, a.y);
    g.globalAlpha = 0.28; g.fillStyle = "#1b1830"; g.fillRect(X - 7, Y - 1, 14, 3); g.fillRect(X - 5, Y - 2, 10, 5); g.globalAlpha = 1;
    if (flip) { g.save(); g.scale(-1, 1); g.drawImage(s.c, -X - s.c.width + s.ax, Y - s.ay - z); g.restore(); } else g.drawImage(s.c, X - s.ax, Y - s.ay - z);
  }
  function draw(dt) {
    let fx = me.x, fy = me.y, mx0 = 0, my0 = 14;
    if (panel) { const p = Wd.place(panel.place), r = (window.devicePixelRatio || 1) / Z, wide = innerWidth > 900; fx = p.o[0] + (p.x[0] + p.x[1]) / 2; fy = p.o[1] - (p.y[0] + p.y[1]) / 2; mx0 = wide ? 170 * r : 0; my0 = wide ? 0 : -130 * r; }
    if (!$("drawer").hidden && Math.hypot(me.x - 9, me.y - 26) < 9) { fx = 9; fy = 27; if (innerWidth <= 900) my0 = -150 * (window.devicePixelRatio || 1) / Z; }
    const want = [(fx - fy) * 16 + Wd.ox - vw / 2 + mx0, (fx + fy) * 8 + Wd.oy - vh / 2 - my0]; if (!cam || calm) cam = want.slice(); else { const q = Math.min(1, dt * 5); cam[0] += (want[0] - cam[0]) * q; cam[1] += (want[1] - cam[1]) * q; }
    const keepCam = cam; cam = [Math.round(cam[0]), Math.round(cam[1])]; lights.length = 0;
    g.fillStyle = "#2f6fa8"; g.fillRect(0, 0, vw, vh); g.drawImage(land, -cam[0], -cam[1]);
    if (!calm) { g.fillStyle = "#a9dcf0"; ripples.forEach((r) => { const s = Math.sin(time * 1.4 + r[2]); if (s > 0.55) g.fillRect(r[0] - cam[0] + Math.round(s * 3), r[1] - cam[1], r[3], 1); }); }
    const near = Wd.PLACES.filter((p) => { const x = Math.max(p.x[0], Math.min(p.x[1], me.x - p.o[0])), y = Math.max(p.y[0], Math.min(p.y[1], p.o[1] - me.y)); return Math.hypot(me.x - p.o[0] - x, p.o[1] - me.y - y) < 3; });
    // the grid also lies over the water, faintly
    near.forEach((p) => { if (!p.grid || isDone(p.id)) return; for (let y = p.y[0]; y <= p.y[1]; y++) for (let x = p.x[0]; x <= p.x[1]; x++) { const t = p.tile(x, y); if (!Wd.type(t[0], t[1])) { g.globalAlpha = 0.4; tileMark(t[0], t[1], null, "#c5e8f7"); g.globalAlpha = 1; } } });
    bridges.forEach((b) => { b.t = Math.min(1, b.t + dt * 0.9); const n = Math.round(Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1]) * 3.2), L = Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1]), ux = (b.b[0] - b.a[0]) / L, uy = (b.b[1] - b.a[1]) / L; for (let pass = 0; pass < 2; pass++) for (let i = 1; i < n; i++) { if (i / n > b.t) break; const x = b.a[0] + (b.b[0] - b.a[0]) * i / n, y = b.a[1] + (b.b[1] - b.a[1]) * i / n, w = 0.44, h = 0.13, q = (s, t) => { const X = x - uy * s * w + ux * t * h, Y = y + ux * s * w + uy * t * h; return [(X - Y) * 16 + Wd.ox - cam[0], (X + Y) * 8 + Wd.oy - cam[1] - (pass ? 3 : -1)]; }; A.poly(g, [q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)], pass ? (i % 2 ? "#ffe9a8" : "#ffd36b") : "#a8663f"); } });
    const view = { g: g, sx: sx, sy: sy, near: near, time: time, dt: dt, light: light, mark: tileMark, beam: drawBeam, hover: hover }; if (R.under) R.under(view);
    if (hover && (Wd.type(hover[0], hover[1]) || Wd.walk.has(Wd.key(hover[0], hover[1]))) && S.started) tileMark(hover[0], hover[1], holding ? "#ffd866" : null, open(hover[0], hover[1]) || links[Wd.key(hover[0], hover[1])] ? "#ffffff" : "#ff95a5");
    if (me.path.length) { const t = me.path[me.path.length - 1]; tileMark(t[0], t[1], "#ffffff", "#ffffff"); }
    // things and people, the ones in front last
    const list = []; const X0 = -80, X1 = vw + 80, Y0 = -30, Y1 = vh + 190;
    Wd.things.forEach((t) => { if (t.hidden || t.gone >= 1) return; const X = sx(t.x, t.y), Y = sy(t.x, t.y); if (X > X0 && X < X1 && Y > Y0 && Y < Y1) list.push([t.flat ? -1 : t.x + t.y + (t.depth || 0), 0, t, X, Y]); });
    S.camp.forEach((c) => list.push([c.id === "matta" ? -1 : c.x + c.y, 0, { s: pics[c.id], x: c.x, y: c.y, camp: c }, sx(c.x, c.y), sy(c.x, c.y)]));
    const crowd = PEOPLE.concat(walkers, [pal, me]); crowd.forEach((a) => list.push([a.x + a.y + 0.05, 1, a]));
    list.sort((a, b) => a[0] - b[0]);
    const mx = sx(me.x, me.y), my = sy(me.x, me.y), md = me.x + me.y;
    list.forEach((l) => {
      if (l[1]) return drawActor(l[2]);
      const t = l[2], s = t.frames ? t.frames[calm ? 0 : Math.floor(time * (t.fps || 8)) % t.frames.length] : t.s, x = l[3] - s.ax, y = l[4] - s.ay + (t.sink || 0);
      if (t.gone) t.gone += dt * 0.6;
      const hides = !t.camp && l[0] > md + 0.1 && s.c.height > 30 && mx > x + 3 && mx < x + s.c.width - 3 && my - 18 > y && my - 34 < y + s.c.height - 12;
      g.globalAlpha = t.gone ? Math.max(0, 1 - t.gone) : hides ? 0.38 : 1; g.drawImage(s.c, x, y); g.globalAlpha = 1;
      if (t.name === "fire") light(t.x, t.y, 6, 1, 1); if (t.glow) light(t.x, t.y, 1.6, 0.8); if (t.name === "lamp") light(t.x, t.y, 4, 1, 1); if (t.lit) light(t.x, t.y, 3, 1); if (t.name === "lens") light(t.x, t.y, 4, 1, 1); if (t.camp && /lykta|teleskop|kristall$|burk|blomma/.test(t.camp.id)) light(t.x, t.y, 3, 0.9, 0.7);
    });
    // fireflies or butterflies
    const found = S[D.find.save];
    Wd.finds.forEach((f, i) => { if (found.includes(i)) return; const a = calm ? 0 : time * 1.3 + i, X = sx(f[0], f[1]), Y = sy(f[0], f[1]) - 14; if (X < -20 || X > vw + 20 || Y < -20 || Y > vh + 20) return; light(f[0], f[1], 1.7, 0.75); f.dots = [0, 1, 2, 3].map((k) => [X + Math.round(Math.cos(a + k * 1.6) * (6 + k)), Y + Math.round(Math.sin(a * 1.4 + k * 2.1) * 6)]); });
    // the dark
    light(me.x, me.y, 5.2, 1, 0.5); PEOPLE.forEach((p) => light(p.x, p.y, 3, 0.85, 0.6)); near.forEach((p) => { if (!isDone(p.id)) light(p.o[0] + (p.x[0] + p.x[1]) / 2, p.o[1] - (p.y[0] + p.y[1]) / 2, 9.5, p.glow || 0.75); });
    beams.forEach((b) => { for (let i = 0; i <= 5; i++) { const x = b.x0 + (b.x1 - b.x0) * Math.min(1, b.t) * i / 5; light(b.p.o[0] + x, b.p.o[1] - (b.k * x + b.m), 2.4, 0.8 * (b.fade === undefined ? 1 : Math.max(0, b.fade))); } });
    Wd.PLACES.forEach((p) => { if (!glow[p.id]) return; glow[p.id] = Math.min(1, glow[p.id] + dt / 2.6); const e = 1 - Math.pow(1 - glow[p.id], 3); light(p.light[0], p.light[1], p.light[2] * e * (p.id === D.last ? 1.7 : 1.15), 1); });
    if (isDone(D.last)) night = Math.max(0, night - dt / 3);
    if (night > 0) {
      dg.globalCompositeOperation = "source-over"; dg.clearRect(0, 0, vw, vh); dg.fillStyle = "rgba(" + D.cover.join() + "," + (D.thick - 0.04 * PEOPLE.filter((p) => isDone(p.id)).length) * night + ")"; dg.fillRect(0, 0, vw, vh); dg.globalCompositeOperation = "destination-out";
      lights.forEach((l) => { const w = l[2] * 23, h = w / 2; dg.globalAlpha = l[3]; dg.drawImage(hole, Math.round(sx(l[0], l[1]) - w), Math.round(sy(l[0], l[1]) - 8 - h), Math.round(w * 2), Math.round(h * 2)); }); dg.globalAlpha = 1; g.drawImage(dark, 0, 0);
      g.globalCompositeOperation = "lighter"; lights.forEach((l) => { if (!l[4]) return; const w = l[2] * 17; g.globalAlpha = l[4] * night * D.warm; g.drawImage(warm, Math.round(sx(l[0], l[1]) - w), Math.round(sy(l[0], l[1]) - 10 - w / 2), Math.round(w * 2), Math.round(w)); }); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    }
    // the light itself and the numbers are seen in the dark
    for (let i = beams.length - 1; i >= 0; i--) { const b = beams[i]; const was = b.t; b.t += dt / (calm ? 0.05 : 0.8); if (b.t > 1 && was <= 1) { if (b.then) b.then(); } if (b.t > 1 && !b.keep) { b.age = (b.age || 0) + dt; const stay = b.color === "miss" ? 6 : 1.2; if (b.age > stay) b.fade = 1 - (b.age - stay); if (b.age > stay + 1) { beams.splice(i, 1); continue; } } drawBeam(b); }
    if (R.over) R.over(view);
    if (D.rain && night > 0) rain();
    near.forEach((p) => Wd.stones.forEach((s) => { if (s.p === p) g.drawImage(s.s.c, sx(s.x, s.y) - s.s.ax + (s.dx || 0), sy(s.x, s.y) - s.s.ay + (s.dy || 0)); }));
    Wd.finds.forEach((f, i) => { if (!f.dots || found.includes(i)) { f.dots = null; return; } if (D.find.look === "butterfly") flutter(f, i); else if (D.find.look === "star") { const q = STAR.c, h = calm ? 0 : Math.round(Math.abs(Math.sin(time * 2 + i)) * 3); g.drawImage(q, sx(f[0], f[1]) - STAR.ax, sy(f[0], f[1]) - STAR.ay - h); } else f.dots.forEach((d, k) => { if (!calm && Math.sin(time * 5 + k * 2 + i) < -0.5) return; g.fillStyle = "#6f8f2f"; g.fillRect(d[0] - 1, d[1], 4, 2); g.fillStyle = "#f4ff9a"; g.fillRect(d[0], d[1], 2, 2); }); f.dots = null; });
    sparks = sparks.filter((s) => s.t < s.life); sparks.forEach((s) => { s.t += dt; s.vy += 70 * dt; g.fillStyle = s.c; g.fillRect(sx(s.x, s.y) + Math.round(s.vx * s.t), sy(s.x, s.y) - 10 + Math.round(s.vy * s.t), 2, 2); });
    // a mark over the person who needs help
    PEOPLE.forEach((p) => { if (isDone(p.id) || S.talked[p.id] || talk) return; const X = sx(p.x, p.y), Y = sy(p.x, p.y) - 66 - (calm ? 0 : Math.round(Math.abs(Math.sin(time * 3)) * 4)); g.fillStyle = "#1b1830"; g.fillRect(X - 4, Y - 1, 8, 15); g.fillStyle = "#ffd24a"; g.fillRect(X - 2, Y + 1, 4, 7); g.fillRect(X - 2, Y + 10, 4, 2); });
    placeBubble(); cam = keepCam;
  }
  const drops = Array.from({ length: 150 }, (v, i) => [A.hash(i, 1), A.hash(i, 2), 0.7 + A.hash(i, 3) * 0.6]);
  function rain() { // falls everywhere but where the weather has cleared
    g.fillStyle = "#cfe3ff"; g.globalAlpha = 0.5 * night;
    drops.forEach((d) => { const t = calm ? 0 : time * d[2], X = Math.round(((d[0] * vw - t * 60 - cam[0]) % vw + vw) % vw), Y = Math.round(((d[1] * vh + t * 330 - cam[1]) % vh + vh) % vh), a = (X + cam[0] - Wd.ox) / 32, b = (Y + cam[1] - Wd.oy) / 16, x = a + b, y = b - a; if (PEOPLE.some((p) => { const l = isDone(p.id) && Wd.place(p.id).light; return l && Math.hypot(x - l[0], y - l[1]) < l[2] * (p.id === D.last ? 1.7 : 0.95); })) return; for (let i = 0; i < 4; i++) g.fillRect(X - i, Y + i * 2, 1, 2); });
    g.globalAlpha = 1;
  }
  function flutter(f, i) { // two butterflies, with wings that open and close
    [0, 2].forEach((k) => {
      const d = f.dots[k], w = calm || Math.sin(time * 14 + k + i) > -0.2 ? 5 : 2, c = [["#ff8f5a", "#ffe08a"], ["#5fa8ff", "#e3f6ff"], ["#e8609a", "#ffd6de"]][(i + k / 2) % 3];
      [-1, 1].forEach((s) => { const R1 = (x, y, a, b, q) => { g.fillStyle = q; g.fillRect(d[0] + (s < 0 ? -x - a : x + 1), d[1] + y, a, b); }; R1(0, -4, w, 5, INK); R1(0, -5, w + 1, 4, INK); R1(0, 0, w - 1, 5, INK); R1(0, -4, w, 3, c[0]); R1(0, -1, w - 1, 2, c[0]); R1(0, 1, w - 2, 3, c[0]); if (w > 2) { R1(2, -3, 2, 1, c[1]); R1(1, 2, 1, 1, c[1]); } });
      g.fillStyle = INK; g.fillRect(d[0], d[1] - 4, 1, 8);
    });
  }
  const INK = "#1b1830", STAR = A.star();
  function placeBubble() { if (!talk || !cam) return; const r = window.devicePixelRatio || 1, q = Z / r, X = sx(talk.who.x, talk.who.y) * q, Y = (sy(talk.who.x, talk.who.y) - 58) * q, w = bubble.offsetWidth, h = bubble.offsetHeight, left = Math.max(10, Math.min(innerWidth - w - 10, X - w / 2)); bubble.style.left = left + "px"; bubble.style.top = Math.max(10, Y - h - 12) + "px"; bubble.style.setProperty("--tail", Math.max(18, Math.min(w - 18, X - left)) + "px"); }

  // ===== the map =====
  function lessons() { const ul = $("m-list"); ul.textContent = ""; Wd.PLACES.forEach((p) => { const t = host.lesson(p.lesson); if (!t) return; const li = el("li"), b = el("button", t); b.append(el("small", p.name)); b.addEventListener("click", () => practise(p.id)); li.append(b); ul.append(li); }); $("m-less").hidden = !ul.children.length; }
  function showMap() {
    const m = $("map"); m.hidden = !m.hidden; if (m.hidden) return; toggleDrawer(false); closePanel(); $("m-title").textContent = "Karta: " + D.name.toLowerCase(); const go = $("m-go"); go.textContent = ""; ORDER.filter((r) => r !== S.region && S.open.includes(r)).forEach((r) => { const b = el("button", "Res till " + Regions[r].name.toLowerCase(), "big"); b.addEventListener("click", () => travel(r)); go.append(b); }); lessons();
    const c = $("m-view"), q = c.getContext("2d"), k = 0.5, d = A.canvas(c.width, c.height), dq = d.getContext("2d"), ox = 40, oy = 70, X = (x, y) => ((x - y) * 16 + Wd.ox) * k - ox, Y = (x, y) => ((x + y) * 8 + Wd.oy) * k - oy;
    q.drawImage(land, ox / k, oy / k, c.width / k, c.height / k, 0, 0, c.width, c.height);
    Wd.things.filter((t) => t.solid && !t.gone).sort((a, b) => a.x + a.y - b.x - b.y).forEach((t) => q.drawImage(t.s.c, X(t.x, t.y) - t.s.ax * k, Y(t.x, t.y) - t.s.ay * k, t.s.c.width * k, t.s.c.height * k));
    if (!isDone(D.last)) { dq.fillStyle = "rgba(" + D.cover.join() + ",.8)"; dq.fillRect(0, 0, d.width, d.height); dq.globalCompositeOperation = "destination-out"; const hol = (x, y, r) => dq.drawImage(hole, X(x, y) - r * 12, Y(x, y) - r * 6, r * 24, r * 12); hol(9, 26, 7); hol(me.x, me.y, 5); Wd.PLACES.forEach((p) => { if (isDone(p.id)) hol(p.light[0], p.light[1], p.light[2]); }); q.drawImage(d, 0, 0); }
    PEOPLE.forEach((p) => { q.fillStyle = "#1b1830"; q.fillRect(X(p.x, p.y) - 5, Y(p.x, p.y) - 5, 10, 10); q.fillStyle = isDone(p.id) ? "#8fd66a" : "#ffd24a"; q.fillRect(X(p.x, p.y) - 3, Y(p.x, p.y) - 3, 6, 6); });
    q.fillStyle = "#1b1830"; q.fillRect(X(me.x, me.y) - 7, Y(me.x, me.y) - 7, 14, 14); q.fillStyle = "#ff6b7d"; q.fillRect(X(me.x, me.y) - 5, Y(me.x, me.y) - 5, 10, 10);
  }

  // ===== controls =====
  function tileUnder(e) { const r = window.devicePixelRatio || 1, x = e.clientX * r / Z + Math.round(cam[0]) - Wd.ox, y = e.clientY * r / Z + Math.round(cam[1]) - Wd.oy; return [Math.round(x / 32 + y / 16), Math.round(y / 16 - x / 32), x + Wd.ox - Math.round(cam[0]), y + Wd.oy - Math.round(cam[1])]; }
  cv.addEventListener("pointermove", (e) => { if (cam && e.pointerType === "mouse") hover = tileUnder(e); }); cv.addEventListener("pointerleave", () => { hover = null; });
  cv.addEventListener("click", (e) => {
    if (!S.started || !cam) return; const t = tileUnder(e); hush();
    if (!$("drawer").hidden && furnish(t[0], t[1])) return;
    if (R.click && R.click(t[0], t[1])) return;
    const who = PEOPLE.find((p) => { const X = sx(p.x, p.y), Y = sy(p.x, p.y); return Math.abs(t[2] - X) < 11 && t[3] < Y + 4 && t[3] > Y - 52; });
    if (who) return Math.hypot(who.x - me.x, who.y - me.y) < 2 ? chat(who) : walkTo(who.x, who.y, () => chat(who));
    if (Wd.type(t[0], t[1]) || Wd.walk.has(Wd.key(t[0], t[1])) || (R.stone && R.stone(t[0], t[1]))) walkTo(t[0], t[1]);
  });
  const held = {}, tapped = {}; // a tap counts even when it is over before the next picture
  addEventListener("keydown", (e) => {
    const typing = /INPUT/.test(e.target.tagName);
    if (e.key === "Escape") { closePanel(); hush(); $("map").hidden = true; toggleDrawer(false); if (!$("end").hidden) $("end").hidden = true; return; }
    if (!S.started || typing) return; const k = { ArrowUp: "u", w: "u", ArrowDown: "d", s: "d", ArrowLeft: "l", a: "l", ArrowRight: "r", d: "r" }[e.key]; if (k) { held[k] = tapped[k] = true; hush(); e.preventDefault(); return; }
    if ((e.key === "e" || e.key === "E") && !talk && $("acts").list && $("acts").list[0]) $("acts").list[0][1]();
  });
  addEventListener("keyup", (e) => { const k = { ArrowUp: "u", w: "u", ArrowDown: "d", s: "d", ArrowLeft: "l", a: "l", ArrowRight: "r", d: "r" }[e.key]; if (k) held[k] = false; }); addEventListener("blur", () => { Object.keys(held).forEach((k) => { held[k] = false; }); });
  function keys() {
    const on = (k) => (held[k] || tapped[k] ? 1 : 0), a = on("r") - on("l"), b = on("d") - on("u"); tapped.u = tapped.d = tapped.l = tapped.r = false; if (me.path.length || me.leap || me.ride) return; if (!a && !b) return; arrive = null; me.dance = 0;
    const dx = Math.sign(a + b), dy = Math.sign(b - a), x = Math.round(me.x), y = Math.round(me.y);
    const over = (links[Wd.key(x, y)] || []).find((t) => { const p = (t[0] - x) - (t[1] - y), q = (t[0] - x) + (t[1] - y); return a * p > 0 || (!a && b * q > 0); });
    if (over && !open(x + dx, y + dy)) { me.path = [over]; return; }
    if (R.walk && ((R.stone && R.stone(x, y)) || (R.stone && R.stone(x + dx, y + dy)))) { R.walk(x + dx, y + dy); return; }
    const go = [[dx, dy], [dx, 0], [0, dy]].find((d) => (d[0] || d[1]) && open(x + d[0], y + d[1]) && (!d[0] || !d[1] || (open(x + d[0], y) && open(x, y + d[1])))); if (go) me.path = [[x + go[0], y + go[1]]]; else face(me, x + dx, y + dy);
  }
  $("leave").addEventListener("click", () => host.leave());
  $("t-map").addEventListener("click", showMap); $("m-close").addEventListener("click", showMap); $("t-camp").addEventListener("click", () => toggleDrawer()); $("d-close").addEventListener("click", () => toggleDrawer(false));
  $("t-dance").addEventListener("click", () => { if (me.leap || me.ride) return; me.path = []; me.dance = me.dance > 0 ? 0 : 6; pal.dance = me.dance; walkers.concat(PEOPLE).forEach((w) => { if (me.dance && Math.hypot(w.x - me.x, w.y - me.y) < 5) w.dance = 5; }); });
  $("t-in").addEventListener("click", () => { zoom = Math.min(2, zoom + 1); resize(); }); $("t-out").addEventListener("click", () => { zoom = Math.max(-1, zoom - 1); resize(); });
  $("end-close").addEventListener("click", () => { $("end").hidden = true; }); $("end-next").addEventListener("click", () => { $("end").hidden = true; travel(D.end.next[0]); });

  // ===== the start: make your own explorer =====
  const pv = $("p-view").getContext("2d"); let turn = 0;
  function preview() { pv.imageSmoothingEnabled = false; pv.clearRect(0, 0, 74, 70); const p = me.spr[turn > 1 ? "back" : "front"][0], q = pal.spr.front[0]; const dr = (s, x, y, f) => { pv.save(); if (f) { pv.scale(-1, 1); pv.drawImage(s.c, -x - s.c.width, y); } else pv.drawImage(s.c, x, y); pv.restore(); }; dr(q, 50 - q.ax, 62 - q.ay, true); dr(p, 4, 4, turn % 2 === 1); }
  function options() {
    const box = $("p-opts");
    // a row with a name, what is chosen and a button on each side; choose(-1 or 1) changes it and draw(b) shows it
    const row = (name, draw, choose) => {
      const r = el("div", undefined, "opt"), v = el("b"), mk = (d, t) => { const b = el("button", d < 0 ? "‹" : "›"); b.setAttribute("aria-label", name + ", " + t); b.addEventListener("click", () => { choose(d); dress(); rows.forEach((f) => f()); }); return b; };
      rows.push(() => draw(v)); draw(v); r.append(el("span", name), mk(-1, "föregående"), v, mk(1, "nästa")); box.append(r);
    };
    const rows = [], turnTo = (list, i, d) => (i + d + list.length) % list.length, dot = (v, c) => { v.style.background = c; v.className = "dot"; };
    Object.keys(NAMES).forEach((k) => row(NAMES[k], (v) => { const x = LOOKS[k][S.look[k]]; if (k === "style") v.textContent = ["kort", "långt", "knut", "lockigt"][x]; else dot(v, x); }, (d) => { S.look[k] = turnTo(LOOKS[k], S.look[k], d); }));
    if (own) {
      const r = el("div", undefined, "opt own"), v = el("b", own.name); v.append(el("small", KINDS[own.kind].name.toLowerCase())); r.append(el("span", "Djur"), v); box.append(r);
      $("s-pet").textContent = "Ta med " + own.name; return;
    }
    row("Djur", (v) => { v.textContent = KINDS[S.look.pet].name.toLowerCase().replace("kakadua", "\u00adkakadua"); }, (d) => { S.look.pet = A.PETS[turnTo(A.PETS, A.PETS.indexOf(S.look.pet), d)]; S.look.coat = 0; });
    row("Djurets färg", (v) => { const c = KINDS[S.look.pet].colors[S.look.coat]; dot(v, c.body); v.title = c.name; }, (d) => { S.look.coat = turnTo(KINDS[S.look.pet].colors, S.look.coat, d); });
  }
  function dress() { me.spr = A.person(lookOf(S.look)); pal.spr = petSprites(); preview(); }
  $("p-turn").addEventListener("click", () => { turn = (turn + 1) % 4; preview(); });
  function begin() { const from = document.querySelector("[name=from]:checked"); if (!S.started && from && from.value !== S.region) { S.open = ORDER.slice(0, ORDER.indexOf(from.value) + 1); enter(from.value, Regions[from.value].start); } S.started = true; $("start").hidden = true; document.body.classList.add("on"); quest(); actions(true); save(); }
  $("go").addEventListener("click", begin);
  $("again").addEventListener("click", () => { if ($("again").dataset.sure) { wiped = true; host.save(null); location.reload(); } else { $("again").dataset.sure = "1"; $("again").textContent = "Säker? Allt börjar om"; } });
  let wiped = false;

  // ===== going to a region =====
  const scenes = {};
  const E = { S, me, pal, calm, sv, read, isDone, person, actor, face, toast, missed, shoot, burst, restore, link, bridge, hop, walkTo, el, openTask, openPanel, closePanel, actions, quest, save, travel, unlock: (id) => { if (!S.open.includes(id)) S.open.push(id); }, heel: (dx, dy) => { trail.length = 0; pal.path = []; pal.x = me.x + dx; pal.y = me.y + dy; pal.f = 0; }, light, panel: () => panel, world: () => Wd, walkers: () => walkers, people: () => PEOPLE };
  function enter(id, at) {
    S.region = id; D = Regions[id]; const old = scenes[id];
    if (old) ({ R, Wd, PEOPLE, walkers, links, beams, bridges, glow, land, ripples, night } = old);
    else {
      Wd = window.World.make(D.map); walkers = []; links = {}; beams = []; bridges = []; glow = {}; night = isDone(D.last) ? 0 : 1; land = Wd.paint(); ripples = findRipples();
      PEOPLE = D.people.map((p) => { const a = actor(p.at[0], p.at[1], A.person(p.look), p); Wd.blocked.add(Wd.key(p.at[0], p.at[1])); return a; });
      R = D.rules(E); R.load(); PEOPLE.forEach((p) => { if (isDone(p.id)) { glow[p.id] = 1; change(p.id, true); } }); bridges.forEach((b) => { b.t = 1; }); beams.forEach((b) => { b.t = 1; });
      scenes[id] = { R, Wd, PEOPLE, walkers, links, beams, bridges, glow, land, ripples, night };
    }
    const p = at && open(at[0], at[1]) ? at : D.start; me.x = p[0]; me.y = p[1]; pal.x = p[0] - 1; pal.y = p[1]; me.path = []; pal.path = []; trail.length = 0; me.leap = null; arrive = null; cam = null; hover = null; sparks = [];
    cv.setAttribute("aria-label", D.name + " sedd snett uppifrån, med din utforskare i mitten"); $("lit-l").textContent = D.count + " "; $("flies-l").textContent = D.find.title + " "; $("flies-i").className = "i-" + D.find.look; $("lit-i").className = D.find.look === "fly" ? "i-lamp" : "i-sun"; quest();
  }
  function travel(id) { // the camp comes along, so that is where the journey ends
    if (me.ride) return;
    if (scenes[S.region]) scenes[S.region].night = night;
    closePanel(); hush(); toggleDrawer(false); $("map").hidden = true; if (!S.open.includes(id)) S.open.push(id); $("trip").hidden = false; $("trip-to").textContent = "På väg till " + Regions[id].name.toLowerCase(); held.u = held.d = held.l = held.r = false;
    setTimeout(() => { enter(id, Regions[id].start); actions(true); save(); setTimeout(() => { $("trip").hidden = true; }, 500); }, 80);
  }
  if (S.started) { $("go").textContent = "Fortsätt"; $("again").hidden = false; $("from").hidden = true; }

  // ===== one moment after another =====
  let last = 0, saveIn = 3;
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt; update(dt); draw(dt); requestAnimationFrame(tick);
  }
  function update(dt) {
    if (S.started) keys();
    const moved = step(me, dt); if (!me.path.length && arrive) { const f = arrive; arrive = null; f(); }
    if (moved) { const l = trail[trail.length - 1]; if (!l || Math.hypot(l[0] - me.x, l[1] - me.y) > 0.25) trail.push([me.x, me.y]); }
    while (trail.length > 5 && !(R.petWaits && R.petWaits())) { const t = trail.shift(); pal.path.push(t); } pal.speed = 3.7 + pal.path.length * 0.12; step(pal, dt); if (!moved && !pal.path.length && Math.random() < dt * 0.3) pal.flip = !pal.flip;
    walkers.forEach((w) => { if (w.dance > 0) { w.path = []; return; } if (step(w, dt)) return; w.wait -= dt; if (w.wait < 0 && w.pen) { w.wait = 1 + Math.random() * 5; w.path = [[w.pen[0] + Math.random() * (w.pen[2] - w.pen[0]), w.pen[1] + Math.random() * (w.pen[3] - w.pen[1])]]; } else if (w.wait < 0) { w.wait = 1.5 + Math.random() * 4; const x = w.home[0] + Math.round(Math.random() * 6 - 3), y = w.home[1] + Math.round(Math.random() * 6 - 3); if (open(x, y)) { const r = route(w, [x, y]); if (r && r.length < 9) w.path = r; } } });
    [me, pal].concat(PEOPLE, walkers).forEach((a) => { if (a.dance > 0) a.dance -= dt; });
    const mine = S[D.find.save]; if (S.started) Wd.finds.forEach((f, i) => { if (!mine.includes(i) && Math.hypot(f[0] - me.x, f[1] - me.y) < 1.1) { mine.push(i); burst(f[0], f[1], 10); quest(); save(); const n = mine.length, it = Object.keys(ITEMS).find((k) => ITEMS[k][1] === n && ITEMS[k][2] === D.find.save); toast(it ? "Du har hittat " + n + " " + D.find.many + " och får en sak till lägret: " + ITEMS[it][0].toLowerCase() + "." : "Du hittade " + D.find.one + "!"); } });
    if (R.update) R.update(dt); if (panel && Math.hypot(me.x - panel.at[0], me.y - panel.at[1]) > panel.far) closePanel();
    actions(); saveIn -= dt; if (saveIn < 0 && !wiped) { saveIn = 3; if (S.started && !me.onLink && !me.leap && !me.ride) save(true); }
  }
  resize(); enter(Regions[S.region] ? S.region : "angen", S.at); options(); preview(); requestAnimationFrame(tick);
  window.Expedition = { state: () => S, save: () => { if (S.started && !wiped) save(); }, me: me, walkTo: walkTo, chat: (id) => chat(person(id)), route: route, world: () => Wd, enter: enter, screen: (x, y) => [sx(x, y) * Z / (window.devicePixelRatio || 1), sy(x, y) * Z / (window.devicePixelRatio || 1)] };
}());
