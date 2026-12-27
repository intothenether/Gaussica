// The third region: the dark forest, where the places are about straight lines (åk 7–9). First the map, then the people and the rules.
window.Regions = window.Regions || {};
window.Regions.skogen = (function () {
  "use strict";
  const A = window.Art;
  // The places. o = the tile that is (0, 0); x and y = how far the axes go; light = how far the light reaches when it is restored.
  const PLACES = [
    { id: "lyktor", lesson: "koordinatsystem", axes: true, name: "Lyktstigen", o: [16, 28], x: [0, 8], y: [0, 6], light: [20, 25, 11], floor: true },
    { id: "bron", lesson: "linjara-funktioner-km", axes: true, grid: true,  name: "Första bron", o: [26, 27], x: [0, 6], y: [0, 6], light: [33, 22, 11] },
    { id: "bojen", lesson: "linjara-funktioner-km", axes: true, grid: true,  name: "Den styva strålen", o: [43, 28], x: [0, 3], y: [0, 8], light: [46, 23, 11] },
    { id: "kristaller", lesson: "pyssla-funktioner", axes: true, name: "Kristallporten", o: [49, 27], x: [0, 8], y: [-4, 8], light: [54, 24, 12], floor: true },
    { id: "fyren", lesson: "ekvationssystem", axes: true, name: "Fyren", o: [48, 13], x: [0, 8], y: [0, 8], glow: 0.5, light: [53, 9, 40], floor: true }
  ];

  // ===== the map =====
  function land(x, y, b) {
    if (x >= 27 && x <= 31) return false;                       // the first river
    if (x === 44 || x === 45) return false;                     // the second river
    const oval = b.oval(x, y), inRect = b.inRect;
    if (x < 27) return b.campLand(x, y) || inRect(x, y, 13, 19, 26, 31) || (oval(14, 11, 11, 8) && !(((x - 17) / 3.4) ** 2 + ((y - 10) / 2.6) ** 2 < 1)) || inRect(x, y, 10, 16, 15, 22);
    if (x < 44) return inRect(x, y, 32, 14, 43, 30) || oval(38, 10, 6.4, 7);
    if (inRect(x, y, 46, 18, 62, 32) || inRect(x, y, 50, 15, 53, 18)) return true;
    return y < 17 && (oval(54, 9, 9, 7.4) || inRect(x, y, 47, 4, 58, 14));
  }
  const PATHS = [[[9, 27], [13, 26], [16, 28], [20, 26], [24, 24], [26, 25]], [[13, 26], [13, 20], [12, 15], [9, 11], [12, 6]], [[32, 22], [37, 22], [40, 25], [43, 25]], [[37, 22], [37, 15], [38, 9]], [[46, 21], [48, 21], [51, 18], [51, 14], [50, 10], [53, 8], [56, 7]], [[48, 21], [48, 30], [49, 30]]];
  function ground(x, y, t) {
    if (t && ((x === 26 && y >= 21 && y <= 27) || (x === 43 && y >= 20 && y <= 28))) t = "s";
    return (x === 32 && y === 22) || (x === 46 && y === 21) || (x === 26 && y === 25) ? "w" : t;
  }
  function build(b) {
    const { W, H, LIFT, things, blocked, key, type, put, area, cottage, inRect } = b;
    // cottages, lit when their place is restored
    cottage(18, 20, 4, 2, { wall: "#b5483f", roof: "#5a5f8a", door: "#3d6f5a", h: 28, r: 20 }, "lyktor");
    cottage(38, 15, 4, 3, { wall: "#e2b45c", roof: "#a8503f", door: "#3d5a8a" }, "bron");
    cottage(37, 26, 3, 3, { wall: "#6f8f6a", roof: "#5b4a6c", door: "#c9604f", h: 28, r: 24 }, "bron");
    cottage(59, 19, 3, 3, { wall: "#8a74b9", roof: "#3f5a6c", door: "#e8a746" }, "kristaller");
    cottage(6, 8, 3, 3, { wall: "#8b6650", roof: "#4f7a55", door: "#5b4a9c", h: 26, r: 22 }, "lyktor");
    const tower = put("lighthouse", 57, 6, A.lighthouse(false), { on: A.lighthouse(true), by: "fyren", tiles: area(56, 5, 3, 3), depth: 0.9 });

    // the far shores are cliffs except where there is a jetty
    for (let y = 14; y <= 30; y++) if (y !== 22) put("cliff", 32, y, A.cliff(y));
    for (let y = 18; y <= 32; y++) if (y !== 21) put("cliff", 46, y, A.cliff(y + 40));

    // machines and what they aim at
    put("caster", 25, 24, A.caster(false), { on: A.caster(true), by: "bron", use: "bron" });
    const c1 = put("crystal", 51, 26, A.crystal(false), { on: A.crystal(true), lit: false }), c2 = put("crystal", 54, 20, A.crystal(false, "gul"), { on: A.crystal(true, "gul"), lit: false });
    const slider = put("caster", 49, 27, A.caster(false), { on: A.caster(true), by: "kristaller", use: "kristaller", solid: false });
    const gate = [50, 51, 52, 53].map((x, i) => put("thorns", x, 17, A.thorns(i), { gate: true }));
    put("mirror", 47, 12, A.mirror("#5fa8ff"), { use: "fyren" }); put("mirror", 47, 6, A.mirror("#ff9f6b"), { use: "fyren" });

    // trees, bushes, stones and flowers
    const keep = (x, y) => type(x, y) !== "g" || [[15, 25], [25, 22], [42, 21], [47, 24], [49, 14]].some((q) => Math.abs(q[0] - x) < 2 && Math.abs(q[1] - y) < 2) || inRect(x, y, 49, 14, 54, 19) || blocked.has(key(x, y)) || PLACES.some((p) => p.has(x, y) || p.has(x + 1, y - 1) || p.has(x - 1, y - 1)) || Math.hypot(x - 9, y - 26.5) < 5.2 || inRect(x, y, 24, 20, 26, 28) || inRect(x, y, 41, 19, 43, 29) ||
      things.some((t) => t.name === "house" && Math.hypot(x - t.x - 1.5, y - t.y - 1.5) < 3.3);
    // a tree must not stand in front of a floor, a jetty or the gate
    const hides = (x, y) => [1, 2, 3, 4].some((k) => PLACES.some((p) => p.has(x - k, y - k)) || inRect(x - k, y - k, 50, 15, 53, 18)) || PEOPLE.some((q) => Math.abs(q[0] - x) < 2 && Math.abs(q[1] - y) < 2);
    const PEOPLE = [[15, 25], [25, 22], [42, 21], [47, 24], [49, 14]];
    const r = A.random(20), pick = (l) => l[Math.floor(r() * l.length)];
    const trees = [0, 1, 2, 3].flatMap((i) => [A.leafTree(i, A.GREEN), A.pine(i, A.TEAL), A.pine(i + 9, A.GREEN), A.birch(i)]);
    const warm = [A.leafTree(5, A.GOLD), A.leafTree(6, A.GOLD)], pink = [A.leafTree(7, A.PINK), A.leafTree(8, A.PINK)];
    const small = [A.bush(1, A.GREEN), A.bush(2, A.TEAL, "#e0506d"), A.bush(3, A.GREEN, "#7cc8ff"), A.rock(1, 28, 16), A.rock(2, 22, 12), A.stump()];
    const soft = [A.flowers(1, "#ffc6d0"), A.flowers(2, "#ffffff"), A.flowers(3, "#ffd866"), A.flowers(4, "#b9a5ff"), A.mushroom(false)];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const wood = A.noise(x * 0.32 + 40, y * 0.32), q = r();
      if (!keep(x, y)) {
        if (wood > 0.44 && q < 0.4 && (x + y) % 2 === 0 && !hides(x, y)) put("tree", x, y, pick(x > 46 && y < 17 ? pink.concat(trees) : x > 31 && x < 44 ? warm.concat(trees.slice(0, 8)) : trees));
        else if (q < 0.5 && q > 0.42) put("small", x, y, pick(small));
        else if (q > 0.86) put("soft", x, y, pick(soft), { solid: false });
      } else if (!type(x, y)) {
        const shore = type(x, y - 1) || type(x - 1, y) || type(x + 1, y) || type(x, y + 1);
        if (shore && q < 0.13 && !(x >= 27 && x <= 31 && y > 19 && y < 29)) put("reeds", x, y, A.reeds(x * y), { solid: false, sink: LIFT });
        else if (q > 0.972) put("lily", x, y, A.lily(), { solid: false, sink: LIFT, flat: true });
      }
    }
    // a ring of glowing mushrooms deep in the northern wood, to be found
    for (let i = 0; i < 8; i++) { const x = Math.round(9 + Math.cos(i * 0.785) * 2.2), y = Math.round(14.4 + Math.sin(i * 0.785) * 1.8); if (type(x, y) === "g" && !blocked.has(key(x, y))) put("glow", x, y, A.mushroom(true), { solid: false, glow: true }); }

    return { tower: tower, crystals: [c1, c2], slider: slider, gate: gate };
  }
  const finds = [[12, 5], [5, 12], [21, 6], [9, 14], [4, 29], [24, 30], [41, 11], [35, 8], [42, 29], [35, 19], [58, 27], [52, 31], [61, 10], [56, 13], [22, 12]];

  // ===== the people =====
  const people = [
    { id: "lyktor", name: "Lova", at: [15, 25], look: { skin: "#f2c49b", hair: "#d9d4e8", style: 0, top: "#5b4a9c", legs: "#4a3a4a", hat: "sjal" },
      ask: ["Hej! Stormen släckte lyktorna och täckte dem med mossa.", "Golvet är ett rutnät. Gå först x steg längs de orange stenarna och sedan y steg längs de blå.", "Lyktorna står på (2, 1), (4, 2) och (6, 3). Gå dit och gräv!"],
      hint: "Till (2, 1) börjar du vid nollan. Gå 2 steg längs de orange stenarna och sedan 1 steg åt samma håll som de blå.",
      thanks: ["Ser du? Lyktorna står på en rät linje!", "För varje steg i x går linjen ett halvt steg i y. Bror vid floden bygger sina broar på samma sätt."] },
    { id: "bron", name: "Bror", at: [25, 22], look: { skin: "#c98a62", hair: "#4a2f2c", style: 0, top: "#e07a3a", legs: "#3d5a8a", hat: "hjalm", beard: "#4a2f2c" },
      ask: ["Bron rasade i stormen. Men min strålkastare kan bygga broar av ljus!", "Strålen startar vid bryggan här, på y = 2. Bryggan på andra sidan ligger på (6, 5).", "k säger hur många steg strålen går i y för varje steg i x. Ställ in k och skjut!"],
      hint: "Från start till mål går du 6 steg i x, och y ökar från 2 till 5. Dela ökningen i y med antalet steg i x.",
      thanks: ["Vilken bro! Gå över, du. Den håller.", "Stina på andra sidan behöver också hjälp. Hennes ljusstav har hakat upp sig."] },
    { id: "bojen", name: "Stina", at: [42, 21], look: { skin: "#a8693f", hair: "#2a2030", style: 3, top: "#d9534f", legs: "#26365f" },
      ask: ["Min ljusstav har fastnat. Den skjuter alltid med k = 2.", "Men du får välja var du står! De blå stenarna längs kanten visar y.", "Bryggan på andra sidan ligger på (3, 7). Var ska du stå för att träffa den?"],
      hint: "Strålen går 2 steg i y för varje steg i x. På 3 steg i x stiger den 6. Räkna baklänges från 7.",
      thanks: ["Mitt i prick! Platsen där linjen börjar kallas m.", "Nu kan du nå Mira. Hon vaktar kristallerna."] },
    { id: "kristaller", name: "Mira", at: [47, 24], look: { skin: "#e0a878", hair: "#c9604f", style: 2, top: "#2f9d88", legs: "#4a4668", glasses: true, apron: true },
      ask: ["Taggarna har vuxit över porten till fyren. Bara kristalljus biter på dem.", "En enda stråle måste träffa båda kristallerna. Läs av på golvet var de står.", "Nu bestämmer du både k och m. Kastaren glider längs de blå stenarna till det m du väljer."],
      hint: "Kristallerna står på (2, 1) och (5, 7). Räkna först ut k: hur mycket ändras y för varje steg i x? Gå sedan tillbaka till x = 0 för att hitta m.",
      thanks: ["Du träffade båda! Titta, taggarna vissnar.", "Gå upp genom porten. Alvar väntar vid fyren."] },
    { id: "fyren", name: "Alvar", at: [49, 14], look: { skin: "#f2c49b", hair: "#f4f0f4", style: 0, top: "#26365f", legs: "#3a3f5e", hat: "keps", beard: "#f4f0f4" },
      ask: ["Fyren behöver sin lins. Den måste stå precis där de två strålarna möts.", "Den blå strålen är y = x + 1. Den orange är y = −2x + 7. Men dimman sväljer dem nästan direkt.", "Räkna ut var de möts. Ta linsen, gå till rutan och ställ den där!"],
      hint: "Pröva ett x i taget. Räkna ut y för båda strålarna och leta efter det x där de ger samma y.",
      thanks: ["Hela skogen lyser! Det var länge sedan jag såg stjärnorna i vattnet.", "Kom tillbaka när du vill. Det finns fler mörka platser där ute."] }
  ];
  const extra = [["lyktor", 18, 24, { skin: "#6b4231", hair: "#2a2030", style: 1, top: "#e8a746", legs: "#3d6f5a" }], ["bron", 36, 21, { skin: "#f7d3ae", hair: "#e8b84f", style: 1, top: "#d9534f", legs: "#4a4668" }], ["bron", 39, 20, { skin: "#a8693f", hair: "#2a2030", style: 0, top: "#5fa8d8", legs: "#825339", hat: "luva" }], ["kristaller", 55, 24, { skin: "#f2c49b", hair: "#4f8fd0", style: 3, top: "#fff3da", legs: "#26365f" }], ["fyren", 51, 9, { skin: "#c98a62", hair: "#6b3f2c", style: 2, top: "#8a74c9", legs: "#4a4668" }], ["fyren", 53, 11, { skin: "#f7d3ae", hair: "#2a2030", style: 0, top: "#2f9d88", legs: "#825339" }]];

  // ===== the maths in the places =====
  function rules(E) {
    const { S, me, sv, read, isDone, face, toast, missed, shoot, burst, restore, link, bridge, save, quest, actions } = E, W = E.world();
    const LAMPS = [[2, 1], [4, 2], [6, 3]];
    const lampThings = LAMPS.map((q) => { const t = W.place("lyktor").tile(q[0], q[1]); const o = { name: "lamp", x: t[0], y: t[1], s: A.lamp(true), solid: false, hidden: true }; W.things.push(o); return o; });
    function here(id) { return W.place(id).math(Math.round(me.x), Math.round(me.y)); }
    function dig() {
      const m = here("lyktor"), i = LAMPS.findIndex((q) => q[0] === m[0] && q[1] === m[1]); burst(me.x, me.y, 6);
      if (i >= 0 && !S.lamps.includes(i)) {
        S.lamps.push(i); lampThings[i].hidden = false; burst(me.x, me.y, 18); save(); quest();
        if (S.lamps.length === 3) { shoot("lyktor", 0.5, 0, 8, "ljus").keep = true; setTimeout(() => restore("lyktor"), 1200); } else toast("Där var den! Lyktan på (" + m.join(", ") + ") lyser.");
      } else if (i >= 0) toast("Den här lyktan lyser redan.");
      else if (LAMPS.some((q) => q[0] === m[1] && q[1] === m[0])) missed("lyktor", "Du står på (" + m.map(sv).join(", ") + "). Du har bytt plats på talen. Först x längs de orange stenarna, sedan y längs de blå.");
      else missed("lyktor", "Bara mossa. Du står på (" + m.map(sv).join(", ") + ").");
    }
    const offBy = (d) => sv(Math.abs(d)) + " steg" + (d > 0 ? " för högt" : " för lågt");
    function fromHere() {
      const m = here("bojen")[1], y = 2 * 3 + m; face(me, me.x + 1, me.y - 2);
      shoot("bojen", 2, m, 3, y === 7 ? "ljus" : "miss", () => {
        if (y === 7) return restore("bojen");
        missed("bojen", "Du stod på y = " + m + ". Vid x = 3 var strålen på y = " + y + ", men bryggan ligger på y = 7. Det är " + offBy(y - 7) + ".");
      });
    }
    function lens() {
      const m = here("fyren"), a = m[1] === m[0] + 1, b = m[1] === -2 * m[0] + 7;
      if (a && b) { S.done.lens = true; const p = W.place("fyren"); [["bla", 1, 1], ["orange", -2, 7]].forEach((q) => { shoot("fyren", q[1], q[2], 2, q[0]).keep = true; }); W.things.push({ name: "lens", x: p.o[0] + 2, y: p.o[1] - 3, s: A.lens(), solid: false }); setTimeout(() => restore("fyren"), 1500); return; }
      missed("fyren", "Rutan (" + m.join(", ") + "): " + (a ? "den blå strålen går här, men inte den orange." : b ? "den orange strålen går här, men inte den blå." : "ingen av strålarna går genom den här rutan."));
    }
    // the machine with numbers
    let caster = null; const $ = (id) => document.getElementById(id);
    const kIn = $("k"), mIn = $("m");
    function openCaster(id) {
      E.openPanel({ el: "caster", place: id, at: id === "bron" ? [25, 24] : [51, 25], far: id === "bron" ? 6 : 13, close: () => { caster = null; } }); caster = id; $("c-title").textContent = id === "bron" ? "Brors strålkastare" : "Miras kristallkastare"; $("c-note").textContent = id === "bron" ? "Den prickade linjen visar vart strålen pekar." : "Räkna först. Strålen syns när du skjuter.";
      kIn.value = "1"; mIn.value = id === "bron" ? "2" : "0"; mIn.readOnly = id === "bron"; $("m-steps").hidden = id === "bron"; aim(); kIn.focus({ preventScroll: true }); kIn.select(); actions(true);
    }
    function aim() { if (caster === "kristaller") { const m = read(mIn); if (m >= -4 && m <= 8) W.slider.want = W.place("kristaller").o[1] - m; } }
    function fire() {
      const k = read(kIn), m = read(mIn), id = caster;
      if (Number.isNaN(k) || Number.isNaN(m)) return toast("Skriv tal i rutorna, till exempel 0,5 eller 1/2.", true);
      if (id === "bron") {
        const y = 6 * k + 2, ok = Math.abs(y - 5) < 0.005;
        return void shoot(id, k, m, 6, ok ? "ljus" : "miss", () => { if (ok) return restore(id); missed(id, "Vid x = 6 var strålen på y = " + sv(y) + ", men bryggan ligger på y = 5. Det är " + offBy(y - 5) + "."); });
      }
      if (m < -4 || m > 8) return toast("Kastaren kan bara stå mellan y = −4 och y = 8.", true);
      aim(); const hit = [Math.abs(2 * k + m - 1) < 0.005, Math.abs(5 * k + m - 7) < 0.005];
      const b = shoot(id, k, m, 8, hit[0] && hit[1] ? "lila" : "miss", () => {
        W.crystals.forEach((c, i) => { if (hit[i]) { c.s = c.on; c.lit = true; if (!(hit[0] && hit[1])) setTimeout(() => { if (!isDone(id)) { c.s = c.off; c.lit = false; } }, 2600); } });
        if (hit[0] && hit[1]) { b.keep = true; return restore(id); }
        missed(id, hit[0] ? "Du träffade den närmaste kristallen! Vid x = 5 var strålen på y = " + sv(5 * k + m) + ". Det är " + offBy(5 * k + m - 7) + "." : hit[1] ? "Du träffade den bortre kristallen! Vid x = 2 var strålen på y = " + sv(2 * k + m) + ". Det är " + offBy(2 * k + m - 1) + "." : "Strålen missade båda. Vid x = 2 var den på y = " + sv(2 * k + m) + " och vid x = 5 på y = " + sv(5 * k + m) + ".");
      });
    }
    W.crystals.forEach((c) => { c.off = c.s; });
    document.querySelectorAll("[data-step]").forEach((b) => b.addEventListener("click", () => { const el = $(b.dataset.for), v = read(el); el.value = sv((Number.isNaN(v) ? 0 : v) + Number(b.dataset.step)); aim(); }));
    $("c-form").addEventListener("submit", (e) => { e.preventDefault(); fire(); }); mIn.addEventListener("input", aim); $("c-close").addEventListener("click", E.closePanel);

    const fyrBeams = () => { [["bla", 1, 1], ["orange", -2, 7]].forEach((b) => { shoot("fyren", b[1], b[2], 2, b[0]).keep = true; }); };
    return {
      talked(id) { if (id === "bron" || id === "kristaller") openCaster(id); },
      // everything that a restored place changes
      done(id, loading) {
        if (id === "lyktor" && loading) shoot("lyktor", 0.5, 0, 8, "ljus").keep = true;
        if (id === "bron") { link([26, 25], [32, 22]); bridge([26, 25], [32, 22]); }
        if (id === "bojen") { link([43, 27], [46, 21]); bridge([43, 27], [46, 21]); }
        if (id === "kristaller") { W.crystals.forEach((c) => { c.s = c.on; c.lit = true; }); W.gate.forEach((q) => { q.gone = loading ? 1 : 0.001; W.blocked.delete(W.key(q.x, q.y)); }); W.slider.y = W.place(id).o[1] + 3; }
        if (id === "fyren") { fyrBeams(); if (loading) W.things.push({ name: "lens", x: 50, y: 10, s: A.lens(), solid: false }); }
      },
      load() {
        if (S.done.lens && !isDone("fyren")) delete S.done.lens;
        S.lamps.forEach((i) => { lampThings[i].hidden = false; }); if (S.lamps.length === 3 && !isDone("lyktor")) lampThings[S.lamps.pop()].hidden = true;
      },
      acts(list, on, inside, close) {
        if (on("lyktor") && inside("lyktor")) list.push(["Gräv här", dig]);
        if (on("bojen") && Math.round(me.x) === 43 && inside("bojen")) list.push(["Skjut härifrån", fromHere]);
        if (on("fyren") && inside("fyren")) list.push(["Ställ linsen här", lens]);
        if (on("bron") && !caster && close({ x: 25, y: 24 }, 3)) list.push(["Ställ in strålen", () => openCaster("bron")]);
        if (on("kristaller") && !caster && (inside("kristaller") || close({ x: 48, y: 25 }, 3))) list.push(["Ställ in strålen", () => openCaster("kristaller")]);
        if (close({ x: 12, y: 25 }, 2)) list.push(["Gå till stranden", () => E.travel("stranden")]);
      },
      quest(id, talked) {
        return !talked ? { lyktor: "Hitta Lova. Hon står vid stengolvet till höger om lägret.", bron: "Hitta Bror vid floden.", bojen: "Gå över bron och hitta Stina vid nästa flod.", kristaller: "Gå över bron och hitta Mira.", fyren: "Gå genom porten till fyren." }[id]
          : { lyktor: "Gräv fram lyktorna på (2, 1), (4, 2) och (6, 3). " + S.lamps.length + " av 3 lyser.", bron: "Bygg en bro från (0, 2) till (6, 5).", bojen: "Skjut med k = 2 så att strålen når (3, 7). Var ska du stå?", kristaller: "Träffa båda kristallerna med en enda stråle.", fyren: "Ställ linsen där y = x + 1 och y = −2x + 7 möts." }[id];
      },
      update(dt) { if (W.slider.want !== undefined) W.slider.y += (W.slider.want - W.slider.y) * Math.min(1, dt * 6); },
      over(d) { // drawn on top of the dark
        const { g, sx, sy, time } = d, atFyr = d.near.some((p) => p.id === "fyren");
        if (atFyr && !isDone("fyren") && !S.done.lens) [["bla", 1, 1], ["orange", -2, 7]].forEach((b) => d.beam({ p: W.place("fyren"), k: b[1], m: b[2], x0: 0, x1: 0.8, t: 1, color: b[0] }));
        if (caster === "bron") { const k = read(kIn), p = W.place("bron"); if (!Number.isNaN(k)) for (let x = 0.2; x <= 6; x += 0.2) { const y = k * x + 2; g.fillStyle = "#ffffff"; g.fillRect(sx(p.o[0] + x, p.o[1] - y) - 1, sy(p.o[0] + x, p.o[1] - y) - 2, 2, 2); } }
        if (!isDone("fyren")) return;
        if (atFyr) { g.globalAlpha = 0.5; A.line(g, sx(50, 10), sy(50, 10) - 16, sx(57, 6), sy(57, 6) - 116, "#fff1a8", 2); g.globalAlpha = 1; }
        const X = sx(57, 6), Y = sy(57, 6) - 116, a = E.calm ? 0.5 : time * 0.5, dx = Math.cos(a) * 260, dy = Math.sin(a) * 90; g.globalAlpha = 0.16; A.poly(g, [[X, Y], [X + dx - dy * 0.3, Y + dy + 26], [X + dx + dy * 0.3, Y + dy - 26]], "#fff1a8"); A.poly(g, [[X, Y], [X - dx - dy * 0.3, Y - dy + 26], [X - dx + dy * 0.3, Y - dy - 26]], "#fff1a8"); g.globalAlpha = 1;
      }
    };
  }

  return {
    name: "Skogen", last: "fyren", start: [10, 28], cover: [17, 18, 62], thick: 0.74, warm: 1,
    map: { places: PLACES, land: land, paths: PATHS, ground: ground, build: build, finds: finds },
    people: people, extra: extra, rules: rules, count: "Tända platser",
    items: { lykta: ["Lykta", "lyktor"], bank: ["Bänk", "bron"], teleskop: ["Teleskop", "bojen"], kristall: ["Kristall", "kristaller"], matta: ["Matta", "fyren"], burk: ["Eldflugor i burk", 5], blomma: ["Blomkruka", 10] },
    find: { save: "flies", one: "en eldfluga", many: "eldflugor", title: "Eldflugor", look: "fly" },
    restored: " lyser igen!", finished: ["Skogen lyser", "Utforska fritt, hitta eldflugor och möblera ditt läger."],
    end: { title: "Skogen lyser igen", list: ["hittat punkter med koordinater", "byggt en bro genom att räkna ut lutningen k", "hittat startvärdet m genom att räkna baklänges", "dragit en linje genom två punkter", "räknat ut var två linjer möts"] }
  };
}());
