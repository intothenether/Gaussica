const { test, expect } = require("@playwright/test");
const { signIn, watchErrors } = require("./helpers");

// Expedition (expedition.js and expedition.html): the game in a frame, with the progress on the student's account.
const saved = (page) => page.evaluate(() => {
  const db = JSON.parse(localStorage.getItem("gaussica.local.v1"));
  const all = Object.values(db.progress).map((p) => p.expedition).filter(Boolean);
  return all.length ? all[0].state : null;
});

async function openGame(page) {
  await page.evaluate(() => { location.hash = "#expedition"; });
  const game = page.frameLocator(".expedition-frame");
  await expect(game.locator("#go")).toBeVisible();
  return game;
}

test("the game starts from the card, is saved on the account and goes on where it was", async ({ page }) => {
  const errors = watchErrors(page);
  await signIn(page);
  await page.locator("#more-cards summary").click();
  const card = page.locator("#expedition-card");
  await expect(card).toContainText("Expedition");
  await card.getByRole("button", { name: "Ge dig ut" }).click();
  expect(await page.evaluate(() => location.hash)).toBe("#expedition");
  const game = page.frameLocator(".expedition-frame");
  await game.locator("#from label").filter({ hasText: "Stranden" }).click();
  await game.locator("#go").click();
  await expect(game.locator("#q-title")).toHaveText("Snäckmönstret");
  await expect.poll(() => saved(page)).toMatchObject({ started: true, region: "stranden" });
  await game.locator("#leave").click();
  await expect(page.locator(".expedition-frame")).toHaveCount(0);
  expect(await page.evaluate(() => location.hash)).toBe("#larstig");
  await page.locator("#more-cards").evaluate((d) => { d.open = true; });
  await expect(card).toContainText("Du är i Stranden. 0 av 5 platser är klara där.");

  // a new visit to the page: the game is where it was
  await page.reload();
  await expect(page.locator("#expedition-card")).toContainText("Stranden", { timeout: 25000 });
  const again = await openGame(page);
  await expect(again.locator("#go")).toHaveText("Fortsätt");
  await again.locator("#go").click();
  await expect(again.locator("#m-title")).toBeHidden();
  await expect(again.locator("#q-title")).toHaveText("Snäckmönstret");
  expect(errors).toEqual([]);
});

test("the map leads to the lessons, and the way back leads to the game", async ({ page }) => {
  await signIn(page);
  const game = await openGame(page);
  await game.locator("#go").click();
  await game.locator("#t-map").click();
  await expect(game.locator("#m-list button")).toHaveCount(5);
  await game.locator("#m-list button").filter({ hasText: "Talföljder" }).click();
  await expect(page.locator(".expedition-frame")).toHaveCount(0);
  await expect(page.locator("#lesson-player .pl-foot")).toBeVisible();
  await page.goBack();
  await expect(page.frameLocator(".expedition-frame").locator("#go")).toHaveText("Fortsätt");
});

test("starting over asks first and then clears what was saved", async ({ page }) => {
  await signIn(page);
  await (await openGame(page)).locator("#go").click();
  await expect.poll(() => saved(page)).toMatchObject({ started: true });
  await page.evaluate(() => { location.hash = "#larstig"; });
  await expect(page.locator(".expedition-frame")).toHaveCount(0);
  const game = await openGame(page);
  await game.locator("#again").click();
  await expect(game.locator("#again")).toContainText("Säker?");
  await game.locator("#again").click();
  await expect(game.locator("#go")).toHaveText("Ge dig ut");
  await expect.poll(() => saved(page)).toBe(null);
});

// Finishes the first place of the meadow, the stepping stones: 3, 7, 11, 15, 19, 23.
async function crossTheRiver(page, game) {
  const inGame = (fn, arg) => page.locator(".expedition-frame").evaluate((f, [code, a]) => f.contentWindow.eval("(" + code + ")")(a), [String(fn), arg]);
  const go = async (x, y) => {
    await inGame((to) => window.Expedition.walkTo(to[0], to[1]), [x, y]);
    await expect.poll(() => inGame(() => { const m = window.Expedition.me; return m.path.length || m.leap ? "moving" : m.x + "," + m.y; }), { timeout: 20000 }).toBe(x + "," + y);
  };
  await go(16, 24);
  await game.getByRole("button", { name: "Prata med Siri", exact: true }).click();
  while (await game.locator("#bubble").isVisible()) await game.locator("#b-next").click();
  for (const at of [[17, 25], [18, 25], [19, 24], [20, 25], [21, 26], [22, 25]]) await go(at[0], at[1]);
  await inGame(() => window.Expedition.walkTo(23, 24));   // the last stone: the leap goes on to the other side
}

test("a finished place gives coins to the student's pet once, also after starting over", async ({ page }) => {
  test.slow();
  await signIn(page);
  const coins = () => page.evaluate(() => window.GaussicaPet.balance());
  const before = await coins();
  let game = await openGame(page);
  await game.locator("#go").click();
  await crossTheRiver(page, game);
  await expect(game.locator("#toast")).toContainText("Du fick 5 mynt och en sak till lägret");
  await page.evaluate(() => { location.hash = "#larstig"; });
  await expect(page.locator("#hero-pet .hp-bubble")).toContainText("Du fick 5 nya mynt!");
  expect(await coins()).toBe(before + 5);

  game = await openGame(page);
  await game.locator("#again").click();
  await game.locator("#again").click();
  await expect(game.locator("#go")).toHaveText("Ge dig ut");
  expect(await coins()).toBe(before + 5);
  await game.locator("#go").click();
  await crossTheRiver(page, game);
  await expect(game.locator("#toast")).toContainText("Du fick en sak till lägret");
  expect(await coins()).toBe(before + 5);
});

test("the address of the game alone leads to Gaussica", async ({ page }) => {
  await signIn(page);
  await page.goto("/expedition.html");
  await expect(page).toHaveURL(/index\.html#expedition$/);
  await expect(page.frameLocator(".expedition-frame").locator("#go")).toBeVisible({ timeout: 25000 });
});

test("the game fits a phone, with the way out on the screen", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await signIn(page);
  // a card that is too wide makes the whole page wider than the phone, and the game with it
  await page.locator("#more-cards summary").click();
  await expect(page.locator("#journey-card .jn-dots")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  const game = await openGame(page);
  await game.locator("#go").click();
  const out = await game.locator("#leave").boundingBox(), quest = await game.locator("#quest").boundingBox();
  expect(out.x + out.width).toBeLessThanOrEqual(360);
  expect(quest.x + quest.width).toBeLessThanOrEqual(out.x);
  await game.locator("#t-map").click();
  await expect(game.locator("#m-close")).toBeInViewport();
});

test("the student's own pet comes along with its name, and one without a pet chooses among all kinds", async ({ page, browser }) => {
  const errors = watchErrors(page);
  await signIn(page);
  let game = await openGame(page);
  await expect(game.locator(".opt.own")).toContainText("Pixel");
  await expect(game.locator(".opt.own")).toContainText("kanin");
  await expect(game.locator("#s-pet")).toHaveText("Ta med Pixel");
  await expect(game.locator(".opt")).toHaveCount(6);
  expect(errors).toEqual([]);

  const other = await browser.newPage();
  await signIn(other, { pet: null });
  game = await openGame(other);
  await expect(game.locator(".opt")).toHaveCount(7);
  const next = game.getByRole("button", { name: "Djur, nästa" }), kinds = new Set();
  for (let i = 0; i < 13; i++) { await next.click(); kinds.add(await game.locator(".opt").nth(5).locator("b").textContent()); }
  expect(kinds.size).toBe(13);
  await next.click();
  const chosen = await game.locator(".opt").nth(5).locator("b").textContent();
  await game.getByRole("button", { name: "Djurets färg, nästa" }).click();
  await game.locator("#go").click();
  await other.evaluate(() => { location.hash = "#larstig"; });
  await expect(other.locator(".expedition-frame")).toHaveCount(0);
  game = await openGame(other);
  await expect(game.locator(".opt").nth(5).locator("b")).toHaveText(chosen);
  await other.close();
});

test("every pet in every colour is drawn whole in the game", async ({ page }) => {
  await signIn(page);
  await openGame(page);
  const wrong = await page.evaluate(() => {
    const art = document.querySelector(".expedition-frame").contentWindow.Art, kinds = window.GaussicaPetArt.KINDS, out = [];
    Object.keys(kinds).forEach((k) => kinds[k].colors.forEach((c) => {
      const p = art.pet(k, c);
      p.front.concat(p.back).forEach((s, i) => {
        const w = s.c.width, h = s.c.height, d = s.c.getContext("2d").getImageData(0, 0, w, h).data;
        let drawn = 0, edge = 0;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { drawn++; if (!x || !y || x === w - 1 || y === h - 1) edge++; }
        if (drawn < 300 || edge) out.push(k + " " + c.id + " " + i + ": " + drawn + " pixels, " + edge + " at the edge");
      });
    }));
    return out;
  });
  expect(wrong).toEqual([]);
});
