// Expedition: a world in pixel art where the maths is in the tiles you walk on. The game is a page of its own, expedition.html, shown in a frame
// over the whole window at #expedition, so nothing of it is loaded before a student opens it. This file is what the site needs: the card on the
// start page, the frame, and the progress on the student's account.
//
//   GaussicaExpedition.recordOf(student)      what is saved for a student
//   GaussicaExpedition.won(record)            the places that have been finished at some time: each gives coins once (pet.js)
//   GaussicaExpedition.summary(record)        { started, region, name, done, total, all } or null when the student has not begun
//   GaussicaExpedition.renderCard(container, record, hooks)   the card on the start page
//   GaussicaExpedition.open(deps)             the game
//   GaussicaExpedition.closeActive()          closes it (another address was opened)
//   GaussicaExpedition.host()                 what the game calls: { load, save, leave, lesson, openLesson, kinds, pet, coins }
//
// The record is kept in the student's progress under the key "expedition": { v: 1, state: { ... }, won: [place, ...], updatedAt }. The state is
// the game's own (expedition-game.js, fresh()); here only region and done are read. won stays when the student starts over.

window.GaussicaExpedition = (function () {
  "use strict";

  const KEY = "expedition";
  const WALK_DELAY = 30000;   // where the player stands is sent at most this often; everything that is won is sent at once
  const REGIONS = [
    { id: "angen", name: "Ängen", places: ["stenar", "hagen", "landet", "plankor", "kvarnen"] },
    { id: "stranden", name: "Stranden", places: ["spegeln", "slottet", "farjan", "bathus", "lotsen"] },
    { id: "skogen", name: "Skogen", places: ["lyktor", "bron", "bojen", "kristaller", "fyren"] }
  ];

  let active = null;

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function button(text, cls, onClick) {
    const b = el("button", cls, text);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  function recordOf(student) {
    const p = student && student.lessonProgress && student.lessonProgress[KEY];
    return p && p.v === 1 ? p : { v: 1, state: null };
  }

  function won(record) {
    const r = record || {}, had = r.won || [], done = (r.state && r.state.done) || {};
    return REGIONS.reduce(function (all, x) { return all.concat(x.places); }, []).filter(function (id) { return had.indexOf(id) >= 0 || done[id]; });
  }

  function summary(record) {
    const s = record && record.state;
    if (!s || !s.started) return null;
    const done = s.done || {};
    const count = function (r) { return r.places.filter(function (id) { return done[id]; }).length; };
    const region = REGIONS.find(function (r) { return r.id === s.region; }) || REGIONS[0];
    return {
      started: true, region: region.id, name: region.name, done: count(region), total: region.places.length,
      all: REGIONS.every(function (r) { return count(r) === r.places.length; })
    };
  }

  function cardText(s) {
    if (!s) return "Gå ut i en värld med ditt eget djur. Dimman, stormen och mörkret försvinner när du hjälper dem du möter, och matten finns i rutorna du går på.";
    if (s.all) return "Du har klarat Ängen, Stranden och Skogen. Gå tillbaka och utforska eller möblera ditt läger.";
    if (s.done === s.total) return s.name + " är klar. Fortsätt utforska eller res vidare.";
    return "Du är i " + s.name + ". " + s.done + " av " + s.total + " platser är klara där.";
  }

  function renderCard(container, record, hooks) {
    if (!container) return;
    const s = summary(record);
    container.replaceChildren();
    container.hidden = false;
    container.className = "train-card";
    const icon = el("span", "train-icon", "🧭");
    icon.setAttribute("aria-hidden", "true");
    const copy = el("div", "train-copy");
    copy.append(el("h3", "", "Expedition"), el("p", "", cardText(s)));
    container.append(icon, copy, button(s ? "Fortsätt" : "Ge dig ut", "primary-button train-go", hooks.open));
  }

  function closeActive() { if (active) active.close(); }

  // deps = { container, getRecord(), store(record) keeps the record and marks it as not sent, send() sends it soon, lessonTitle(id), openLesson(id),
  //          pet() the student's pet or null, coins() what a finished place gives, onExit() the student wants to leave, onClose() the game is closed }
  function open(deps) {
    closeActive();
    const c = deps.container;
    let timer = null;

    function send() {
      clearTimeout(timer);
      timer = null;
      deps.send();
    }

    const host = {
      load: function () { return deps.getRecord().state; },
      save: function (state, quiet) {
        const json = JSON.stringify(state);
        if (json === JSON.stringify(deps.getRecord().state)) return;
        deps.store({ v: 1, state: JSON.parse(json), won: won({ won: won(deps.getRecord()), state: state }), updatedAt: Date.now() });
        if (!quiet) send();
        else if (!timer) timer = setTimeout(send, WALK_DELAY);
      },
      leave: function () { deps.onExit(); },
      lesson: function (id) { return deps.lessonTitle(id); },
      openLesson: function (id) { deps.openLesson(id); },
      kinds: function () { return window.GaussicaPetArt.KINDS; },
      pet: function () { return deps.pet(); },
      // asked before the place is saved: nothing for one that was finished before the student started over, or without a pet to earn coins for
      coins: function (id) { return deps.pet() && won(deps.getRecord()).indexOf(id) < 0 ? deps.coins() : 0; }
    };

    const frame = el("iframe", "expedition-frame");
    frame.title = "Expedition";
    frame.src = "./expedition.html";
    frame.addEventListener("load", function () {
      if (active !== handle) return;
      if (frame.contentWindow && frame.contentWindow.Expedition) { frame.contentWindow.focus(); return; }
      failed();
    });

    function failed() {
      const box = el("div", "expedition-failed");
      const back = button("Tillbaka", "primary-button", host.leave);
      box.append(el("p", "", "Expedition kunde inte öppnas. Kontrollera att du är online och försök igen."), back);
      c.replaceChildren(box);
      back.focus();
    }

    function close() {
      if (active !== handle) return;
      try { frame.contentWindow.Expedition.save(); } catch (e) { /* it never started */ }
      if (timer) send();
      active = null;
      c.hidden = true;
      c.replaceChildren();
      document.body.classList.remove("player-open");
      deps.onClose();
    }

    const handle = { close: close, host: host };
    active = handle;
    c.hidden = false;
    document.body.classList.add("player-open");
    c.replaceChildren(frame);
  }

  return {
    KEY: KEY, REGIONS: REGIONS, recordOf: recordOf, won: won, summary: summary, cardText: cardText, renderCard: renderCard, open: open, closeActive: closeActive,
    host: function () { return active && active.host; }
  };
}());

if (typeof module !== "undefined") module.exports = window.GaussicaExpedition;
