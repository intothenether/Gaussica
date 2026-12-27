"use strict";
// Expedition: the regions of the game and what the site knows about them agree, every place leads to a lesson that exists, the game's page loads only
// files from the site, every kind of pet has a drawing, the progress is read and saved as it should be, and only the game's page may be shown in a frame.
const fs = require("fs");
const ROOT = require("path").join(__dirname, "..") + "/";
const read = (f) => fs.readFileSync(ROOT + f, "utf8");
let failures = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) failures++; };

// a small page: enough to make the frame, the card and the buttons
function node(tag) {
  const n = {
    tag: tag, children: [], hidden: true, className: "", textContent: "", attrs: {}, on: {},
    append() { this.children.push(...arguments); }, appendChild(c) { this.children.push(c); return c; }, replaceChildren() { this.children = Array.from(arguments); },
    setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(t, f) { this.on[t] = f; }, focus() {}
  };
  return n;
}
const classes = new Set();
global.document = { createElement: node, body: { classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c) } } };
global.window = { Art: {} };
const X = require(ROOT + "expedition.js");
["angen", "stranden", "skogen"].forEach((r) => require(ROOT + "expedition-" + r + ".js"));

// ----- the regions -----
const lessons = new Set(JSON.parse(read("lessons/index.json")).lessons.map((f) => JSON.parse(read("lessons/" + f)).id));
const order = JSON.parse(/const ORDER = (\[[^\]]+\])/.exec(read("expedition-game.js"))[1]);
ok(JSON.stringify(X.REGIONS.map((r) => r.id)) === JSON.stringify(order), "the site and the game have the same regions in the same order");
X.REGIONS.forEach((r) => {
  const D = window.Regions[r.id];
  ok(D && D.name === r.name, r.id + " has the same name in the game");
  ok(JSON.stringify(D.map.places.map((p) => p.id).sort()) === JSON.stringify(r.places.slice().sort()), r.name + ": the same places");
  ok(D.people.every((p) => r.places.includes(p.id)) && D.people.length === r.places.length, r.name + ": somebody to help at every place");
  D.map.places.forEach((p) => ok(lessons.has(p.lesson), p.name + " leads to a lesson that exists (" + p.lesson + ")"));
});

// ----- the pets -----
const KINDS = require(ROOT + "pet-art.js").KINDS;
require(ROOT + "expedition-pets.js");
ok(JSON.stringify(window.Art.PETS.slice().sort()) === JSON.stringify(Object.keys(KINDS).sort()), "every kind of pet in Gaussica has a drawing in the game");

// ----- the page of the game -----
const page = read("expedition.html");
const sources = Array.from(page.matchAll(/(?:src|href)="([^"]+)"/g)).map((m) => m[1]);
ok(sources.length >= 6 && sources.every((s) => /^\.\/[\w-]+\.js$/.test(s) && fs.existsSync(ROOT + s.slice(2))), "expedition.html loads only scripts of the site, and they exist");
ok(!/https?:\/\//.test(page) && !/<script>/.test(page), "nothing comes from another server, and there is no script inside the page");
Array.from(page.matchAll(/url\("\.\/([^"]+)"\)/g)).forEach((m) => ok(fs.existsSync(ROOT + m[1]), m[1] + " exists"));
ok(!sources.some((s) => read("index.html").includes(s)), "the start page does not load the game");

// ----- the progress -----
ok(X.summary(X.recordOf(null)) === null && X.summary(X.recordOf({ lessonProgress: {} })) === null, "a student who has not begun has nothing");
ok(X.recordOf({ lessonProgress: { expedition: { v: 1, state: { started: true } } } }).state.started, "the record is found under the key expedition");
const s = X.summary({ v: 1, state: { started: true, region: "stranden", done: { spegeln: true, stenar: true } } });
ok(s.name === "Stranden" && s.done === 1 && s.total === 5 && !s.all, "only the places of the region the student is in are counted");
const every = {}; X.REGIONS.forEach((r) => r.places.forEach((p) => { every[p] = true; }));
ok(X.summary({ v: 1, state: { started: true, region: "skogen", done: every } }).all, "everything done is seen");

// ----- open, save and close -----
let record = X.recordOf(null), sent = 0, left = 0, closed = 0;
const c = node("div");
const deps = { container: c, getRecord: () => record, store: (r) => { record = r; }, send: () => { sent++; }, lessonTitle: (id) => (id === "skala" ? "Skala" : ""), openLesson() {}, pet: () => ({ kind: "cow", color: "gradde", name: "Mumma" }), coins: () => 5, onExit: () => { left++; }, onClose: () => { closed++; } };
ok(!X.host(), "no game is open to begin with");
X.open(deps);
ok(c.children.length === 1 && c.children[0].src === "./expedition.html" && !c.hidden && classes.has("player-open"), "the game is opened in a frame");
ok(X.host().pet().name === "Mumma" && X.host().kinds() === KINDS, "the game gets the student's own pet and the kinds");
const host = X.host(), state = { started: true, at: [1, 2] };
host.save(state);
ok(sent === 1 && record.v === 1 && record.updatedAt > 0 && record.state.at[0] === 1, "what is won is saved and sent at once");
state.at[0] = 9;
ok(record.state.at[0] === 1, "what is saved is a copy");
state.at[0] = 1; host.save(state);
ok(sent === 1, "nothing is sent when nothing has changed");
state.at[0] = 5; host.save(state, true); state.at[0] = 6; host.save(state, true);
ok(sent === 1 && record.state.at[0] === 6, "walking is remembered but not sent at every step");
X.closeActive();
ok(sent === 2 && c.hidden && !c.children.length && !X.host() && !classes.has("player-open"), "closing sends the last steps and removes the game");
X.open(deps); X.host().leave(); X.closeActive(); X.closeActive();
ok(left === 1 && sent === 2 && closed === 2, "leaving goes back to the site, and closing twice is harmless");

// ----- what a finished place gives -----
record = X.recordOf(null);
X.open(deps);
ok(X.host().coins("stenar") === 5, "a new place gives coins");
X.host().save({ started: true, done: { stenar: true, lens: true } });
ok(JSON.stringify(record.won) === '["stenar"]' && X.host().coins("stenar") === 0 && X.host().coins("hagen") === 5, "the finished place is written down, and gives coins once");
X.host().save(null);
ok(record.state === null && X.won(record).length === 1 && X.host().coins("stenar") === 0, "starting over keeps what was won, and does not pay again");
X.host().save({ started: true, done: { stenar: true, hagen: true } });
ok(X.won(record).join() === "stenar,hagen", "a new place after starting over counts");
deps.pet = () => null;
ok(X.host().coins("landet") === 0, "without a pet there are no coins to talk about");
X.closeActive();

const server = read("server.js"), sw = read("sw.js");
ok(/inFrame \? "SAMEORIGIN" : "DENY"/.test(server) && /=== "\/expedition\.html"/.test(server), "the server lets only the game's page be shown in a frame");
ok(/req\.destination !== "iframe"/.test(sw), "offline, the start page is never shown inside the frame");

console.log(failures ? failures + " FAILED" : "ALL PASSED");
process.exit(failures ? 1 : 0);
