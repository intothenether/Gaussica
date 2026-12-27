// The first region: the foggy meadow, with maths from åk 4–5. First the map, then the people and the rules.
window.Regions = window.Regions || {};
window.Regions.angen = (function () {
  "use strict";
  const A = window.Art;
  const PLACES = [
    { id: "stenar", lesson: "talfoljder", name: "Hoppstenarna", restored: "Hoppstenarna är klara!", o: [17, 26], x: [1, 6], y: [0, 2], light: [16, 23, 11] },
    { id: "hagen", lesson: "rektangeln", name: "Fårhagen", restored: "Fårhagen är klar!", o: [27, 31], x: [0, 6], y: [0, 6], light: [29, 26, 10], floor: "m" },
    { id: "landet", lesson: "brak-tallinje", name: "Grönsakslandet", restored: "Grönsakslandet är klart!", o: [36, 30], x: [0, 3], y: [0, 2], light: [37, 24, 11], floor: "e" },
    { id: "plankor", lesson: "rakna-med-decimaltal", name: "Plankbron", restored: "Plankbron är klar!", o: [41, 22], x: [1, 4], y: [0, 0], light: [44, 20, 10], grid: true },
    { id: "kvarnen", lesson: "pyssla-robot", name: "Kvarnen", restored: "Kvarnen snurrar igen!", o: [49, 27], x: [0, 6], y: [0, 3], light: [55, 22, 40] }
  ];

  // ===== the map =====
  function land(x, y, b) {
    if (x >= 18 && x <= 23) return false;                       // the first stream
    if (x >= 42 && x <= 45) return false;                       // the second stream
    const oval = b.oval(x, y), inRect = b.inRect;
    if (x < 18) return b.campLand(x, y) || inRect(x, y, 12, 17, 17, 31) || oval(10, 11, 9, 8) || inRect(x, y, 9, 15, 15, 22);
    if (x < 42) return inRect(x, y, 24, 14, 41, 33) || (oval(33, 9, 10, 7) && !(((x - 34) / 3) ** 2 + ((y - 8) / 2.4) ** 2 < 1));
    return inRect(x, y, 46, 15, 61, 32) || oval(54, 10, 9, 8);
  }
  const PATHS = [[[9, 27], [13, 26], [17, 25]], [[13, 26], [13, 19], [10, 12]], [[24, 25], [26, 23], [31, 23], [36, 23], [41, 22]], [[31, 23], [31, 16], [30, 12]], [[46, 22], [47, 27], [49, 27]], [[47, 27], [48, 30], [56, 30], [60, 28]], [[48, 22], [52, 18], [53, 10]]];
  const STAIR = [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1], [4, 2], [5, 2], [6, 2], [6, 3]];
  function ground(x, y, t) {
    if (STAIR.some((q) => q[0] === x - 49 && q[1] === 27 - y)) return "s";
    return (y === 25 && (x === 17 || x === 24)) || (y === 22 && (x === 41 || x === 46)) ? "w" : t;
  }
  const FOLK = [[15, 23], [28, 23], [37, 26], [39, 20], [51, 22]];
  function build(b) {
    const { W, H, LIFT, PLACES, things, blocked, key, type, put, area, cottage, inRect } = b;
    cottage(25, 15, 4, 3, { wall: "#c9474c", roof: "#6b5a7c", door: "#fff3da", h: 32, r: 26 }, "hagen");
    cottage(36, 15, 4, 3, { wall: "#f2dfb8", roof: "#c9604f", door: "#3d8a7a" }, "landet");
    cottage(5, 8, 3, 3, { wall: "#7fb0c9", roof: "#5a5f8a", door: "#e8a746", h: 26, r: 22 }, "stenar");
    cottage(57, 12, 3, 3, { wall: "#e2b45c", roof: "#4f7a55", door: "#a8503f", h: 28, r: 24 }, "plankor");
    const mill = put("mill", 57, 22, A.windmill(0, false), { tiles: area(56, 21, 3, 3), depth: 0.9 });
    put("sign", 60, 27, A.signpost()); put("scarecrow", 40, 27, A.scarecrow());
    [[33, 18], [34, 18], [34, 19], [48, 19], [54, 29], [55, 29]].forEach((q) => put("hay", q[0], q[1], A.hay())); [[15, 14], [16, 15], [14, 13]].forEach((q) => put("hive", q[0], q[1], A.hive()));
    for (let x = 35; x <= 39; x++) for (let y = 10; y <= 12; y++) if (type(x, y) === "g") put("soft", x, y, A.wheat(x * 7 + y), { solid: false }); for (let x = 49; x <= 53; x++) for (let y = 14; y <= 16; y++) put("soft", x, y, A.wheat(x * 5 + y), { solid: false });

    // trees, bushes and a lot of flowers
    const used = (x, y) => things.some((t) => t.name === "soft" && t.x === x && t.y === y), house = (x, y) => things.some((t) => t.name === "house" && Math.hypot(x - t.x - 1.5, y - t.y - 1.5) < 3.4);
    const keep = (x, y) => type(x, y) !== "g" || used(x, y) || blocked.has(key(x, y)) || PLACES.some((p) => p.has(x, y)) || Math.hypot(x - 9, y - 27) <= 6.1 || inRect(x, y, 16, 23, 17, 27) || inRect(x, y, 24, 23, 25, 27) || inRect(x, y, 40, 21, 41, 23) || inRect(x, y, 46, 20, 47, 24) || house(x, y) || inRect(x, y, 34, 24, 41, 32) || inRect(x, y, 48, 22, 60, 29) || FOLK.some((q) => Math.abs(q[0] - x) < 2 && Math.abs(q[1] - y) < 2);
    const hides = (x, y) => [0, 1, 2, 3, 4].some((k) => PLACES.some((p) => p.has(x - k, y - k) || p.has(x - k + 1, y - k) || p.has(x - k, y - k + 1)));
    const r = A.random(31), pick = (l) => l[Math.floor(r() * l.length)];
    const trees = [1, 2, 3].map(A.appleTree).concat([A.birch(1), A.birch(2), A.leafTree(4, A.GREEN)]), pink = [A.leafTree(7, A.PINK), A.leafTree(8, A.PINK)];
    const small = [A.bush(1, A.GREEN, "#ffc6d0"), A.bush(3, A.GREEN, "#ffffff"), A.rock(2, 22, 12), A.stump()];
    const soft = ["#ff95a5", "#ffffff", "#ffd866", "#b9a5ff", "#ff8f5a", "#7cc8ff"].map((c, i) => A.flowers(i + 1, c));
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const wood = A.noise(x * 0.3 + 12, y * 0.3 + 70), q = r();
      if (!keep(x, y)) {
        if (wood > 0.55 && q < 0.4 && (x + y) % 2 === 0 && !hides(x, y)) put("tree", x, y, pick(x > 46 ? pink.concat(trees) : trees));
        else if (q < 0.45 && q > 0.41) put("small", x, y, pick(small));
        else if (q > 0.66) put("soft", x, y, pick(soft), { solid: false });
      } else if (!type(x, y)) {
        const shore = type(x, y - 1) || type(x - 1, y) || type(x + 1, y) || type(x, y + 1);
        if (shore && q < 0.16 && !inRect(x, y, 17, 22, 24, 28) && !inRect(x, y, 41, 20, 46, 24)) put("reeds", x, y, A.reeds(x * y), { solid: false, sink: LIFT });
        else if (q > 0.968 && !inRect(x, y, 17, 22, 24, 28) && !inRect(x, y, 41, 20, 46, 24)) put("lily", x, y, A.lily(), { solid: false, sink: LIFT, flat: true });
      }
    }
    return { mill: mill };
  }
  const finds = [[4, 11], [12, 6], [16, 18], [4, 30], [29, 5], [40, 11], [25, 32], [33, 22], [40, 29], [60, 31], [48, 16], [60, 9], [52, 5], [47, 31], [24, 20]];

  // ===== the people =====
  const people = [
    { id: "stenar", name: "Siri", at: [15, 23], look: { skin: "#f7d3ae", hair: "#c9604f", style: 1, top: "#ffd24a", legs: "#3d6fae" },
      ask: ["Hej, vad bra att du kom! Stormen har lagt en tjock dimma över hela ängen.", "Stenarna i ån håller bara om du hoppar i rätt ordning. Jag hann hoppa på 3, 7 och 11.", "Talen ökar lika mycket varje gång. Fortsätt mönstret och ta dig över!"],
      hint: "Från 3 till 7 är det 4 steg. Från 7 till 11 är det också 4 steg. Vad är då 11 + 4?",
      thanks: ["Du hittade mönstret! Talen ökar med 4 för varje sten.", "Greta på andra sidan letar efter sina får. Kan du hjälpa henne?"] },
    { id: "hagen", name: "Greta", at: [28, 23], look: { skin: "#e8b48a", hair: "#d9d4e8", style: 2, top: "#5b8f4f", legs: "#4a4668", apron: true },
      ask: ["Fåren har rymt! Jag måste bygga en ny hage till dem.", "Hagen ska vara en rektangel med plats för 12 rutor. Jag har precis 14 meter staket, och en ruta är 1 meter bred.", "Gå till ett hörn och sätt en stolpe. Gå sedan till hörnet mitt emot och sätt nästa."],
      hint: "Längden gånger bredden ska bli 12. Vilka par av tal ger 12? Räkna ut hur långt staketet blir runt om för varje par.",
      thanks: ["Titta, nu är alla får hemma!", "3 gånger 4 är 12, och 3 + 4 + 3 + 4 är 14. Olle i grönsakslandet behöver också hjälp."] },
    { id: "landet", name: "Olle", at: [37, 26], look: { skin: "#6b4231", hair: "#2a2030", style: 3, top: "#5fa8d8", legs: "#825339" },
      ask: ["Jag ska så i alla 12 rutor, men dimman gör mig alldeles snurrig.", "Hälften av rutorna ska bli solrosor. En tredjedel ska bli morötter. Resten ska bli pumpor.", "Välj ett frö och tryck på rutorna i landet. Vattna när allt är sått!"],
      hint: "Dela 12 rutor i 2 lika stora delar. En del blir solrosor. Dela sedan 12 i 3 lika stora delar. En av dem blir morötter.",
      thanks: ["Oj, allt växer på en gång!", "6 solrosor, 4 morötter och 2 pumpor blir 12. Nils vid ån vill laga bron nu."] },
    { id: "plankor", name: "Nils", at: [39, 20], look: { skin: "#c98a62", hair: "#6b3f2c", style: 0, top: "#d9534f", legs: "#3d5a8a", hat: "hjalm" },
      wait: { need: ["hagen", "landet"], say: ["Hej! Bron är trasig, och vi behöver alla händer för att laga den.", "Hjälp Greta med fåren och Olle med grönsakslandet först. Kom tillbaka sedan!"] },
      ask: ["Det är precis 4 meter till andra sidan. En ruta är 1 meter.", "Plankorna är olika långa. Lägg dem efter varandra så att de blir exakt 4 meter tillsammans."],
      hint: "Börja med den längsta plankan, 1,8 meter. Då är det 2,2 meter kvar till 4. Vilka två plankor blir 2,2 meter tillsammans?",
      thanks: ["Precis 4 meter! Nu kan vi gå över.", "Malte väntar vid kvarnen. Den har stått still sedan stormen."] },
    { id: "kvarnen", name: "Malte", at: [51, 22], look: { skin: "#f2c49b", hair: "#f4f0f4", style: 0, top: "#fff3da", legs: "#8a5a3f", hat: "keps", beard: "#d9d4e8" },
      ask: ["Kvarnen har stannat för att den är tom. När den mal igen kan vingarna blåsa bort dimman!", "Kärran kan köra säckarna dit, men den gör bara exakt det du säger. Följ stenvägen till kvarnen.", "Du får använda högst 6 steg, men kärran kan upprepa dem. Leta efter ett mönster i vägen!"],
      hint: "Vägen är som en trappa med tre likadana trappsteg. Skriv stegen för ett trappsteg och upprepa dem 3 gånger. Kärran måste sluta åt samma håll som den började.",
      thanks: ["Kvarnen snurrar! Titta, vingarna blåser bort dimman.", "Nu är vägen till stranden öppen. Följ stigen till skylten när du vill gå vidare."] }
  ];
  const extra = [["stenar", 12, 21, { skin: "#a8693f", hair: "#2a2030", style: 2, top: "#8a74c9", legs: "#4a4668" }], ["hagen", 32, 20, { skin: "#f7d3ae", hair: "#e8b84f", style: 0, top: "#2f9d88", legs: "#4a4668" }], ["landet", 34, 25, { skin: "#c98a62", hair: "#2a2030", style: 1, top: "#e8609a", legs: "#26365f" }], ["plankor", 48, 24, { skin: "#f2c49b", hair: "#6b3f2c", style: 3, top: "#e8a746", legs: "#3d6f5a" }], ["kvarnen", 52, 20, { skin: "#6b4231", hair: "#2a2030", style: 1, top: "#d9534f", legs: "#4a4668" }]];

  // ===== the maths in the places =====
  function rules(E) {
    const { S, me, sv, isDone, face, toast, missed, burst, restore, link, hop, el } = E, W = E.world(), $ = (id) => document.getElementById(id);
    const words = (n, one, many) => n + " " + (n === 1 ? one : many);
    // the window that all places here share
    let task = null;
    function openTask(id, at, far, title, note, fill, go) {
      E.openTask({ id: id, at: at, far: far, title: title, note: note, fill: fill, go: go, close: () => { task = null; } }); task = id; E.actions(true);
    }

    // 1. stepping stones: a number sequence
    const ROWS = [[5, 3, 4], [7, 6, 9], [12, 11, 10], [14, 16, 15], [18, 19, 20], [23, 24, 22]], RIGHT = [3, 7, 11, 15, 19, 23]; // the numbers at gy 24, 25 and 26
    const stones = ROWS.flatMap((l, i) => l.map((n, j) => {
      const look = (c) => A.stepStone(i * 3 + j, n, c), s = { n: n, x: 18 + i, y: 24 + j, col: i + 1, ok: n === RIGHT[i], off: look("#fff3da"), on: look("#9be07a"), bad: look("#ff95a5"), lit: false, wet: 0 };
      s.t = W.put("stone", s.x, s.y, s.off, { solid: false, flat: true, sink: 3 }); return s;
    }));
    const paintStones = () => stones.forEach((s) => { s.t.s = s.wet > 0 ? s.bad : s.lit ? s.on : s.off; s.t.sink = s.wet > 0 ? 7 : 3; s.t.hidden = isDone("stenar") && !s.ok; });
    const stoneAt = (x, y) => stones.find((s) => s.x === x && s.y === y);
    let col = 0; // how many stones the player has got past
    function leap(s) {
      const from = [me.x, me.y], before = col ? RIGHT[col - 1] : null; face(me, s.x, s.y);
      hop(s.x, s.y, () => {
        burst(s.x, s.y, 4);
        if (s.ok) { s.lit = true; col++; if (col === 6) hop(24, 25, () => restore("stenar")); return; }
        s.wet = 2.2; missed("stenar", before === null ? "Plask! Siri började på 3." : "Plask! Från " + before + " till " + s.n + " är det " + (s.n - before) + ". " + (col < 3 ? "Siri hoppade på 3, 7 och 11." : "Talen ska öka lika mycket varje gång."));
        hop(from[0], from[1], () => {});
      });
    }
    function walk(x, y) { // true if the stones take care of the step
      if (isDone("stenar")) return false; const s = stoneAt(x, y);
      if (!s && !col) return false;
      if (!S.talked.stenar) { toast("Prata med Siri först. Hon står vid ån."); return true; }
      if (!s && x < 18) { stones.forEach((q) => { q.lit = false; }); col = 0; hop(17, 25, () => { E.walkTo(x, y); }); return true; }
      if (!col && (Math.round(me.x) !== 17 || Math.round(me.y) !== 25)) { E.walkTo(17, 25, s && s.col === 1 ? () => leap(s) : null); return true; }
      if (s && s.col === col + 1) leap(s); else if (!s || s.col > col + 1) toast("Så långt når du inte. Hoppa till nästa rad med stenar.");
      return true;
    }

    // 2. the sheep pen: area and perimeter
    let post = null, fences = [], clear = 0;
    const HOMES = [[30, 20], [34, 21], [26, 21], [33, 24]], sheep = HOMES.map((h) => { const a = E.actor(h[0], h[1], A.sheep(), { home: h, speed: 1, wait: Math.random() * 3 }); E.walkers().push(a); return a; });
    [["#c9803f", 36, 20], ["#f7f2f6", 34, 17], ["#c9803f", 40, 24]].forEach((h) => E.walkers().push(E.actor(h[1], h[2], A.hen(h[0]), { home: [h[1], h[2]], speed: 1.3, wait: 1 })));
    const drop = (list) => list.forEach((t) => { const i = W.things.indexOf(t); if (i >= 0) W.things.splice(i, 1); });
    function rectOf(a, b) { return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]; }
    const FX = A.fence(true), FY = A.fence(false);
    function fenceIn(q) { const l = []; for (let x = q[0]; x <= q[2]; x++) [q[1] - 0.5, q[3] + 0.5].forEach((y) => l.push(W.put("fence", x, y, FX, { solid: false }))); for (let y = q[1]; y <= q[3]; y++) [q[0] - 0.5, q[2] + 0.5].forEach((x) => l.push(W.put("fence", x, y, FY, { solid: false }))); return l; }
    function closePen(q) { for (let x = q[0]; x <= q[2]; x++) for (let y = q[1]; y <= q[3]; y++) W.blocked.add(W.key(x, y)); sheep.forEach((s) => { s.pen = q; }); }
    const here = () => [Math.round(me.x), Math.round(me.y)];
    function setPost() {
      const t = here(); drop(fences); fences = []; clear = 0;
      if (!post) { post = { at: t, t: W.put("post", t[0], t[1], A.post(), { solid: false }) }; burst(t[0], t[1], 8); E.actions(true); return; }
      const q = rectOf(post.at, t), w = q[2] - q[0] + 1, h = q[3] - q[1] + 1, a = w * h, p = 2 * (w + h); drop([post.t]); post = null; fences = fenceIn(q); burst(t[0], t[1], 12); E.actions(true);
      if (a === 12 && p === 14) {
        S.pen = q; closePen(q); sheep.forEach((s, i) => { s.speed = 4; s.path = [[q[0] + (i % 2) * (w - 1), q[1] + (i >> 1) * (h - 1)]]; });
        const out = [[t[0], q[1] - 1], [q[0] - 1, t[1]], [q[2] + 1, t[1]], [t[0], q[3] + 1]].filter((o) => W.type(o[0], o[1]) && !W.blocked.has(W.key(o[0], o[1]))).sort((m, n) => Math.hypot(m[0] - t[0], m[1] - t[1]) - Math.hypot(n[0] - t[0], n[1] - t[1]))[0];
        return hop(out[0], out[1], () => restore("hagen"));
      }
      clear = 6; missed("hagen", "Din hage är " + w + " gånger " + h + ". Den har " + words(a, "ruta", "rutor") + " och " + p + " meter staket. " + (a === 12 ? "Rutorna stämmer, men staketet ska vara 14 meter." : p === 14 ? "Staketet stämmer, men det ska vara 12 rutor." : "Det ska vara 12 rutor och 14 meter staket."));
    }

    // 3. the garden: fractions of twelve
    const SEEDS = [["solros", "Solrosor"], ["morot", "Morötter"], ["pumpa", "Pumpor"]], PL = W.place("landet"), young = SEEDS.map((s) => A.plants[s[0]](false)), grown = SEEDS.map((s) => A.plants[s[0]](true)); let seed = 0;
    const soil = []; for (let i = 0; i < 12; i++) { const t = PL.tile(i % 4, i / 4 | 0); soil.push(W.put("plant", t[0], t[1], young[0], { solid: false, hidden: true })); }
    const countOf = (k) => S.soil.filter((v) => v === k + 1).length;
    function garden() { soil.forEach((t, i) => { const v = S.soil[i] || 0; t.hidden = !v; if (v) t.s = (isDone("landet") ? grown : young)[v - 1]; }); }
    function sow(x, y) { const m = PL.math(x, y), i = m[1] * 4 + m[0]; while (S.soil.length < 12) S.soil.push(0); S.soil[i] = S.soil[i] === seed + 1 ? 0 : seed + 1; burst(x, y, 4); garden(); seeds(); E.save(); }
    function seeds() {
      const box = $("task-body"); if (task !== "landet") return; box.textContent = "";
      const row = el("div", undefined, "row"); SEEDS.forEach((s, i) => { const b = el("button", undefined, "pic"); b.setAttribute("aria-pressed", String(seed === i)); const c = A.canvas(44, 44), q = grown[i].c; c.getContext("2d").drawImage(q, (44 - q.width) >> 1, (44 - q.height) >> 1); b.append(c, el("span", s[1]), el("b", String(countOf(i)))); b.addEventListener("click", () => { seed = i; seeds(); }); row.append(b); }); box.append(row);
    }
    function openGarden() { openTask("landet", [37, 28], 7, "Olles frön", "Hälften solrosor, en tredjedel morötter och resten pumpor.", () => {}, ["Vattna", water]); seeds(); }
    function water() {
      const n = [0, 1, 2].map(countOf), left = 12 - n[0] - n[1] - n[2];
      if (left) return toast(words(left, "ruta är tom", "rutor är tomma") + ". Så i alla 12 rutor först.", true);
      if (n[0] === 6 && n[1] === 4) { S.done.landet = true; garden(); delete S.done.landet; soil.forEach((t) => burst(t.x, t.y, 3)); return restore("landet"); }
      missed("landet", n[0] !== 6 ? "Du har solrosor i " + n[0] + " av 12 rutor. Det ska vara hälften." : "Solrosorna stämmer! Du har morötter i " + n[1] + " av 12 rutor. Det ska vara en tredjedel.");
    }

    // 4. the bridge of planks: decimals that make 4 metres
    const LONG = [1.8, 1.3, 1.5, 0.9, 1.2, 0.7], WOOD = [["#e0ae78", "#a8744c"], ["#c99565", "#825339"], ["#d9a56a", "#96694a"]];
    const total = () => Math.round(S.planks.reduce((s, i) => s + LONG[i], 0) * 10) / 10;
    function openPlanks() {
      openTask("plankor", [41, 22], 6, "Nils plankor", "Tryck på en planka för att lägga ut den eller ta tillbaka den.", (box) => {
        const row = el("div", undefined, "planks"); LONG.forEach((l, i) => { const b = el("button"), bar = el("i"); bar.style.width = l * 46 + "px"; b.setAttribute("aria-pressed", String(S.planks.includes(i))); b.append(bar, el("span", sv(l) + " m")); b.addEventListener("click", () => { const at = S.planks.indexOf(i); if (at >= 0) S.planks.splice(at, 1); else S.planks.push(i); b.setAttribute("aria-pressed", String(at < 0)); E.save(); }); row.append(b); }); box.append(row);
      }, ["Testa bron", () => {
        const t = total(); if (!t) return toast("Lägg ut en planka först.", true); if (t === 4) return restore("plankor");
        missed("plankor", "Plankorna är " + sv(t) + " meter tillsammans. Det är " + sv(Math.abs(4 - t)) + " meter för " + (t < 4 ? "kort." : "långt."));
      }]);
    }

    // 5. the mill: a program with a loop
    const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]], CARTS = [0, 1, 2, 3].map(A.cart), PM = W.place("kvarnen"), STEPS = { f: "Fram", v: "Vänster", h: "Höger" };
    const cart = W.put("cart", 49, 27, CARTS[0], { solid: false }), prog = []; let times = 1, run = null, dir = 0;
    function setCart(x, y, d) { const t = PM.tile(x, y); cart.x = t[0]; cart.y = t[1]; dir = d; cart.s = CARTS[d]; }
    function program(box) {
      box = box || $("task-body"); if (task !== "kvarnen") return; box.textContent = "";
      const list = el("ol", undefined, "prog"); for (let i = 0; i < 6; i++) { const li = el("li"); if (prog[i]) { const b = el("button", STEPS[prog[i]]); b.setAttribute("aria-label", "Ta bort steg " + (i + 1) + ", " + STEPS[prog[i]].toLowerCase()); b.addEventListener("click", () => { if (run) return; prog.splice(i, 1); program(); }); if (run && run.step === i) b.className = "now"; li.append(b); } list.append(li); }
      const add = el("div", undefined, "row"); Object.keys(STEPS).forEach((k) => { const b = el("button", STEPS[k]); b.addEventListener("click", () => { if (run) return; if (prog.length > 5) return toast("Programmet är fullt. Tryck på ett steg för att ta bort det.", true); prog.push(k); program(); }); add.append(b); });
      const rep = el("div", undefined, "rep"), less = el("button", "−"), more = el("button", "+"); less.setAttribute("aria-label", "Färre gånger"); more.setAttribute("aria-label", "Fler gånger"); less.addEventListener("click", () => { if (!run) { times = Math.max(1, times - 1); program(); } }); more.addEventListener("click", () => { if (!run) { times = Math.min(9, times + 1); program(); } });
      rep.append(el("span", "Upprepa"), less, el("b", String(times)), more, el("span", times === 1 ? "gång" : "gånger")); box.append(list, add, rep);
    }
    function openMill() { openTask("kvarnen", [52, 25], 8, "Kärrans program", "Vänster och höger vrider kärran på stället. Tryck på ett steg för att ta bort det.", () => {}, ["Kör kärran", start]); program(); }
    function start() {
      if (run) return; if (!prog.length) return toast("Lägg till steg i programmet först.", true);
      setCart(0, 0, 0); run = { at: [0, 0], lap: 0, step: -1, wait: 0.35, from: null, t: 0, seen: false };
    }
    function stop(text) { run.over = 1.8; missed("kvarnen", text); }
    function drive(dt) {
      if (!run) return;
      if (run.over) { run.over -= dt; if (run.over <= 0) { run = null; setCart(0, 0, 0); program(); } return; }
      if (run.from) { run.t = Math.min(1, run.t + dt * (E.calm ? 20 : 3.4)); const a = PM.tile(run.from[0], run.from[1]), b = PM.tile(run.at[0], run.at[1]); cart.x = a[0] + (b[0] - a[0]) * run.t; cart.y = a[1] + (b[1] - a[1]) * run.t; if (run.t < 1) return; run.from = null; if (run.off) { burst(cart.x, cart.y, 14); return stop(run.seen ? "Kärran kom till kvarnen men fortsatte. Hur många gånger ska den upprepa?" : "Kärran körde av vägen på varv " + (run.lap + 1) + ", steg " + (run.step + 1) + "."); } if (run.at[0] === 6 && run.at[1] === 3) run.seen = true; }
      run.wait -= dt; if (run.wait > 0) return; run.wait = 0.16; run.step++;
      if (run.step >= prog.length) { run.step = 0; run.lap++; }
      if (run.lap >= times) { if (run.at[0] === 6 && run.at[1] === 3) { run = null; return restore("kvarnen"); } run.step = -1; program(); return stop("Kärran stannade innan den kom fram. Vägen är längre än så."); }
      program(); const k = prog[run.step];
      if (k === "f") { run.from = run.at; run.at = [run.at[0] + DIRS[dir][0], run.at[1] + DIRS[dir][1]]; run.t = 0; run.off = !STAIR.some((q) => q[0] === run.at[0] && q[1] === run.at[1]); } else { dir = (dir + (k === "v" ? 1 : 3)) % 4; cart.s = CARTS[dir]; run.wait = 0.4; }
    }

    const nearSign = (close) => close({ x: 60, y: 27 }, 2.3);
    return {
      petWaits: () => !isDone("stenar") && (col > 0 || Boolean(me.leap) || me.x > 17.2) && me.x < 24, // it would stand on the numbers
      walk: walk, stone: (x, y) => !isDone("stenar") && Boolean(stoneAt(x, y)),
      talked(id) { if (id === "landet") openGarden(); if (id === "plankor") openPlanks(); if (id === "kvarnen") openMill(); },
      done(id, loading) {
        if (id === "stenar") { stones.filter((s) => s.ok).forEach((s) => { s.lit = true; W.walk.add(W.key(s.x, s.y)); }); [[17, 25], [18, 25], [19, 24], [20, 25], [21, 26], [22, 25], [23, 24], [24, 25]].forEach((q, i, l) => { if (i) link(l[i - 1], q); }); }
        if (id === "hagen" && loading && S.pen) { fenceIn(S.pen); closePen(S.pen); sheep.forEach((s, i) => { s.x = S.pen[i % 2 ? 0 : 2]; s.y = S.pen[i > 1 ? 1 : 3]; }); }
        if (id === "landet") garden();
        if (id === "plankor") link([41, 22], [46, 22]);
        if (id === "kvarnen") { setCart(6, 3, 1); W.mill.frames = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => A.windmill(i / 10, true)); W.mill.fps = 11; E.unlock("stranden"); }
      },
      load() { garden(); },
      acts(list, on, inside, close) {
        if (on("hagen") && inside("hagen") && !me.leap) { list.push([post ? "Sätt andra stolpen här" : "Sätt en stolpe här", setPost]); if (post) list.push(["Ta bort stolpen", () => { drop([post.t]); post = null; E.actions(true); }]); }
        if (on("landet")) { if (task !== "landet" && close({ x: 37.5, y: 29 }, 4)) list.push(["Så i landet", openGarden]); if (task === "landet" && inside("landet")) list.push(["Så här", () => sow(Math.round(me.x), Math.round(me.y))]); }
        if (on("plankor") && !task && close({ x: 41, y: 22 }, 3)) list.push(["Lägg plankor", openPlanks]);
        if (on("kvarnen") && !task && (inside("kvarnen") || close({ x: 50, y: 24 }, 4))) list.push(["Styr kärran", openMill]);
        if (nearSign(close)) list.push(S.open.includes("stranden") ? ["Gå till stranden", () => E.travel("stranden")] : ["Läs skylten", () => toast("Till stranden. Vägen öppnas när dimman är borta.")]);
      },
      quest(id, talked) {
        return !talked ? { stenar: "Hitta Siri. Hon står vid ån till höger om lägret.", hagen: "Gå över ån och hitta Greta.", landet: "Hitta Olle. Han står vid grönsakslandet.", plankor: "Hitta Nils vid nästa å.", kvarnen: "Gå över bron och hitta Malte vid kvarnen." }[id]
          : { stenar: "Hoppa på stenarna 3, 7, 11 och fortsätt mönstret.", hagen: "Bygg en hage med 12 rutor och 14 meter staket.", landet: "Så hälften solrosor, en tredjedel morötter och resten pumpor.", plankor: "Lägg plankor som är 4 meter tillsammans.", kvarnen: "Skriv ett program som kör kärran längs stenvägen till kvarnen." }[id];
      },
      click(x, y) { if (task !== "landet" || !PL.has(x, y)) return false; sow(x, y); if (Math.hypot(x - me.x, y - me.y) > 3) E.walkTo(x, y); return true; },
      update(dt) {
        drive(dt); stones.forEach((s) => { if (s.wet > 0) s.wet -= dt; }); paintStones();
        if (clear > 0) { clear -= dt; if (clear <= 0) { drop(fences); fences = []; } }
        if (post && Math.hypot(me.x - post.at[0], me.y - post.at[1]) > 12) { drop([post.t]); post = null; }
      },
      under(d) { // drawn on the ground, below the things
        const { g, sx, sy } = d;
        if (post) { const t = d.hover && W.place("hagen").has(d.hover[0], d.hover[1]) && !me.path.length ? d.hover : here(); if (W.place("hagen").has(t[0], t[1])) { const q = rectOf(post.at, t); for (let x = q[0]; x <= q[2]; x++) for (let y = q[1]; y <= q[3]; y++) d.mark(x, y, "#ffffff", "#ffffff"); } }
        if (S.talked.plankor || isDone("plankor")) { let x = 41.5; S.planks.forEach((i, n) => { const x1 = x + LONG[i], P = (u, v, z) => [sx(u, v), sy(u, v) - z], c = WOOD[n % 3]; A.poly(g, [P(x, 22.36, 0), P(x1, 22.36, 0), P(x1, 22.36, -4), P(x, 22.36, -4)], "#5d3a33"); A.poly(g, [P(x, 21.64, 0), P(x1 - 0.03, 21.64, 0), P(x1 - 0.03, 22.36, 0), P(x, 22.36, 0)], c[0]); [21.64, 22, 22.36].forEach((v) => { const a = P(x, v, 0), b = P(x1, v, 0); A.line(g, a[0], a[1], b[0], b[1], c[1]); }); const e = P(x1, 21.64, 0), f = P(x1, 22.36, 0); A.line(g, e[0], e[1], f[0], f[1], "#3a2430", 1); x = x1; }); }
        if (S.talked.kvarnen && !isDone("kvarnen")) { const v = DIRS[dir], X = sx(cart.x + v[0] * 0.8, cart.y - v[1] * 0.8), Y = sy(cart.x + v[0] * 0.8, cart.y - v[1] * 0.8), u = [(v[0] + v[1]) * 7, (v[0] - v[1]) * 3.5], n = [(v[0] - v[1]) * -6, (v[0] + v[1]) * 3]; A.poly(g, [[X + u[0], Y + u[1]], [X - u[0] + n[0], Y - u[1] + n[1]], [X - u[0] - n[0], Y - u[1] - n[1]]], "#e8603a"); }
      }
    };
  }

  return {
    name: "Ängen", last: "kvarnen", start: [10, 28], cover: [205, 218, 236], thick: 0.76, warm: 0.35,
    map: { places: PLACES, land: land, paths: PATHS, ground: ground, build: build, finds: finds, grass: ["#6fae52", "#80bf5b", "#92cd66", "#a4d972"] },
    people: people, extra: extra, rules: rules, count: "Klara platser",
    items: { fagelbad: ["Fågelbad", "stenar"], far: ["Får", "hagen"], solrosor: ["Solrosor", "landet"], bord: ["Picknickbord", "plankor"], vindsnurra: ["Vindsnurra", "kvarnen"], hobal: ["Höbal", 5], drake: ["Drake", 10] },
    find: { save: "butterflies", one: "två fjärilar", many: "par fjärilar", title: "Fjärilar", look: "butterfly" },
    finished: ["Ängen är klar", "Följ stigen till skylten och gå vidare till stranden, eller utforska ängen."],
    end: { title: "Dimman är borta", next: ["stranden", "Gå vidare till stranden"], list: ["fortsatt en talföljd", "byggt en hage med rätt area och omkrets", "räknat ut hälften och en tredjedel av 12", "lagt ihop decimaltal till 4 meter", "skrivit ett program som upprepar"] }
  };
}());
