"use strict";
// The pet: how coins are earned (and not), what the shop sells, and that every combination of animal, colour and
// clothes can be drawn.
const fs = require("fs");
const ROOT = require("path").join(__dirname, "..") + "/";
global.window = {};
global.document = { createElement: () => ({}) };
require(ROOT + "lesson-model.js");
const Art = require(ROOT + "pet-art.js");
const Pet = require(ROOT + "pet.js");
const L = window.GaussicaLesson;

let failures = 0;
const ok = (c, m) => { if (!c) { failures++; console.log("FAIL: " + m); } };

const idx = JSON.parse(fs.readFileSync(ROOT + "lessons/index.json", "utf8"));
const lessons = idx.lessons.map((f) => JSON.parse(fs.readFileSync(ROOT + "lessons/" + f, "utf8")));

// ----- the shop -----
const ids = Art.ITEMS.map((i) => i.id);
ok(new Set(ids).size === ids.length, "every item has its own id");
const SLOTS = ["hat", "face", "neck"].concat(Art.ROOM_SLOTS.map((s) => s[0]));
ok(Art.ITEMS.every((i) => SLOTS.includes(i.slot) && i.price >= 10 && i.price <= 100 && i.name), "every item has a slot, a name and a sensible price");
ok(Art.ITEMS.filter((i) => i.price <= 20).length >= 4, "there is something cheap to buy first");
["hat", "face", "neck", "wall"].forEach((s) => ok(Art.ITEMS.filter((i) => i.slot === s).length >= 4, "enough things to choose from in " + s));
ok(!Art.ITEMS.some((i) => i.slot === "bg" || /^bg-/.test(i.id)), "there are no backgrounds in the shop: they are wallpapers");

// every animal, colour and item can be drawn, and the markup is clean
let drawn = 0;
Object.keys(Art.KINDS).forEach((kind) => {
  ok(Art.KINDS[kind].colors.length === (kind === "axolotl" ? 5 : 4) && Art.KINDS[kind].names.length >= 3, kind + ": colours and names (the axolotl has a fifth, blue)");
  Art.KINDS[kind].colors.forEach((c) => {
    Art.ITEMS.forEach((it) => {
      const worn = {}, room = {};
      if (Art.isRoomSlot(it.slot)) room[it.slot] = it.id; else worn[it.slot] = it.id;
      ["", "happy"].forEach((mood) => {
        const s = Art.svg({ kind: kind, color: c.id, name: "Test <b>", worn: worn, room: room, scene: Art.isRoomSlot(it.slot) ? "room" : "" }, { mood: mood });
        drawn += 1;
        ok(/^<svg[\s\S]*<\/svg>$/.test(s) && !/NaN|undefined|null/.test(s) && !/<b>/.test(s), kind + "/" + c.id + "/" + it.id + ": clean markup");
      });
    });
  });
  const f = Art.face({ kind: kind, color: "x", worn: { hat: "hatt-keps" } }, "happy");
  ok(/viewBox="-?\d+ \d+ \d+ \d+"/.test(f) && !/viewBox="0 0 200 200"/.test(f), kind + ": the small face is cut out of the whole");
});
Art.ITEMS.forEach((it) => ok(/viewBox="[\d. -]+"/.test(Art.thumb(it.id)) && !/NaN/.test(Art.thumb(it.id)), it.id + ": a thumbnail"));
ok(Art.svg({ kind: "ghost", color: "?", worn: { hat: "finns-inte" } }).indexOf("pet-dog") > 0, "an unknown animal becomes a dog");

// ----- the pet record -----
const pet = Pet.makePet("cat", "gra", "  Luna!! <i> ");
ok(pet.kind === "cat" && pet.color === "gra" && pet.name === "Luna i", "the name is cleaned: " + JSON.stringify(pet.name));
ok(Pet.makePet("dog", "?", "").name === "Mopsen" && Pet.makePet("ghost", "x", "a").kind === "dog", "defaults");
ok(Pet.makePet("penguin", "rosa", "x".repeat(40)).name.length === 16, "names are at most 16 letters");

const keps = "hatt-keps", krona = "hatt-krona";
let r = Pet.buyItem(pet, keps, 10);
ok(r.error && /5 mynt/.test(r.error), "too few coins: " + r.error);
r = Pet.buyItem(pet, keps, 30);
ok(!r.error && r.pet.owned[keps] === 15 && r.pet.worn.hat === keps, "buying puts it on and records the price paid");
ok(Pet.spentOf(r.pet) === 15 && Pet.balanceOf(50, r.pet) === 35 && Pet.balanceOf(5, r.pet) === 0, "the balance is what was earned minus what was spent, never below zero");
ok(Pet.buyItem(r.pet, keps, 99).error, "the same thing cannot be bought twice");
ok(Pet.buyItem(pet, "finns-inte", 99).error, "an item that does not exist cannot be bought");
let w = Pet.wearItem(r.pet, "hat", null).pet;
ok(!w.worn.hat && w.owned[keps] === 15, "taking it off keeps it");
ok(Pet.wearItem(w, "hat", keps).pet.worn.hat === keps, "and it can be put on again");
ok(!Pet.wearItem(w, "hat", krona).pet.worn.hat, "something that is not owned cannot be put on");
ok(!Pet.wearItem(r.pet, "neck", keps).pet.worn.neck, "an item only goes in its own place");
const wallBuy = Pet.buyItem(pet, "rum-vagg-gras", 99);
ok(wallBuy.pet.room.wall === "rum-vagg-gras" && wallBuy.pet.owned["rum-vagg-gras"] === 25 && !Pet.wearItem(wallBuy.pet, "wall", null).pet.room.wall, "a wallpaper is bought, put on and taken off");
ok(pet.owned && Object.keys(pet.owned).length === 0, "the old record is not changed");

// ----- earning coins -----
const lesson = lessons.find((l) => l.id === "addition");
const tasks = L.tasks(lesson);
const now = new Date("2026-03-10T12:00:00Z").getTime();
const iso = (ms) => new Date(ms).toISOString();
const allDone = {};
tasks.forEach((t) => { allDone[t.id] = { answer: "x", feedbackType: "correct", completed: true }; });
function ledger(student, stars) {
  const get = (id) => (student.lessonProgress || {})[id];
  return Pet.earned({ lessons: lessons, student: student, getProgress: get, lessonStars: () => ({ stars: stars || 1 }) });
}
const withPet = (extra) => Object.assign({ lessonProgress: { pet: pet }, attempts: [], feedback: [] }, extra || {});

require(ROOT + "expedition.js");
const trip = (n) => ({ v: 1, state: { started: true, done: { stenar: true, hagen: true, lens: true } }, won: ["stenar", "bron", "nagot-annat"].slice(0, n) });
ok(ledger({ lessonProgress: { pet: pet, expedition: trip(3) }, attempts: [] }).parts.find((p) => p.id === "expedition").amount === 15, "5 coins for each place in Expedition, now or before starting over, and only for real places");
ok(ledger({ lessonProgress: { expedition: trip(3) }, attempts: [] }).total === 0, "and none without a pet");
ok(ledger({ lessonProgress: {}, attempts: [] }).total === 0, "no pet, no coins");
ok(ledger(withPet()).total === 20, "a new pet gets the welcome present: " + ledger(withPet()).total);

let s = withPet({ lessonProgress: { pet: pet, addition: { started: true, answers: allDone } } });
ok(ledger(s, 1).total === 20 + 10 && ledger(s, 2).total === 20 + 12 && ledger(s, 3).total === 20 + 14, "a finished lesson gives 10, and 2 or 4 more for two or three stars");
s = withPet({ lessonProgress: { pet: pet, addition: { started: true, answers: Object.assign({}, allDone, { [tasks[0].id]: { answer: "x" } }) } } });
ok(ledger(s).total === 20, "an unfinished lesson gives nothing");

// stuck with a question after a mistake: one coin, three at most per lesson
const att = (taskId, completed, ms, lessonId) => ({ lessonId: lessonId || "addition", taskId: taskId, completed: completed, feedbackType: completed ? "correct" : "hint", attemptNo: 1, timestamp: iso(ms) });
const trouble = [];
tasks.slice(0, 5).forEach((t, i) => { trouble.push(att(t.id, false, now + i * 10)); trouble.push(att(t.id, true, now + i * 10 + 5)); });
const stuckCoins = ledger(withPet({ attempts: trouble })).parts.find((p) => p.id === "stuck");
ok(stuckCoins && stuckCoins.amount === Math.min(3, Math.min(5, tasks.length)), "sticking with questions after a mistake gives at most 3 per lesson: " + (stuckCoins && stuckCoins.amount));
ok(!ledger(withPet({ attempts: tasks.map((t, i) => att(t.id, true, now + i)) })).parts.find((p) => p.id === "stuck"), "right the first time gives no 'stuck' coin");
ok(!ledger(withPet({ attempts: [att(tasks[0].id, false, now)] })).parts.find((p) => p.id === "stuck"), "a mistake that is never fixed gives nothing");

// practice: one coin per new question, ten a day
const practice = [];
for (let i = 0; i < 14; i++) practice.push(att("practice-sum-" + i, true, now + i * 1000));
for (let i = 0; i < 3; i++) practice.push(att("practice-sum-" + (20 + i), true, now + 3 * 86400000 + i * 1000));
practice.push(att("practice-sum-0", true, now + 5000));             // the same question again
const pc = ledger(withPet({ attempts: practice })).parts.find((p) => p.id === "practice");
ok(pc && pc.amount === 10 + 3, "practice gives 1 coin per new question and at most 10 a day: " + (pc && pc.amount));
ok(!ledger(withPet({ attempts: [att("practice-sum-1", false, now)] })).parts.find((p) => p.id === "practice"), "a wrong practice answer gives nothing");

// coming back to a kind of question that went wrong on an earlier day: 2 coins, three a day at most
const DAY = 86400000;
const tpl = lesson.practice[0];
const sub = (taskId, completed, ms) => ({ timestamp: iso(ms), lessonId: "l", taskId: taskId, completed: completed });
const fake = [{ id: "l", practice: [{ id: "k1", for: ["a"] }, { id: "k2", for: ["b"] }, { id: "k3", for: ["c"] }, { id: "k4", for: ["d"] }, { id: "k5", for: ["e"] }] }];
const fakeIds = new Set(["l"]);
const cb = (subs) => Pet.comebackCoins(subs, fakeIds, fake);
ok(cb([sub("a", false, now), sub("practice-k1-x1", true, now + DAY)]) === 2, "a lesson question that went wrong, and a generated question of the same kind solved first try the next day, gives 2 coins");
ok(cb([sub("a", false, now), sub("practice-k1-x1", true, now + 5000)]) === 0, "the same day does not count");
ok(cb([sub("a", false, now), sub("a", true, now + 1000), sub("practice-k1-x1", true, now + DAY)]) === 2, "a mistake that was fixed the same day still counts when the kind comes back first try on a later day");
ok(cb([sub("a", false, now), sub("practice-k1-x1", false, now + DAY), sub("practice-k1-x1", true, now + DAY + 1000)]) === 0, "solved after a mistake is not a comeback");
ok(cb([sub("a", false, now), sub("practice-k1-x1", true, now + DAY), sub("practice-k1-x2", true, now + 2 * DAY)]) === 2, "a comeback is paid once, not for every later right answer");
ok(cb([sub("a", false, now), sub("practice-k2-x1", true, now + DAY)]) === 0, "another kind of question does not count");
ok(cb([sub("b", true, now), sub("practice-k2-x1", true, now + DAY)]) === 0, "nothing was wrong, so nothing to come back to");
const five = ["a", "b", "c", "d", "e"].map((t) => sub(t, false, now));
const back = ["k1", "k2", "k3", "k4", "k5"].map((k, i) => sub("practice-" + k + "-y" + i, true, now + DAY + i));
ok(cb(five.concat(back)) === 6, "at most three comebacks a day (6 coins)");
const cbLedger = ledger(withPet({ attempts: [att(tpl.for[0], false, now), att("practice-" + tpl.id + "-z9", true, now + DAY)] }));
ok(cbLedger.parts.some((p) => p.id === "comeback" && p.amount === 2) && cbLedger.total === 20 + 2 + 1, "it shows in the coins (and the generated question itself gives its coin)");

// finished assignments from the teacher: 10 coins each, once, kept in the record
ok(Pet.claimQuests(pet, []) === null && Pet.claimQuests(null, [1]) === null, "nothing to claim");
const claimed = Pet.claimQuests(pet, [7, 9]);
ok(claimed && claimed.quests["7"] === 10 && claimed.quests["9"] === 10 && !pet.quests, "finished assignments are written into a copy of the record");
ok(Pet.claimQuests(claimed, [7, 9]) === null, "an assignment is only claimed once");
const more = Pet.claimQuests(claimed, [9, 12]);
ok(more && Object.keys(more.quests).join() === "7,9,12", "a new one is added to the old ones");
ok(ledger({ lessonProgress: { pet: claimed }, attempts: [], feedback: [] }).parts.find((p) => p.id === "quests").amount === 20, "each finished assignment gives 10 coins");
ok(ledger({ lessonProgress: { pet: claimed }, attempts: [], feedback: [] }).total === 40, "and they are added to the total");

// the placement test and gifts from the teacher
ok(ledger(withPet({ lessonProgress: { pet: pet, placement: { known: ["addition"] } } })).total === 25, "the placement test gives 5");
const gifted = ledger(withPet({ feedback: [{ sticker: "mynt10" }, { sticker: "mynt25" }, { sticker: "star" }, { sticker: null }] }));
ok(gifted.total === 20 + 35, "coins from the teacher count: " + gifted.total);
// the teacher can send the gift stickers: every backend and the message sticker list know them
["server/api.js", "cloudflare/worker.js", "local-backend.js", "mailbox.js"].forEach((f) => {
  const text = fs.readFileSync(ROOT + f, "utf8");
  ok(Object.keys(Pet.GIFTS).every((k) => text.includes('"' + k + '"') || text.includes(k + ":")), f + " knows the coin stickers");
});

// every item can be afforded by someone who has worked for a while
const stars3 = lessons.filter((l) => !l.isParentLesson).length;
ok(stars3 * 24 > Art.ITEMS.reduce((n, i) => n + i.price, 0), "the whole shop is within reach of the course (24 coins a lesson: 10 to 14 for the lesson itself, and the rest from practice, comebacks and assignments)");

// ----- the room -----
ok(Art.ROOM_SLOTS.length === 8 && Art.ROOM_SLOTS.every((s) => Art.ITEMS.filter((i) => i.slot === s[0]).length >= 2), "every place in the room has at least two things to choose from");
ok(Art.ITEMS.filter((i) => Art.isRoomSlot(i.slot)).every((i) => i.room && /viewBox/.test(Art.thumb(i.id)) && !/NaN/.test(Art.thumb(i.id))), "room things have thumbnails");
const emptyRoom = Art.svg({ kind: "cat", color: "gra", scene: "room" });
ok(/pet-room-svg/.test(emptyRoom) && emptyRoom.includes("translate(25 38) scale"), "an empty room is drawn with the pet in the middle");
ok(!/pet-room-svg/.test(Art.svg({ kind: "cat", color: "gra", scene: "room" }, { bare: true })), "the bare pet has no room (small faces)");
let rp = Pet.makePet("penguin", "rosa", "Pingo");
ok(rp.scene === "room" && !("bg" in rp), "a new pet lives in its room");
let rb = Pet.buyItem(rp, "rum-matta-bla", 99);
ok(!rb.error && rb.pet.room.rug === "rum-matta-bla" && rb.pet.scene === "room" && Pet.isOn(rb.pet, Art.item("rum-matta-bla")), "a room thing is placed in the room");
ok(!Pet.wearItem(rb.pet, "rug", null).pet.room.rug && !Pet.wearItem(rb.pet, "bed", "rum-korg").pet.room.bed, "a room thing is taken away, and one that is not owned is not placed");
ok(!Pet.wearItem(rb.pet, "bed", "rum-matta-bla").pet.room.bed, "a thing only goes in its own place in the room");

// ----- the themed sets -----
const known = new Set(lessons.map((l) => l.area));
ok(Art.SETS.length === 5 && Art.SETS.every((s) => known.has(s.area) && s.name && s.areaName), "one set for each of the five areas");
Art.SETS.forEach((set) => {
  const items = Art.ITEMS.filter((i) => i.set === set.id);
  ok(items.length === 3 && items.map((i) => i.slot).sort().join() === "face,hat,neck", set.id + ": a hat, glasses and a necklace");
  ok(items.every((i, n) => i.area === undefined && i.need === [2, 4, 6][n]) && items.every((i, n) => n === 0 || i.price >= items[n - 1].price), set.id + ": later pieces need more lessons and cost more");
  ok(lessons.filter((l) => !l.isParentLesson && l.area === set.area).length >= 6, set.id + ": the area has enough lessons to unlock the whole set");
});
const tal = Art.item("tal-hatt"), talHals = Art.item("tal-hals");
ok(Pet.lockOf(tal, { tal: 1 }) && Pet.lockOf(tal, { tal: 1 }).need === 2 && !Pet.lockOf(tal, { tal: 2 }) && !Pet.lockOf(Art.item("hatt-keps"), {}), "a themed piece is locked until enough lessons are finished, other pieces never");
ok(!Pet.lockOf(tal, undefined), "without counts nothing is locked");
let b = Pet.buyItem(pet, "tal-hatt", 99, { tal: 1 });
ok(b.error && /2 lektioner i Tal & räkning/.test(b.error) && /klarat 1/.test(b.error), "buying a locked piece is refused: " + b.error);
b = Pet.buyItem(pet, "tal-hatt", 99, { tal: 2 });
ok(!b.error && b.pet.worn.hat === "tal-hatt" && b.pet.owned["tal-hatt"] === 30, "an unlocked piece is bought and put on");
ok(Pet.buyItem(pet, "tal-hals", 99, { tal: 5 }).error, "the third piece needs six lessons");
// finished lessons per area are counted from the progress
const doneLesson = lessons.find((l) => l.area === "tal" && !l.isParentLesson && L.tasks(l).length);
const prog = { [doneLesson.id]: { started: true, answers: Object.fromEntries(L.tasks(doneLesson).map((t) => [t.id, { answer: "x", feedbackType: "correct", completed: true }])) } };
const counts = Pet.areaCounts({ lessons: lessons, getProgress: (id) => prog[id] });
ok(counts.tal === 1 && !counts.geometri, "finished lessons are counted per area: " + JSON.stringify(counts));


// ----- the pieces that badges unlock (and all of the shop in one place) -----
require(ROOT + "rewards.js");
window.GaussicaRewards.init({ getUser: () => ({ id: 1, attempts: [], rewards: true }), getCourse: () => ({ lessons: lessons }), getProgress: () => ({ answers: {} }), isActive: () => true, mailbox: null });
const badgeIds = window.GaussicaRewards.badgeList().badges.map((x) => x.id);
const earnedItems = Art.ITEMS.filter((i) => i.badges);
ok(earnedItems.length >= 12 && ["hat", "face", "neck", "wall"].every((s) => earnedItems.some((i) => i.slot === s)), "there are things that badges unlock, in every part of the shop (" + earnedItems.length + ")");
ok(earnedItems.every((i) => !i.set && i.badges.length >= 1 && i.badges.every((id) => badgeIds.includes(id))), "each is unlocked by badges that exist, and is not also a piece of a theme");
ok(new Set(earnedItems.map((i) => i.id)).size === earnedItems.length && earnedItems.every((i) => i.id.startsWith("markt-") && /viewBox/.test(Art.thumb(i.id)) && !/NaN/.test(Art.thumb(i.id))), "with ids of their own and a thumbnail");
ok(badgeIds.every((id) => earnedItems.some((i) => i.badges.includes(id))), "every badge opens something in the shop");
const lockedBadge = { id: "direkt", name: "Rätt direkt", text: "Få tre stjärnor på en lektion.", earned: false };
const sikte = Art.item("markt-sikte");
ok(Pet.lockOf(sikte, {}, [lockedBadge]) && Pet.lockOf(sikte, {}, [lockedBadge]).kind === "badge" && !Pet.lockOf(sikte, {}, [Object.assign({}, lockedBadge, { earned: true })]), "a piece is locked until its badge is earned");
ok(!Pet.lockOf(sikte, {}, undefined) && !Pet.lockOf(sikte, {}), "without the list of badges nothing is locked by badges");
b = Pet.buyItem(pet, "markt-sikte", 99, {}, [lockedBadge]);
ok(b.error && /Den är låst/.test(b.error) && /märket ”Rätt direkt”/.test(b.error) && /tre stjärnor/.test(b.error), "buying it without the badge is refused, and says which badge: " + b.error);
b = Pet.buyItem(pet, "markt-sikte", 99, {}, [Object.assign({}, lockedBadge, { earned: true })]);
ok(!b.error && b.pet.worn.face === "markt-sikte" && b.pet.owned["markt-sikte"] === Art.item("markt-sikte").price, "with the badge it is bought and put on");
const rainbow = Art.item("markt-regnbage");
const fiveBadges = ["tal", "form", "mat", "samband", "data"].map((id) => ({ id: id, name: id, text: "", earned: true }));
ok(Pet.lockOf(rainbow, {}, fiveBadges.map((x, n) => (n === 3 ? Object.assign({}, x, { earned: false }) : x))).missing.length === 1 && !Pet.lockOf(rainbow, {}, fiveBadges), "a piece that needs five badges needs all five");
ok(/märkena/.test(Pet.lockText(Pet.lockOf(rainbow, {}, fiveBadges.map((x) => Object.assign({}, x, { earned: false }))))), "and it says märkena when there are several");
ok(Pet.lockOf(tal, { tal: 1 }, []).kind === "area", "a piece of a theme is still locked by lessons, and says so");

const ALL = ["dog", "tax", "cat", "penguin", "rabbit", "hedgehog", "fox", "hamster", "dragon", "axolotl", "pig", "cow", "cockatiel"];
ok(ALL.every((k) => Art.KINDS[k]) && Object.keys(Art.KINDS).length === 13, "thirteen animals");
ALL.forEach((k) => {
  const likes = Art.KINDS[k].likes;
  ok(likes && Art.thing(likes.food) && Art.thing(likes.food).type === "food" && Art.thing(likes.toy) && Art.thing(likes.toy).type === "toy", k + ": a favourite food and a favourite toy that exist");
  ok(Pet.makePet(k, "?", "").kind === k && Pet.makePet(k, "?", "").name === Art.KINDS[k].names[0], k + ": can be chosen, with a default name");
});
ok(new Set(ALL.map((k) => Art.KINDS[k].name)).size === 13, "every animal has its own name");

// ----- food and play -----
ok(Art.FOODS.length >= 6 && Art.TOYS.length >= 5, "there are treats and toys to choose from");
[].concat(Art.FOODS, Art.TOYS).forEach((x) => {
  ok(x.price >= 1 && x.price <= 5 && x.name && x.a && x.pl, x.id + ": a name, a price and the words for it");
  ok(/viewBox="0 0 60 60"/.test(Art.snack(x.id)) && !/NaN|undefined/.test(Art.snack(x.id)), x.id + ": can be drawn");
  ok(x.type === "food" || (x.type === "toy" && ["bounce", "fly", "roll", "float"].includes(x.motion)), x.id + ": a type, and a motion for toys");
});
ok(new Set([].concat(Art.FOODS, Art.TOYS).map((x) => x.id)).size === Art.FOODS.length + Art.TOYS.length, "treats and toys have their own ids");
ok(!Art.ITEMS.some((i) => Art.thing(i.id)), "treats and toys do not share ids with the shop");

const NOON = new Date(2026, 9, 27, 12).getTime(), NEXT_DAY = new Date(2026, 9, 28, 9).getTime();
const buddy = Pet.makePet("rabbit", "vit", "Nusse");
let c = Pet.useThing(buddy, "morot", 1, NOON);
ok(c.error && /1 mynt till/.test(c.error), "too few coins: " + c.error);
ok(Pet.useThing(buddy, "finns-inte", 99, NOON).error, "an unknown thing is refused");
c = Pet.useThing(buddy, "morot", 10, NOON);
ok(!c.error && c.favorite && c.pet.use.spent === 2 && c.pet.use.love === 2 && c.pet.use.fed === 1 && c.pet.use.food === 1 && c.pet.use.play === 0, "the favourite food: costs 2, gives two hearts");
ok(Pet.spentOf(c.pet) === 2 && Pet.balanceOf(10, c.pet) === 8, "what was spent on treats is taken from the balance");
ok(buddy.use === undefined && Pet.spentOf(buddy) === 0, "the old pet is not changed");
c = Pet.useThing(c.pet, "fisk", 10, NOON);
ok(!c.error && !c.favorite && c.pet.use.love === 3 && c.pet.use.spent === 5, "another food: one heart");
c = Pet.useThing(c.pet, "applet", 10, NOON);
ok(!c.error && Pet.usedToday(c.pet, NOON).food === 3, "three treats today");
const full = Pet.useThing(c.pet, "applet", 99, NOON);
ok(full.error && /mätt/.test(full.error) && !full.pet, "a fourth treat the same day: full, and nothing is charged");
ok(!Pet.useThing(c.pet, "boll", 99, NOON).error, "toys are separate from treats");
ok(!Pet.useThing(c.pet, "applet", 99, NEXT_DAY).error && Pet.usedToday(c.pet, NEXT_DAY).food === 0, "a new day starts from zero");
let played = c.pet;
for (let i = 0; i < Pet.LIMITS.PLAY_PER_DAY; i++) played = Pet.useThing(played, "boll", 99, NOON).pet;
const tired = Pet.useThing(played, "boll", 99, NOON);
ok(tired.error && /trött/.test(tired.error) && played.use.played === Pet.LIMITS.PLAY_PER_DAY, "after five plays the pet is tired");
ok(played.use.fed === 3 && played.use.food === 3 && played.use.play === 5, "the day and the totals are counted separately");
const after = Pet.useThing(played, "boll", 99, NEXT_DAY);
ok(!after.error && after.pet.use.played === Pet.LIMITS.PLAY_PER_DAY + 1 && after.pet.use.play === 1 && after.pet.use.food === 0, "the totals keep growing across days");

// the friendship
ok(Pet.levelOf(buddy).index === 0 && Pet.levelOf(buddy).name === "Nya vänner" && Pet.levelOf(buddy).next.at === 6, "a new pet: Nya vänner, the next step at 6 hearts");
let p6 = Object.assign({}, buddy, { use: { love: 5 } });
const up = Pet.useThing(p6, "boll", 99, NOON);
ok(up.levelUp === "Kompisar" && Pet.levelOf(up.pet).index === 1, "the sixth heart: Kompisar, and the move is reported");
ok(Pet.useThing(up.pet, "boll", 99, NOON).levelUp === null, "no news while the level stays");
ok(Pet.levelOf({ use: { love: 20 } }).name === "Bästisar" && Pet.levelOf({ use: { love: 50 } }).next === null && Pet.levelOf({ use: { love: 500 } }).index === 3, "the steps go on to Superbästisar, which is the last");
ok(Pet.levelOf({ use: { love: -4 } }).index === 0 && Pet.levelOf({}).index === 0 && Pet.levelOf(null).index === 0, "odd records are handled");
ok(Pet.useThing(Object.assign({}, buddy, { use: { love: 19, day: "x" } }), "frisbee", 99, NOON).levelUp === "Bästisar", "a favourite toy of another animal is not special, but the steps are counted right");

// favourites are per animal
["dog", "cat", "fox", "dragon"].forEach((k) => {
  const pp = Pet.makePet(k, "?", "x");
  const r1 = Pet.useThing(pp, Art.KINDS[k].likes.food, 99, NOON), r2 = Pet.useThing(pp, Art.KINDS[k].likes.toy, 99, NOON);
  ok(r1.favorite && r2.favorite && r1.pet.use.love === 2 && r2.pet.use.love === 2, k + ": loves its favourites");
});
ok(!Pet.useThing(Pet.makePet("cat", "?", "x"), "morot", 99, NOON).favorite, "the cat does not love carrots");
ok(/älskar morötter/.test(Pet.careMessage(buddy, { thing: Art.thing("morot"), favorite: true, levelUp: null })) && /Mums! Nusse åt en morot/.test(Pet.careMessage(buddy, { thing: Art.thing("morot"), favorite: false })) &&
  /lekte med en boll/.test(Pet.careMessage(buddy, { thing: Art.thing("boll"), favorite: false })) && /Nu är ni kompisar/.test(Pet.careMessage(buddy, { thing: Art.thing("boll"), favorite: false, levelUp: "Kompisar" })), "the messages read well in Swedish");
ok(!/[×—]/.test(JSON.stringify([Art.FOODS.map((x) => [x.name, x.a, x.pl]), Art.TOYS.map((x) => [x.name, x.a, x.pl])])), "no multiplication sign or em dash in the texts");


// ----- the life of the pet -----
const LIFE = Pet.LIFE;
ok(Object.keys(LIFE).every((id) => LIFE[id].say.length >= 1 && LIFE[id].ms >= 2000 && (!LIFE[id].slot || Art.ROOM_SLOTS.some((s) => s[0] === LIFE[id].slot))), "every thing the pet does has words, a length and a place that exists in the room");
ok(Object.keys(LIFE).filter((id) => LIFE[id].sleep).every((id) => LIFE[id].thought), "sleeping has its z z z");
ok(Object.keys(LIFE).every((id) => Math.abs(LIFE[id].dx) <= 60 && Math.abs(LIFE[id].dy) <= 10 && Math.abs(LIFE[id].r) <= 8 && LIFE[id].sc >= 0.85 && LIFE[id].sc <= 1.05), "it moves a little and stays in the room");
const ids2 = (p, h) => Pet.lifeChoices(p, h).map((c) => c.id).sort().join();
ok(ids2({ kind: "dog" }, 12) === "blunda,hopp,titta", "without a room: hop, tilt the head, close the eyes");
ok(ids2({ kind: "dog", scene: "room", room: { bed: "rum-saeng" } }, 12) === "blunda,hopp,sova,titta", "a bed in the room: sleeping too");
const roomy = { kind: "dog", scene: "room", room: { bed: "rum-saeng", toy: "rum-boll", shelf: "rum-hylla", plant: "rum-vaxt", window: "rum-fonster", rug: "rum-matta-rod" } };
ok(ids2(roomy, 12) === "blunda,fonster,hopp,hylla,leka,mattan,sova,titta,vaxt", "with a room: sleep, rug, toy, shelf, plant and window as well");
ok(ids2({ kind: "dog", scene: "room", room: { toy: "rum-boll" } }, 12) === "blunda,hopp,leka,titta", "only what is in the room");
const weight = (p, h, id) => Pet.lifeChoices(p, h).find((c) => c.id === id).w;
ok(weight(roomy, 23, "sova") > 4 * weight(roomy, 12, "sova") && weight(roomy, 3, "leka") < weight(roomy, 12, "leka"), "at night it sleeps much more and plays less");
const sleepShare = (h) => { const l = Pet.lifeChoices(roomy, h); return l.filter((c) => LIFE[c.id].sleep).reduce((n, c) => n + c.w, 0) / l.reduce((n, c) => n + c.w, 0); };
ok(sleepShare(23) > 0.7 && sleepShare(12) < 0.3, "most of what it does at night is sleeping, and little in the day: " + sleepShare(23).toFixed(2) + " and " + sleepShare(12).toFixed(2));
const seen = new Set();
let lastPick = null, again = 0;
for (let i = 0; i < 300; i++) { const id = Pet.pickLife(roomy, 12, Math.random, lastPick); if (id === lastPick) again++; seen.add(id); lastPick = id; }
ok(again === 0 && seen.size === 9, "it never does the same thing twice in a row, and does everything in time (" + seen.size + " different)");
ok(Pet.pickLife({ kind: "dog" }, 12, () => 0.999, null) && Pet.pickLife({ kind: "dog" }, 12, () => 0, null), "the choice works at both ends of the dice");

// closed eyes are drawn for every animal, for sleeping; the happy face has none
ALL.forEach((kind) => {
  const open = Art.svg({ kind: kind, color: Art.KINDS[kind].colors[0].id }, {});
  const happy = Art.svg({ kind: kind, color: Art.KINDS[kind].colors[0].id }, { mood: "happy" });
  ok((open.match(/class="pet-eyes-closed"/g) || []).length === 1 && !/NaN/.test(open), kind + ": closed eyes, for sleeping");
  ok(!/pet-eyes-closed/.test(happy), kind + ": the happy face has no closed eyes");
  ok(/class="pet-actor"/.test(open), kind + ": the pet can move as a whole");
});
const inRoom = Art.svg({ kind: "cat", color: "gra", scene: "room", room: { toy: "rum-boll" } });
ok(/class="pet-actor"/.test(inRoom) && /<g class="room-toy">/.test(inRoom), "in the room the pet moves and the toy can bounce");

// the pet on the map: a wide picture with the whole upper body, so that gills, wings, ears and hats are not cut off
ALL.forEach((kind) => {
  const p = { kind: kind, color: Art.KINDS[kind].colors[0].id, name: "Test", worn: { hat: "hatt-kock", face: "glas-3d", neck: "hals-slips" } };
  const wide = Art.face(p, "", { wide: true });
  const small = Art.face(p, "");
  ok(/viewBox="8 0 184 150"/.test(wide) && !/NaN/.test(wide), kind + ": the wide picture for the map");
  ok(!/viewBox="8 0 184 150"/.test(small) && wide.includes("tidy") === false, kind + ": the small head is as before");
});
ok(Art.face({ kind: "axolotl", color: "rosa", worn: { neck: "hals-slips" } }, "", { wide: true }).includes("#4c9be8") && !Art.face({ kind: "axolotl", color: "rosa", worn: { neck: "hals-slips" } }, "").includes("#4c9be8"), "the wide picture shows the necklace, the small head does not");

// ----- small reactions: petting, and what the pet does with a hat, a treat, a toy -----
const day1 = new Date("2026-05-04T10:00:00Z").getTime();
const basePet = Pet.makePet("fox", "orange", "Rut");
const pat1 = Pet.petPet(basePet, day1);
ok(pat1.gained === 1 && pat1.pet.use.love === 1 && pat1.pet.use.petted === 1 && !basePet.use, "petting gives a heart, in a copy of the record");
let pp = basePet;
let hearts = 0;
for (let i = 0; i < 6; i++) { const r = Pet.petPet(pp, day1 + i * 1000); hearts += r.gained; pp = r.pet; }
ok(hearts === Pet.PETS_PER_DAY && pp.use.love === 3 && pp.use.petted === 3, "three hearts a day, and then it is only nice: " + hearts);
ok(Pet.petPet(pp, day1 + 5000).pet === pp && Pet.petPet(pp, day1 + 5000).gained === 0, "nothing changes when no heart is given");
const nextDay = Pet.petPet(pp, day1 + 86400000 + 5000);
ok(nextDay.gained === 1 && nextDay.pet.use.petted === 1 && nextDay.pet.use.love === 4, "a new day starts from zero again");
const afterTreat = Pet.useThing(pp, "bulle", 99, day1 + 6000);
ok(afterTreat.pet.use.petted === 3 && Pet.petPet(afterTreat.pet, day1 + 7000).gained === 0, "treats on the same day do not reset the petting");
const nextDayTreat = Pet.useThing(pp, "bulle", 99, day1 + 86400000 + 6000);
ok(nextDayTreat.pet.use.petted === 0, "and a treat on a new day starts the petting from zero");
let lvlPet = Pet.makePet("fox", "orange", "Rut");
lvlPet.use = { day: "x", food: 0, play: 0, petted: 0, fed: 0, played: 0, love: 5, spent: 0 };
const lv = Pet.petPet(lvlPet, day1);
ok(lv.levelUp === "Kompisar", "the heart can make the friendship grow: " + lv.levelUp);

const rea = Pet.reactionFor;
ok(rea(null).how === "pet" && rea(null).hearts && rea(null).say.length >= 2, "petting: hearts");
ok(rea(Art.item("hatt-kock")).how === "pose" && !rea(Art.item("hatt-kock")).hearts, "a hat is shown off, without hearts");
ok(rea(Art.item("glas-sol")).how === "pose" && rea(Art.item("hals-fluga")).how === "pose", "glasses and necklaces too");
ok(rea(Art.item("hatt-kock")).say.join() !== rea(Art.item("hals-fluga")).say.join(), "but each sort says something of its own");
ok(rea(Art.item("rum-vagg-gras")).how === "look" && rea(Art.item("rum-boll")).how === "look", "a new place is looked around in");
ok(rea(Art.thing("applet"), false).how === "eat" && !rea(Art.thing("applet"), false).hearts, "a treat is eaten");
ok(rea(Art.thing("applet"), true).how === "eat" && rea(Art.thing("applet"), true).hearts && /favorit/.test(rea(Art.thing("applet"), true).say[0]), "the favourite also gives hearts");
ok(rea(Art.thing("boll"), false).how === "play" && rea(Art.thing("boll"), true).hearts, "a toy is played with");
const hows = new Set([rea(null).how, rea(Art.item("hatt-kock")).how, rea(Art.thing("applet")).how, rea(Art.thing("boll")).how, rea(Art.item("rum-vagg-gras")).how]);
ok(hows.size === 5, "five different reactions");

// ----- the backgrounds became wallpapers -----
ok(Object.keys(Art.BG_TO_WALL).length === 11 && Object.values(Art.BG_TO_WALL).every((id) => Art.item(id) && Art.item(id).slot === "wall"), "every background of before has a wallpaper to become");
ok(Art.ITEMS.filter((i) => i.slot === "wall").length >= 20, "there are many wallpapers now (" + Art.ITEMS.filter((i) => i.slot === "wall").length + ")");
ok(["markt-gympa", "markt-tabell", "markt-regnbage"].every((id) => Art.item(id) && Art.item(id).slot === "wall" && Art.item(id).badges.length), "the wallpapers that badges unlock are the old unlocked backgrounds, with the same ids");
const old = { v: 1, kind: "cat", color: "gra", name: "Misse", owned: { "hatt-keps": 15, "bg-gras": 25, "bg-natt": 35, "markt-gympa": 30 }, worn: { hat: "hatt-keps" }, bg: "bg-natt", at: "2024-01-01" };
const spentBefore = Pet.spentOf(old);
const moved = Art.migrate(old);
ok(moved && !moved.bg && !("bg" in moved) && moved.scene === "room", "an old pet is moved: no background, shown in its room");
ok(moved.owned["rum-vagg-gras"] === 25 && moved.owned["rum-vagg-stjarnor"] === 35 && moved.owned["markt-gympa"] === 30 && !Object.keys(moved.owned).some((id) => /^bg-/.test(id)), "it owns the wallpapers of its backgrounds, for what it paid");
ok(Pet.spentOf(moved) === spentBefore, "and not a coin is changed: " + spentBefore + " spent before and after");
ok(moved.room.wall === "rum-vagg-stjarnor" && moved.worn.hat === "hatt-keps", "the background it had on is on the wall, and the hat stays");
ok(old.bg === "bg-natt" && old.owned["bg-gras"] === 25, "the old record is not changed");
ok(Art.migrate(moved) === null && Art.migrate(Pet.makePet("dog", "fawn", "x")) === null, "nothing more is done to a record that is moved (or a new one)");
const both = Art.migrate({ kind: "dog", color: "fawn", name: "x", owned: { "bg-hav": 40, "rum-vagg-hav": 30 }, bg: null, scene: "room", room: {} });
ok(both.owned["rum-vagg-hav"] === 70 && Object.keys(both.owned).length === 1, "a background and a wallpaper that are the same one become one, and what was paid for both is kept");
const keptWall = Art.migrate({ kind: "dog", color: "fawn", name: "x", owned: { "bg-skog": 35, "rum-vagg-rand": 20 }, bg: "bg-skog", scene: "room", room: { wall: "rum-vagg-rand" } });
ok(keptWall.room.wall === "rum-vagg-rand" && keptWall.owned["rum-vagg-skog"] === 35, "a pet that showed its room keeps its wall: the background is owned as a wallpaper");
const inBg = Art.migrate({ kind: "dog", color: "fawn", name: "x", owned: { "bg-skog": 35, "rum-vagg-rand": 20 }, bg: "bg-skog", scene: "bg", room: { wall: "rum-vagg-rand" } });
ok(inBg.room.wall === "rum-vagg-skog", "a pet that showed its background shows it still, as the wall");
const gone = Art.migrate({ kind: "dog", color: "fawn", name: "x", owned: { "bg-rymd": 50 }, bg: null, scene: "bg" });
ok(!gone.room.wall && gone.owned["rum-vagg-rymd"] === 50, "a background that was bought but not on is owned, not put on");
const earnedBg = Art.migrate({ kind: "dog", color: "fawn", name: "x", owned: { "markt-tabell": 30 }, bg: "markt-tabell" });
ok(earnedBg.room.wall === "markt-tabell" && earnedBg.owned["markt-tabell"] === 30, "an unlocked background that is on is on the wall");
[moved, both, keptWall, inBg, gone, earnedBg].forEach((p, i) => ok(!/NaN|undefined|null/.test(Art.svg(p)) && /pet-room-svg/.test(Art.svg(p)), "a moved pet (" + i + ") is drawn in its room"));
ALL.forEach((kind) => ok(/class="pet-gaze"/.test(Art.svg({ kind: kind, color: Art.KINDS[kind].colors[0].id }, {})) && /class="pet-gaze"/.test(Art.svg({ kind: kind, color: Art.KINDS[kind].colors[0].id }, { mood: "happy" })), kind + ": the eyes can look around, also the happy ones"));

// ----- the axolotl: a salamander with feathery gills, four legs and a blue option -----
const blue = Art.KINDS.axolotl.colors.find((c) => c.id === "bla");
ok(blue && blue.name === "Blå" && /^#[0-9a-f]{6}$/i.test(blue.body) && parseInt(blue.body.slice(5, 7), 16) > 200 && parseInt(blue.body.slice(1, 3), 16) < 170, "the axolotl has a cyan blue colour: " + (blue && blue.body));
const axo = Art.svg({ kind: "axolotl", color: "bla" }, {});
ok(axo.includes(blue.body) && axo.includes(blue.dark) && !/NaN/.test(axo), "and it is drawn in it");
ok((axo.match(/stroke-width="2.3" stroke-linecap="round" fill="none"\/>/g) || []).length === 120, "six wavy gills with ten fine filaments along both sides of each");
ok(Art.pointer("axolotl", "bla").includes('data-arm="foot"') && Art.ARM.axolotl === "foot", "it points with a foot with four toes, not a hand");
// nothing of the picture is outside the wide crop of the map (8 to 192), also the gills
const xs = [];
axo.replace(/\b(?:cx|x)="(-?\d+(?:\.\d+)?)"/g, (m, v) => xs.push(Number(v)));
// every point of every path: the ends of the filaments too, not only where they start
(axo.match(/ d="[^"]*"/g) || []).forEach((d) => (d.match(/-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?/g) || []).forEach((p) => xs.push(Number(p.split(",")[0]))));
ok(Math.min.apply(null, xs) >= 8 && Math.max.apply(null, xs) <= 192, "the gills and the tail are inside the crop of the map (" + Math.min.apply(null, xs) + " to " + Math.max.apply(null, xs) + ")");

console.log(failures ? failures + " FAILED" : "All pet checks passed (" + drawn + " drawings)");
process.exit(failures ? 1 : 0);
