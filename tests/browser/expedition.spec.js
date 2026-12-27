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

test("the address of the game alone leads to Gaussica", async ({ page }) => {
  await signIn(page);
  await page.goto("/expedition.html");
  await expect(page).toHaveURL(/index\.html#expedition$/);
  await expect(page.frameLocator(".expedition-frame").locator("#go")).toBeVisible({ timeout: 25000 });
});

test("the game fits a phone, with the way out on the screen", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await signIn(page);
  const game = await openGame(page);
  await game.locator("#go").click();
  const out = await game.locator("#leave").boundingBox(), quest = await game.locator("#quest").boundingBox();
  expect(out.x + out.width).toBeLessThanOrEqual(360);
  expect(quest.x + quest.width).toBeLessThanOrEqual(out.x);
  await game.locator("#t-map").click();
  await expect(game.locator("#m-close")).toBeInViewport();
});
