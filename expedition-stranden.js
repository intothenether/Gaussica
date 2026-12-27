// The second region: the stormy beach, with maths from åk 6 that leads up to y = kx + m. First the map, then the people and the rules.
window.Regions = window.Regions || {};
window.Regions.stranden = (function () {
  "use strict";
  const A = window.Art;
  const PLACES = [
    { id: "spegeln", lesson: "forflyttningar", name: "Snäckmönstret", restored: "Snäckmönstret är helt igen!", o: [21, 30], x: [-4, 4], y: [0, 5], light: [20, 26, 11], floor: "d" },
    { id: "slottet", lesson: "skala", name: "Sandslottet", restored: "Sandslottet är klart!", o: [15, 19], x: [0, 5], y: [0, 5], light: [17, 15, 11], floor: "d" },
    { id: "farjan", lesson: "hastighet", name: "Färjan", restored: "Färjan går igen!", o: [27, 21], x: [0, 12], y: [0, 0], light: [36, 20, 12], grid: true },
    { id: "bathus", lesson: "forhallande", name: "Båthuset", restored: "Båthuset är målat!", o: [45, 16], x: [0, 3], y: [0, 1], light: [48, 17, 12] },
    { id: "lotsen", lesson: "monster-regel", name: "Signallyktorna", restored: "Signallyktorna lyser!", o: [53, 31], x: [0, 5], y: [0, 11], axes: true, wide: true, light: [54, 22, 40], floor: "s" }
  ];

  // ===== the map =====
  function land(x, y, b) {
    if (x >= 27 && x <= 41) { const isle = ((x - 34) / 3.4) ** 2 + ((y - 9) / 2.8) ** 2 < 1; return isle; }
    const oval = b.oval(x, y), inRect = b.inRect;
    if (x < 27) return b.campLand(x, y) || inRect(x, y, 13, 12, 25, 32) || oval(16, 11, 10, 7) || inRect(x, y, 26, 20, 26, 22);
    return inRect(x, y, 43, 10, 61, 33) || oval(52, 9, 9, 6) || inRect(x, y, 42, 20, 42, 22);
  }
  const PATHS = [[[9, 27], [13, 25], [16, 23], [22, 22], [26, 21]], [[16, 23], [14, 20], [13, 14]], [[42, 21], [46, 19], [50, 18], [55, 17]], [[50, 18], [50, 28], [48, 31]]];
  function ground(x, y, t) { return y === 21 && (x === 25 || x === 26 || x === 42 || x === 43) ? "w" : t; }
  const FOLK = [[21, 23], [17, 12], [25, 19], [47, 18], [56, 17]];
  function build(b) {
    const { W, H, LIFT, PLACES, things, blocked, key, type, put, area, cottage, inRect } = b;
    const hut = (x, y, c, r, by) => cottage(x, y, 2, 2, { wall: c, roof: r, door: "#fff6dc", h: 24, r: 16 }, by);
    hut(22, 13, "#ff95a5", "#fff6dc", "slottet"); hut(22, 16, "#7cc8ff", "#fff6dc", "slottet"); hut(56, 8, "#ffd866", "#d9534f", "lotsen"); hut(52, 6, "#9be07a", "#fff6dc", "lotsen");
    const k = A.kiosk(); put("house", 45, 24, k.off, { on: k.on, by: "bathus", tiles: area(45, 24, 3, 2), depth: 1.3 });
    const grey = A.house({ w: 4, d: 3, wall: "#b9b4c0", roof: "#4a4f78", door: "#fff6dc", h: 32, r: 24 }), shed = put("house", 45, 12, grey.off, { tiles: area(45, 12, 4, 3), depth: 2.3 });
    [[24, 18, "#d9534f"], [44, 29, "#3d6fae"], [59, 14, "#2f9d88"]].forEach((q) => put("boat", q[0], q[1], A.rowboat(q[2])));
    [[15, 9, "#ff6b7d"], [20, 8, "#5fa8ff"], [60, 17, "#ff8f5a"], [47, 29, "#2f9d88"]].forEach((q) => { put("parasol", q[0], q[1], A.parasol(q[2])); put("towel", q[0] + 1, q[1] + 1, A.towel(q[2]), { solid: false, flat: true }); });
    put("sign", 49, 31, A.signpost()); put("crate", 24, 23, A.crate()); put("barrel", 44, 19, A.barrel()); put("crate", 44, 18, A.crate());

    const house = (x, y) => things.some((t) => t.name === "house" && Math.hypot(x - t.x - 1, y - t.y - 1) < 3.2);
    const keep = (x, y) => type(x, y) !== "g" || blocked.has(key(x, y)) || PLACES.some((p) => p.floor && (p.has(x, y) || p.has(x + 1, y) || p.has(x, y + 1) || p.has(x, y - 1) || p.has(x, y - 2) || p.has(x - 1, y))) || Math.hypot(x - 9, y - 27) <= 6.1 || house(x, y) || inRect(x, y, 23, 18, 26, 24) || inRect(x, y, 42, 17, 50, 23) || inRect(x, y, 46, 28, 51, 33) || FOLK.some((q) => Math.abs(q[0] - x) < 2 && Math.abs(q[1] - y) < 2);
    const hides = (x, y) => [0, 1, 2, 3, 4, 5].some((k) => PLACES.some((p) => p.has(x - k, y - k) || p.has(x - k + 1, y - k) || p.has(x - k, y - k + 1)));
    const r = A.random(77), pick = (l) => l[Math.floor(r() * l.length)];
    const trees = [A.pine(1, A.TEAL), A.pine(2, A.TEAL), A.pine(3, A.GREEN), A.birch(3)], small = [A.rock(1, 28, 16), A.rock(2, 22, 12), A.rock(4, 34, 22), A.bush(2, A.TEAL, "#ff95a5")], soft = [A.tuft(1), A.tuft(2), A.tuft(3), A.tuft(4), A.flowers(3, "#b9a5ff"), A.flowers(2, "#ffffff"), A.shell("#ffe0b0")];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const wood = A.noise(x * 0.3 + 55, y * 0.3 + 21), q = r();
      if (!keep(x, y)) {
        if (wood > 0.6 && q < 0.4 && (x + y) % 2 === 0 && !hides(x, y)) put("tree", x, y, pick(trees));
        else if (q < 0.46 && q > 0.42) put("small", x, y, pick(small));
        else if (q > (wood > 0.45 ? 0.6 : 0.86)) put("soft", x, y, pick(y > 20 && x < 27 ? soft.slice(0, 6) : soft), { solid: false });
      } else if (!type(x, y) && !inRect(x, y, 25, 18, 43, 24)) {
        const shore = type(x, y - 1) || type(x - 1, y) || type(x + 1, y) || type(x, y + 1);
        if (!shore && q > 0.985) put("reef", x, y, A.rock(x, 30, 14), { solid: false, sink: LIFT });
      }
    }
    return { shed: shed, grey: grey };
  }
  const finds = [[4, 30], [12, 8], [22, 6], [24, 11], [25, 25], [14, 31], [20, 21], [61, 31], [45, 32], [60, 20], [52, 12], [58, 5], [44, 26], [48, 7], [61, 26]];

  // ===== the people =====
  const people = [
    { id: "spegeln", name: "Tuva", at: [21, 23], look: { skin: "#c98a62", hair: "#2a2030", style: 1, top: "#ff8f5a", legs: "#3d6fae" },
      ask: ["Hej! Ovädret har spolat bort halva mitt snäckmönster.", "Repet är en spegel. Varje snäcka ska ha en likadan på andra sidan, precis lika långt från repet.", "Snäckorna ligger kvar där x är negativt. Lägg de tre som fattas på andra sidan!"],
      hint: "Snäckan på (−3, 2) ligger 3 steg från repet. Spegelbilden ligger också 3 steg från repet, men på andra sidan. Talet för y ändras inte.",
      thanks: ["Så fint det blev! Spegelbilden av (−3, 2) är (3, 2).", "Sixten bygger på ett sandslott längre upp på stranden. Där behövs det också hjälp."] },
    { id: "slottet", name: "Sixten", at: [17, 12], look: { skin: "#f7d3ae", hair: "#e8b84f", style: 3, top: "#5fa8ff", legs: "#d9534f" },
      ask: ["Jag har ritat ett sandslott, men regnet förstörde allt jag hade byggt.", "Slottet ska byggas i skala 2:1. Då blir varje sida dubbelt så lång som på ritningen.", "Titta på ritningen och tryck på rutorna i sanden för att bygga!"],
      hint: "Börja med en enda ruta på ritningen. I skala 2:1 blir den 2 rutor lång och 2 rutor bred. Gör likadant med de andra rutorna.",
      thanks: ["Vilket slott! Sidorna blev dubbelt så långa, men det gick åt 4 gånger så många rutor.", "Kajsa vid färjan behöver någon som kan räkna på fart."] },
    { id: "farjan", name: "Kajsa", at: [25, 19], look: { skin: "#e8b48a", hair: "#6b3f2c", style: 2, top: "#26365f", legs: "#fff3da", hat: "keps" },
      wait: { need: ["spegeln", "slottet"], say: ["Hej! Färjan kan inte gå förrän stranden är i ordning.", "Hjälp Tuva med snäckorna och Sixten med sandslottet först."] },
      ask: ["Hamnporten på andra sidan är bara öppen en kort stund. Den öppnar 8 sekunder efter att vi har startat.", "Det är 12 meter till porten. En ruta är 1 meter.", "Vilken fart ska vi ha för att vara framme precis när porten öppnar?"],
      hint: "Färjan ska åka 12 meter på 8 sekunder. Hur långt åker den då på 1 sekund? Dela 12 med 8.",
      thanks: ["Precis i tid! 1,5 meter i sekunden i 8 sekunder blir 12 meter.", "Färjan går fram och tillbaka nu, så du kan åka när du vill. Bo vid båthuset ska just börja måla."] },
    { id: "bathus", name: "Bo", at: [47, 18], look: { skin: "#a8693f", hair: "#d9d4e8", style: 0, top: "#fff3da", legs: "#5a5f8a", beard: "#d9d4e8", apron: true },
      ask: ["Båthuset ska bli sjögrönt igen. Regnet har tvättat bort all färg.", "Sjögrönt blandas av 2 delar blått och 3 delar gult.", "Det går åt precis 20 liter till hela huset. Hur många liter behövs av varje färg?"],
      hint: "2 delar och 3 delar är 5 delar tillsammans. Alla 5 delarna ska bli 20 liter. Hur många liter är då en del?",
      thanks: ["Precis rätt gröna färg! 8 liter blått och 12 liter gult.", "Nu hittar jag signallyktorna. Vega står längre bort och väntar på dem."] },
    { id: "lotsen", name: "Vega", at: [56, 17], look: { skin: "#6b4231", hair: "#2a2030", style: 2, top: "#ffd24a", legs: "#26365f", glasses: true },
      wait: { need: ["bathus"], say: ["Hej! Jag ska tända signallyktorna, men de ligger kvar i båthuset.", "Hjälp Bo att måla klart först, så kan vi hämta dem."] },
      ask: ["När lyktorna lyser i rätt mönster hittar båtarna hem, och då brukar ovädret dra vidare.", "Rad 1 ska ha 3 lyktor, rad 2 ska ha 5 och rad 3 ska ha 7. Mönstret fortsätter likadant till rad 5.", "Skriv en regel som stämmer för alla rader, så tänds de på en gång!"],
      hint: "Antalet ökar med 2 för varje rad, så regeln börjar med 2 · rad. För rad 1 blir det 2. Vad måste du lägga till för att få 3?",
      thanks: ["Ovädret drar bort! Och titta, topparna på raderna ligger på en rät linje.", "Regeln var 2 · rad + 1. I skogen används samma sorts regel för att bygga broar av ljus. Där skriver de y = kx + m."] }
  ];
  const extra = [["spegeln", 18, 22, { skin: "#f7d3ae", hair: "#c9604f", style: 1, top: "#2f9d88", legs: "#fff3da" }], ["slottet", 13, 17, { skin: "#a8693f", hair: "#2a2030", style: 3, top: "#ffd24a", legs: "#d9534f" }], ["farjan", 46, 21, { skin: "#f2c49b", hair: "#6b3f2c", style: 0, top: "#e8609a", legs: "#26365f" }], ["bathus", 48, 27, { skin: "#6b4231", hair: "#2a2030", style: 1, top: "#5fa8d8", legs: "#fff3da" }], ["lotsen", 51, 16, { skin: "#e8b48a", hair: "#e8b84f", style: 2, top: "#d9534f", legs: "#3d6fae" }]];

  // ===== the maths in the places =====
  function rules(E) {
    const { S, me, sv, isDone, toast, missed, burst, restore, link, hop, el } = E, W = E.world(), $ = (id) => document.getElementById(id);
    let task = null;
    function openTask(id, at, far, title, note, fill, go) { E.openTask({ id: id, at: at, far: far, title: title, note: note, fill: fill, go: go, close: () => { task = null; } }); task = id; E.actions(true); }
    const here = () => [Math.round(me.x), Math.round(me.y)], pt = (m) => "(" + sv(m[0]) + ", " + sv(m[1]) + ")";
    // a number that can be typed or stepped
    function number(label, value, step, change) {
      const box = el("span", undefined, "num"), input = el("input"), row = el("span", undefined, "steps"); input.value = sv(value); input.setAttribute("aria-label", label); input.inputMode = "text"; input.autocomplete = "off"; input.addEventListener("input", () => change && change());
      [[-1, "−", "Minska "], [1, "+", "Öka "]].forEach((d) => { const b = el("button", d[1]); b.setAttribute("aria-label", d[2] + label); b.addEventListener("click", () => { const v = E.read(input); input.value = sv((Number.isNaN(v) ? 0 : v) + d[0] * step); if (change) change(); }); row.append(b); });
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") $("task-go").click(); }); box.append(input, row); box.read = () => E.read(input); return box;
    }

    // 1. the shells: mirror images, with negative coordinates
    const PS = W.place("spegeln"), LEFT = [[-1, 1], [-3, 2], [-2, 4]], HUES = ["#ff95a5", "#7cc8ff", "#ffd866"];
    LEFT.forEach((q, i) => { const t = PS.tile(q[0], q[1]); W.put("shell", t[0], t[1], A.shell(HUES[i]), { solid: false }); });
    const twins = LEFT.map((q, i) => { const t = PS.tile(-q[0], q[1]); return W.put("shell", t[0], t[1], A.shell(HUES[i]), { solid: false, hidden: true }); });
    let stray = null;
    for (let x = -4; x <= 4; x++) W.stones.push({ p: PS, x: PS.o[0] + x, y: PS.o[1], s: A.numberStone(x, x ? "x" : "0"), dx: -13, dy: 7 });
    for (let y = 0; y <= 5; y++) W.stones.push({ p: PS, x: PS.o[0] - 4, y: PS.o[1] - y, s: A.numberStone(y, "y"), dx: -13, dy: -7 });
    W.stones.push({ p: PS, x: PS.o[0] + 5, y: PS.o[1], s: A.numberStone("x", "x"), dx: -13, dy: 7 }, { p: PS, x: PS.o[0] - 4, y: PS.o[1] - 6, s: A.numberStone("y", "y"), dx: -13, dy: -7 });
    const drop = (t) => { const i = W.things.indexOf(t); if (i >= 0) W.things.splice(i, 1); };
    function layShell() {
      const t = here(), m = PS.math(t[0], t[1]), i = LEFT.findIndex((q) => q[0] === -m[0] && q[1] === m[1]); burst(t[0], t[1], 6);
      if (i >= 0) { if (S.shells.includes(i)) return toast("Här ligger redan en snäcka."); S.shells.push(i); twins[i].hidden = false; burst(t[0], t[1], 14); E.save(); E.quest(); return S.shells.length === 3 ? restore("spegeln") : toast("Ja! " + pt(m) + " är spegelbilden av " + pt(LEFT[i]) + "."); }
      if (stray) drop(stray); stray = W.put("shell", t[0], t[1], A.shell("#c9c2d4"), { solid: false }); stray.left = 5;
      const sameY = LEFT.find((q) => q[1] === m[1]);
      missed("spegeln", m[0] < 0 ? "Den här sidan har redan sina snäckor. Lägg spegelbilderna på andra sidan repet." : m[0] === 0 ? "Här ligger repet. Spegelbilden ska ligga lika långt från repet som snäckan." : sameY ? "Du står på " + pt(m) + ", " + m[0] + " steg från repet. Snäckan på " + pt(sameY) + " ligger " + -sameY[0] + " steg från repet." : "Du står på " + pt(m) + ". På andra sidan ligger det ingen snäcka på " + pt([-m[0], m[1]]) + ".");
    }

    // 2. the sand castle: scale 2:1
    const PC = W.place("slottet"), PLAN = [[0, 0], [1, 0], [0, 1]], towers = [];
    for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { const t = PC.tile(x, y); towers.push(W.put("tower", t[0], t[1], A.sandTower(x * 5 + y * 7), { solid: false, hidden: true })); }
    const shape = (l) => { const a = Math.min(...l.map((q) => q[0])), b = Math.min(...l.map((q) => q[1])); return l.map((q) => (q[0] - a) + "," + (q[1] - b)).sort().join(" "); };
    const BIG = PLAN.flatMap((q) => [[0, 0], [1, 0], [0, 1], [1, 1]].map((d) => [q[0] * 2 + d[0], q[1] * 2 + d[1]]));
    const GOOD = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => shape(BIG.map((q) => { let a = q[0], b = q[1]; if (k & 1) a = -a; if (k & 2) b = -b; return k & 4 ? [b, a] : [a, b]; }))); // turned round is fine too
    function castle() { towers.forEach((t, i) => { t.hidden = !S.sand.includes(i); }); }
    function pour(x, y) { const m = PC.math(x, y), i = m[1] * 6 + m[0], at = S.sand.indexOf(i); if (at >= 0) S.sand.splice(at, 1); else S.sand.push(i); burst(x, y, 4); castle(); E.save(); }
    function openCastle() {
      openTask("slottet", [18, 16], 8, "Sixtens ritning", "Bygg slottet i skala 2:1. Tryck på en ruta igen för att ta bort sanden.", (box) => {
        const c = A.canvas(112, 64), g = c.getContext("2d"); g.fillStyle = "#e9f2ff"; g.fillRect(0, 0, 112, 64);
        const P = (x, y) => [56 + (x + y - 1) * 16, 40 + (x - y) * 8]; for (let x = -1; x <= 2; x++) for (let y = -1; y <= 2; y++) { const q = P(x, y), on = PLAN.some((r) => r[0] === x && r[1] === y), d = [[q[0], q[1] - 8], [q[0] + 16, q[1]], [q[0], q[1] + 8], [q[0] - 16, q[1]]]; if (on) A.poly(g, d, "#ffd24a"); for (let i = 0; i < 4; i++) A.line(g, d[i][0], d[i][1], d[(i + 1) % 4][0], d[(i + 1) % 4][1], on ? "#26365f" : "#b9cdea"); }
        PLAN.forEach((r) => { const q = P(r[0], r[1]), d = [[q[0], q[1] - 8], [q[0] + 16, q[1]], [q[0], q[1] + 8], [q[0] - 16, q[1]]]; for (let i = 0; i < 4; i++) A.line(g, d[i][0], d[i][1], d[(i + 1) % 4][0], d[(i + 1) % 4][1], "#26365f"); });
        c.className = "plan"; c.setAttribute("role", "img"); c.setAttribute("aria-label", "Ritning med tre rutor i vinkel: två rutor i rad och en ruta bredvid den första"); box.append(c);
      }, ["Visa slottet", () => {
        const n = S.sand.length; if (!n) return toast("Bygg i sanden först. Tryck på rutorna.", true);
        if (GOOD.includes(shape(S.sand.map((i) => [i % 6, i / 6 | 0])))) return restore("slottet");
        missed("slottet", n === 12 ? "Du har byggt 12 rutor, och det är rätt antal. Men formen är inte som på ritningen." : n === 6 ? "Du har dubbelt så många rutor som på ritningen. Men det är varje sida som ska bli dubbelt så lång." : n === 3 ? "Du har byggt 3 rutor, lika många som på ritningen. Det är skala 1:1." : "Du har byggt " + n + (n === 1 ? " ruta" : " rutor") + ". Se hur långa sidorna är på ritningen och gör dem dubbelt så långa.");
      }]);
    }

    // 3. the ferry: speed, distance and time
    const boat = W.put("ferry", 27, 21, A.ferry(), { solid: false, depth: -0.6 }), GATE = [A.harbourGate(false), A.harbourGate(true)], gate = W.put("hgate", 39.6, 21, GATE[0], { solid: false }), CLOCK = {}; let trip = null;
    [0, 3, 6, 9, 12].forEach((n) => W.stones.push({ p: W.place("farjan"), x: 27 + n, y: 22, s: A.numberStone(n, "#fff3da"), dx: 0, dy: 0 }));
    const seat = () => { me.x = boat.x + 0.2; me.y = 21; E.heel(-0.35, 0.05); };
    function openFerry() {
      let speed; openTask("farjan", [26, 21], 5, "Färjans fart", "12 meter till porten. Porten öppnar efter 8 sekunder.", (box) => { const row = el("div", undefined, "formula"); speed = number("farten", 1, 0.1); row.append(speed, el("span", "meter i sekunden", "unit")); box.append(row); }, ["Starta färjan", () => {
        const v = speed.read(); if (Number.isNaN(v)) return toast("Skriv ett tal, till exempel 2 eller 0,5.", true); if (v <= 0 || v > 8) return toast("Farten måste vara mer än 0 och högst 8 meter i sekunden.", true);
        E.closePanel(); const go = () => { hop(27.2, 21, () => { me.ride = true; seat(); trip = { v: v, t: 0, x: 0, back: false }; }); }; if (Math.round(me.x) === 26 && Math.round(me.y) === 21) go(); else E.walkTo(26, 21, go);
      }]);
    }
    function sail(dt) {
      if (!trip) { if (isDone("farjan") && me.onLink && me.x > 26 && me.x < 42) { boat.x = me.x; boat.y = me.y; E.heel(-0.35, 0.05); } return; }
      if (trip.back) { trip.x = Math.max(0, trip.x - dt * 7); boat.x = 27 + trip.x; seat(); if (!trip.x) { trip = null; gate.s = GATE[0]; hop(26, 21, () => { me.ride = false; E.heel(0, 0); E.actions(true); }); } return; }
      if (trip.won) { trip.x += dt * 2; boat.x = Math.min(40.8, 27 + trip.x); seat(); if (trip.x > 13.8) { trip = null; hop(42, 21, () => { me.ride = false; E.heel(0, 0); restore("farjan"); }); } return; }
      if (trip.wait) { trip.wait -= dt; seat(); if (trip.wait <= 0) trip.back = true; return; }
      trip.t = Math.min(8, trip.t + dt); trip.x = Math.min(12, trip.v * trip.t); boat.x = 27 + trip.x; seat(); const open = trip.t >= 8; gate.s = GATE[open ? 1 : 0];
      if (trip.x >= 12 && !open && 12 / trip.v < 7.995) { trip.wait = 2.6; return missed("farjan", "Färjan var framme efter " + sv(12 / trip.v) + " sekunder. Då var porten fortfarande stängd."); }
      if (open) { if (Math.abs(trip.v * 8 - 12) < 0.02) { trip.won = true; return; } trip.wait = 2.6; const far = Math.round(trip.v * 80) / 10; missed("farjan", "Efter 8 sekunder hade färjan åkt " + sv(far) + " meter. Det var " + sv(12 - far) + " meter kvar till porten."); }
    }

    // 4. the boat house: a ratio you can see as a colour
    const mix = (b, y) => { const r = b / (b + y), c = [[0, "#ffd24a"], [0.4, "#4fb08a"], [1, "#2f6fc0"]], i = r < 0.4 ? 0 : 1, t = (r - c[i][0]) / (c[i + 1][0] - c[i][0]), p = A.rgb(c[i][1]), q = A.rgb(c[i + 1][1]); return "#" + p.map((v, k) => Math.round(v + (q[k] - v) * t).toString(16).padStart(2, "0")).join(""); };
    const paint = (b, y, lit) => { const h = A.house({ w: 4, d: 3, wall: mix(b, y), roof: "#4a4f78", door: "#fff6dc", h: 32, r: 24 }); W.shed.s = lit ? h.on : h.off; };
    function openPaint() {
      let blue, yellow; openTask("bathus", [47, 17], 6, "Bos färgburkar", "2 delar blått och 3 delar gult. Det ska bli 20 liter.", (box) => {
        const row = el("div", undefined, "formula pots"), a = el("label", "Blått", "blue"), b = el("label", "Gult", "yellow"); blue = number("liter blått", 1, 1); yellow = number("liter gult", 1, 1); a.append(blue, el("small", "liter")); b.append(yellow, el("small", "liter")); row.append(a, b); box.append(row);
      }, ["Måla båthuset", () => {
        const b = blue.read(), y = yellow.read(); if (!(b >= 0 && y >= 0 && b + y > 0) || b > 99 || y > 99) return toast("Skriv hur många liter av varje färg du vill ha.", true);
        const t = Math.round((b + y) * 100) / 100, r = b * 3 - y * 2, ok = Math.abs(r) < 0.005; paint(b, y, false); burst(47, 15, 20);
        if (ok && t === 20) return restore("bathus");
        const much = sv(t) + " liter " + (t < 20 ? "räcker inte" : "är för mycket") + ". Det ska vara 20 liter."; missed("bathus", ok ? "Färgen är rätt, men " + much : "Färgen blev för " + (r > 0 ? "blå" : "gul") + ". Det ska vara 2 delar blått och 3 delar gult." + (t === 20 ? "" : " Dessutom: " + much));
      }]);
    }

    // 5. the signal lamps: the rule of a pattern, which is a straight line
    const PL = W.place("lotsen"), WANT = [3, 5, 7, 9, 11], LAMP = { on: A.buoy("on"), bad: A.buoy("bad") }, lamps = []; let show = null;
    for (let x = 1; x <= 5; x++) for (let y = 1; y <= 11; y++) { const t = PL.tile(x, y); lamps.push(Object.assign(W.put("signal", t[0], t[1], LAMP.on, { solid: false, hidden: true }), { row: x, n: y })); }
    const glowAll = () => lamps.forEach((l) => { l.hidden = l.n > WANT[l.row - 1]; l.s = LAMP.on; l.lit = !l.hidden && l.n % 2 === 1; });
    function openLamps() {
      let a, b; openTask("lotsen", [55, 22], 11, "Regeln för lyktorna", "Ringarna på golvet visar rad 1, 2 och 3. Regeln ska stämma för alla fem rader.", (box) => { const row = el("div", undefined, "formula rule"); a = number("talet före rad", 1, 1); b = number("talet som läggs till", 0, 1); row.append(el("span", "antal ="), a, el("span", "· rad +"), b); box.append(row); }, ["Tänd lyktorna", () => {
        if (show && show.t < 1.6) return; const k = a.read(), m = b.read(); if (Number.isNaN(k) || Number.isNaN(m)) return toast("Skriv ett tal i varje ruta.", true); show = { k: k, m: m, t: 0 };
      }]);
    }
    function signal(dt) {
      if (!show) return; const was = show.t; show.t += dt; const got = WANT.map((w, i) => show.k * (i + 1) + show.m), good = got.map((n, i) => Math.abs(n - WANT[i]) < 0.005);
      lamps.forEach((l) => { l.hidden = !(l.n <= got[l.row - 1] + 0.005 && show.t > l.row * 0.18 + l.n * 0.05); l.s = good[l.row - 1] ? LAMP.on : LAMP.bad; l.lit = !l.hidden && l.n % 2 === 1; });
      if (was < 1.6 && show.t >= 1.6) {
        if (good.every(Boolean)) { show = null; return restore("lotsen"); }
        const i = good.indexOf(false), n = Math.round(got[i] * 100) / 100; missed("lotsen", (i === 1 ? "Rad 1 stämmer, men " : "") + (i ? "rad " : "Rad ") + (i + 1) + " skulle få " + sv(n) + (n === 1 ? " lykta" : " lyktor") + " med din regel. Den ska ha " + WANT[i] + ".");
      }
      if (show && show.t > 7) { show = null; lamps.forEach((l) => { l.hidden = true; l.lit = false; }); }
    }

    // gulls and crabs, for company
    [[12, 23], [23, 10], [50, 24], [58, 12]].forEach((h) => E.walkers().push(E.actor(h[0], h[1], A.gull(), { home: h, speed: 1.6, wait: 1 }))); [[15, 22], [24, 27], [46, 31], [52, 15]].forEach((h) => E.walkers().push(E.actor(h[0], h[1], A.crab(), { home: h, speed: 1.2, wait: 2 })));
    const nearSign = (close) => close({ x: 49, y: 31 }, 2.3);
    return {
      petWaits: () => Boolean(trip) || Boolean(me.ride) || me.onLink,
      talked(id) { if (id === "slottet") openCastle(); if (id === "farjan") openFerry(); if (id === "bathus") openPaint(); if (id === "lotsen") openLamps(); },
      done(id, loading) {
        if (id === "spegeln") twins.forEach((t) => { t.hidden = false; });
        if (id === "slottet") castle();
        if (id === "farjan") { gate.s = GATE[1]; link([26, 21], [42, 21]); boat.x = loading ? 27 : 40.8; }
        if (id === "bathus") paint(2, 3, true);
        if (id === "lotsen") { glowAll(); E.unlock("skogen"); }
      },
      load() { castle(); S.shells.forEach((i) => { twins[i].hidden = false; }); if (S.shells.length === 3 && !isDone("spegeln")) twins[S.shells.pop()].hidden = true; },
      acts(list, on, inside, close) {
        if (me.ride) return;
        if (on("spegeln") && inside("spegeln")) list.push(["Lägg en snäcka här", layShell]);
        if (on("slottet")) { if (task !== "slottet" && close({ x: 17.5, y: 16.5 }, 5)) list.push(["Bygg slottet", openCastle]); if (task === "slottet" && inside("slottet")) list.push(["Bygg här", () => pour(Math.round(me.x), Math.round(me.y))]); }
        if (on("farjan") && !task && !trip && close({ x: 26, y: 21 }, 3)) list.push(["Kör färjan", openFerry]);
        if (on("bathus") && !task && close({ x: 47, y: 16 }, 4)) list.push(["Blanda färg", openPaint]);
        if (on("lotsen") && !task && (inside("lotsen") || close({ x: 55, y: 18 }, 4))) list.push(["Skriv regeln", openLamps]);
        if (close({ x: 12, y: 25 }, 2)) list.push(["Gå till ängen", () => E.travel("angen")]);
        if (nearSign(close)) list.push(S.open.includes("skogen") ? ["Gå till skogen", () => E.travel("skogen")] : ["Läs skylten", () => toast("Till skogen. Vägen öppnas när ovädret har dragit vidare.")]);
      },
      quest(id, talked) {
        return !talked ? { spegeln: "Hitta Tuva. Hon står på stranden till höger om lägret.", slottet: "Hitta Sixten vid sandslottet.", farjan: "Hitta Kajsa vid färjan.", bathus: "Åk över med färjan och hitta Bo vid båthuset.", lotsen: "Hitta Vega vid stengolvet." }[id]
          : { spegeln: "Lägg spegelbilderna av snäckorna. " + S.shells.length + " av 3 är klara.", slottet: "Bygg slottet på ritningen i skala 2:1.", farjan: "Åk 12 meter så att färjan är framme efter 8 sekunder.", bathus: "Blanda 20 liter färg av 2 delar blått och 3 delar gult.", lotsen: "Hitta regeln: rad 1 har 3 lyktor, rad 2 har 5 och rad 3 har 7." }[id];
      },
      click(x, y) { if (task !== "slottet" || !PC.has(x, y)) return false; pour(x, y); if (Math.hypot(x - me.x, y - me.y) > 6) E.walkTo(x, y); return true; },
      update(dt) { sail(dt); signal(dt); if (stray && (stray.left -= dt) < 0) { drop(stray); stray = null; } },
      under(d) { // drawn on the ground, below the things
        const { g, sx, sy } = d, o = PS.o, a = [sx(o[0], o[1] + 0.6), sy(o[0], o[1] + 0.6)], b = [sx(o[0], o[1] - 5.6), sy(o[0], o[1] - 5.6)], n = 24;
        for (let i = 0; i < n; i++) A.line(g, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n - 1, a[0] + (b[0] - a[0]) * (i + 1) / n, a[1] + (b[1] - a[1]) * (i + 1) / n - 1, i % 2 ? "#fff6dc" : "#d9534f", 3);
        if (S.talked.lotsen && !isDone("lotsen")) for (let x = 1; x <= 3; x++) for (let y = 1; y <= WANT[x - 1]; y++) { const t = PL.tile(x, y), X = sx(t[0], t[1]), Y = sy(t[0], t[1]); A.poly(g, [[X - 9, Y], [X - 5, Y - 4], [X + 5, Y - 4], [X + 9, Y], [X + 5, Y + 4], [X - 5, Y + 4]], "#d9534f"); A.poly(g, [[X - 6, Y], [X - 3, Y - 2], [X + 3, Y - 2], [X + 6, Y], [X + 3, Y + 2], [X - 3, Y + 2]], "#fff6dc"); }
      },
      over(d) {
        if (trip && !trip.back && !trip.won) { const n = Math.floor(trip.t + 0.001), s = CLOCK[n] || (CLOCK[n] = A.numberStone(n + "s", n >= 8 ? "#9be07a" : "#ffd24a")); d.g.drawImage(s.c, d.sx(boat.x, boat.y) - s.ax, d.sy(boat.x, boat.y) - 78); }
        if (isDone("lotsen") && d.near.some((p) => p.id === "lotsen")) { const q = (x) => [d.sx(PL.o[0] + x, PL.o[1] - 2 * x - 1), d.sy(PL.o[0] + x, PL.o[1] - 2 * x - 1) - 14], a = q(0), b = q(5); d.g.globalAlpha = 0.7; A.line(d.g, a[0], a[1], b[0], b[1], "#fff7cf", 2); d.g.globalAlpha = 1; }
      }
    };
  }

  return {
    name: "Stranden", to: "stranden", last: "lotsen", start: [10, 28], cover: [48, 58, 92], thick: 0.62, warm: 0.7, rain: true,
    map: { places: PLACES, land: land, paths: PATHS, ground: ground, build: build, finds: finds, grass: ["#dcb878", "#e8c98c", "#f0d79e", "#f7e4b4"], path: ["#b98a5a", "#c99a68", "#d6aa78"], water: ["#2a7ba8", "#3795b8", "#52b1c6", "#86d3d8"], specks: ["#fff3d0", "#c9a063"], rim: "#c99a5c" },
    people: people, extra: extra, rules: rules, count: "Klara platser",
    items: { snacka: ["Jättesnäcka", "spegeln"], slott: ["Sandslott", "slottet"], livboj: ["Livboj", "farjan"], eka: ["Eka", "bathus"], flagga: ["Flaggstång", "lotsen"], boll: ["Badboll", 5], parasoll: ["Parasoll", 10] },
    find: { save: "stars", one: "en sjöstjärna", many: "sjöstjärnor", title: "Sjöstjärnor", look: "star" },
    finished: ["Stranden är klar", "Följ stigen till skylten och gå vidare till skogen, eller utforska stranden."],
    end: { title: "Solen är tillbaka", next: ["skogen", "Gå vidare till skogen"], list: ["speglat punkter med negativa koordinater", "byggt i skala 2:1", "räknat ut farten från sträcka och tid", "blandat 20 liter färg i förhållandet 2:3", "skrivit regeln för ett mönster"] }
  };
}());
